import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { decodePng } from './lib/image-codec.ts';
import { renderInteractiveMapHtml, type EditorTile } from './lib/map-editor-html.ts';

const DEFAULT_GAME_DIR =
  '/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/Program Files (x86)/Steam/steamapps/common/Europa Universalis V/game';
const CROP = { x0: 200, y0: 800, x1: 5680, y1: 4820 };
const SCALE = 2;
const ID_OFFSET = 104;

interface LocMeta {
  id: number;
  slug: string;
  province: string;
  area: string;
  impassable: boolean;
}

function loadNamedColors(mapDataDir: string): Map<string, number> {
  const txt = fs.readFileSync(path.join(mapDataDir, 'named_locations/00_default.txt'), 'utf8');
  const map = new Map<string, number>();
  for (const m of txt.matchAll(/^\s*([a-z0-9_]+)\s*=\s*([0-9a-fA-F]{6})/gm)) {
    if (m[1] && m[2]) map.set(m[1], parseInt(m[2], 16));
  }
  return map;
}

function loadDefinitions(mapDataDir: string, namedColors: Map<string, number>): Map<number, LocMeta> {
  const raw = fs.readFileSync(path.join(mapDataDir, 'definitions.txt'), 'utf8').replace(/#.*$/gm, '');
  const tokens = raw.match(/[A-Za-z0-9_]+|[={}]/g) ?? [];
  const stack: string[] = [];
  const byRgb = new Map<number, LocMeta>();
  let idx = 0;

  for (let i = 0; i < tokens.length; ) {
    const tok = tokens[i] ?? '';
    if (tokens[i + 1] === '=' && tokens[i + 2] === '{') {
      stack.push(tok);
      i += 3;
    } else if (tokens[i + 1] === '=') {
      i += 3;
    } else if (tok === '}' || tok === '{' || tok === '=') {
      if (tok === '}' && stack.length > 0) stack.pop();
      i += 1;
    } else {
      const rgb = namedColors.get(tok);
      if (rgb !== undefined) {
        if (stack.includes('north_america')) {
          byRgb.set(rgb, {
            id: idx + ID_OFFSET,
            slug: tok,
            province: stack.at(-1) ?? '',
            area: stack.at(-2) ?? '',
            impassable: /_mountains(?:_\d+)?$|impassable/.test(tok),
          });
        }
        idx++;
      }
      i += 1;
    }
  }
  return byRgb;
}

function scanNorthAmerica(mapDataDir: string, byRgb: Map<number, LocMeta>): {
  w: number;
  h: number;
  indexGrid: Uint16Array;
  tiles: EditorTile[];
} {
  const png = decodePng(path.join(mapDataDir, 'locations.png'), CROP);
  const fullW = png.width;
  const fullH = png.height;
  const idGrid = new Int32Array(fullW * fullH);
  const acc = new Map<number, { meta: LocMeta; count: number; sx: number; sy: number; adj: Set<number> }>();

  for (let y = 0; y < fullH; y++) {
    for (let x = 0; x < fullW; x++) {
      const p = (y * fullW + x) * png.channels;
      const rgb = ((png.pixels[p] ?? 0) << 16) | ((png.pixels[p + 1] ?? 0) << 8) | (png.pixels[p + 2] ?? 0);
      const meta = byRgb.get(rgb);
      if (!meta) continue;
      idGrid[y * fullW + x] = meta.id;
      let entry = acc.get(meta.id);
      if (!entry) {
        entry = { meta, count: 0, sx: 0, sy: 0, adj: new Set<number>() };
        acc.set(meta.id, entry);
      }
      entry.count++;
      entry.sx += x;
      entry.sy += y;
    }
  }

  for (let y = 0; y < fullH; y++) {
    for (let x = 0; x < fullW; x++) {
      const id = idGrid[y * fullW + x] ?? 0;
      if (!id) continue;
      if (x + 1 < fullW) {
        const r = idGrid[y * fullW + x + 1] ?? 0;
        if (r && r !== id) { acc.get(id)?.adj.add(r); acc.get(r)?.adj.add(id); }
      }
      if (y + 1 < fullH) {
        const d = idGrid[(y + 1) * fullW + x] ?? 0;
        if (d && d !== id) { acc.get(id)?.adj.add(d); acc.get(d)?.adj.add(id); }
      }
    }
  }

  const tiles: EditorTile[] = [];
  const idToIndex = new Map<number, number>();
  for (const [id, e] of [...acc.entries()].sort((a, b) => a[0] - b[0])) {
    idToIndex.set(id, tiles.length + 1);
    tiles.push({
      id,
      slug: e.meta.slug,
      area: e.meta.area,
      province: e.meta.province,
      impassable: e.meta.impassable,
      pixels: Math.max(1, Math.round(e.count / (SCALE * SCALE))),
      cx: Math.round(e.sx / (e.count * SCALE)),
      cy: Math.round(e.sy / (e.count * SCALE)),
      neighbors: [...e.adj].sort((a, b) => a - b),
    });
  }

  const w = Math.floor(fullW / SCALE);
  const h = Math.floor(fullH / SCALE);
  const indexGrid = new Uint16Array(w * h);
  for (let dy = 0; dy < h; dy++) {
    const sy = dy * SCALE;
    for (let dx = 0; dx < w; dx++) {
      const id = idGrid[sy * fullW + dx * SCALE] ?? 0;
      if (id) indexGrid[dy * w + dx] = idToIndex.get(id) ?? 0;
    }
  }
  return { w, h, indexGrid, tiles };
}

function main(): void {
  const gameDir = process.env.EU5_GAME_DIR ?? DEFAULT_GAME_DIR;
  const mapDataDir = path.join(gameDir, 'in_game/map_data');
  const namedColors = loadNamedColors(mapDataDir);
  const byRgb = loadDefinitions(mapDataDir, namedColors);
  const { w, h, indexGrid, tiles } = scanNorthAmerica(mapDataDir, byRgb);

  const bpPath = path.resolve(process.cwd(), 'docs/map-blueprint.json');
  const blueprintJson = fs.existsSync(bpPath)
    ? fs.readFileSync(bpPath, 'utf8')
    : JSON.stringify({ tags: [], locationNames: {}, needsRename: [] });

  const adjOut: Record<string, EditorTile> = {};
  for (const t of tiles) adjOut[String(t.id)] = t;
  fs.mkdirSync(path.resolve(process.cwd(), 'tests/artifacts'), { recursive: true });
  fs.writeFileSync(path.resolve(process.cwd(), 'tests/artifacts/region-adjacencies.json'), JSON.stringify(adjOut));

  const gridDeflateB64 = zlib.deflateSync(Buffer.from(indexGrid.buffer)).toString('base64');
  const html = renderInteractiveMapHtml(w, h, tiles, gridDeflateB64, blueprintJson);
  fs.writeFileSync(path.resolve(process.cwd(), 'docs/map-preview.html'), html);
  console.log(`[map:preview] Rendered North America studio (${tiles.length} tiles, ${w}x${h}) -> docs/map-preview.html`);
}

main();
