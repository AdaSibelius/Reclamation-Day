import fs from 'node:fs';
import path from 'node:path';
import { decodePng } from './lib/image-codec.ts';

const DEFAULT_GAME_DIR =
  '/Users/emmett/Library/Application Support/CrossOver/Bottles/Steam (EU5)/drive_c/Program Files (x86)/Steam/steamapps/common/Europa Universalis V/game';
const CROP = { x0: 3720, y0: 2380, x1: 4360, y1: 2860 };
const ID_OFFSET = 104;

interface LocMeta {
  id: number;
  slug: string;
  province: string;
  area: string;
  rgbHex: string;
  rgbInt: number;
  impassable: boolean;
}

interface TileStats {
  id: number;
  slug: string;
  area: string;
  province: string;
  impassable: boolean;
  pixels: number;
  cx: number;
  cy: number;
  neighbors: number[];
}

interface BlueprintTag {
  tag: string;
  name: string;
  color: [number, number, number];
  locations?: string[];
  capital?: string;
}

interface Blueprint {
  tags?: BlueprintTag[];
  locationNames?: Record<string, string>;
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
        const province = stack.at(-1) ?? '';
        const area = stack.at(-2) ?? '';
        byRgb.set(rgb, {
          id: idx + ID_OFFSET,
          slug: tok,
          province,
          area,
          rgbHex: rgb.toString(16).padStart(6, '0'),
          rgbInt: rgb,
          impassable: /_mountains_|impassable/.test(tok),
        });
        idx++;
      }
      i += 1;
    }
  }
  return byRgb;
}

function scanRegion(mapDataDir: string, byRgb: Map<number, LocMeta>): { w: number; h: number; idGrid: Int32Array; stats: Map<number, TileStats> } {
  const png = decodePng(path.join(mapDataDir, 'locations.png'), CROP);
  const w = png.width;
  const h = png.height;
  const idGrid = new Int32Array(w * h);
  const acc = new Map<number, { meta: LocMeta; count: number; sx: number; sy: number; adj: Set<number> }>();

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * png.channels;
      const rgb = ((png.pixels[p] ?? 0) << 16) | ((png.pixels[p + 1] ?? 0) << 8) | (png.pixels[p + 2] ?? 0);
      const meta = byRgb.get(rgb);
      if (!meta) continue;
      idGrid[y * w + x] = meta.id;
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

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const id = idGrid[y * w + x] ?? 0;
      if (!id) continue;
      if (x + 1 < w) {
        const r = idGrid[y * w + x + 1] ?? 0;
        if (r && r !== id) {
          acc.get(id)?.adj.add(r);
          acc.get(r)?.adj.add(id);
        }
      }
      if (y + 1 < h) {
        const d = idGrid[(y + 1) * w + x] ?? 0;
        if (d && d !== id) {
          acc.get(id)?.adj.add(d);
          acc.get(d)?.adj.add(id);
        }
      }
    }
  }

  const stats = new Map<number, TileStats>();
  for (const [id, e] of acc) {
    stats.set(id, {
      id,
      slug: e.meta.slug,
      area: e.meta.area,
      province: e.meta.province,
      impassable: e.meta.impassable,
      pixels: e.count,
      cx: Math.round(e.sx / e.count),
      cy: Math.round(e.sy / e.count),
      neighbors: [...e.adj].sort((a, b) => a - b),
    });
  }
  return { w, h, idGrid, stats };
}

function loadBlueprint(): Blueprint {
  const bpPath = path.resolve(process.cwd(), 'docs/map-blueprint.json');
  if (!fs.existsSync(bpPath)) return {};
  return JSON.parse(fs.readFileSync(bpPath, 'utf8')) as Blueprint;
}

function buildHtml(w: number, h: number, idGrid: Int32Array, stats: Map<number, TileStats>, bp: Blueprint): string {
  const ownerBySlug = new Map<string, { tag: string; name: string; color: string }>();
  for (const t of bp.tags ?? []) {
    const col = `rgb(${t.color[0]},${t.color[1]},${t.color[2]})`;
    for (const loc of t.locations ?? []) ownerBySlug.set(loc, { tag: t.tag, name: t.name, color: col });
  }
  const tilesJson = JSON.stringify(
    [...stats.values()].map((t) => ({
      ...t,
      label: bp.locationNames?.[t.slug] ?? t.slug,
      owner: ownerBySlug.get(t.slug) ?? null,
    })),
  );
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const id = idGrid[y * w + x] ?? 0;
      const border = (x + 1 < w && idGrid[y * w + x + 1] !== id) || (y + 1 < h && idGrid[(y + 1) * w + x] !== id);
      const t = stats.get(id);
      const o = t ? ownerBySlug.get(t.slug) : undefined;
      const p = (y * w + x) * 4;
      if (!id) { rgba[p] = 28; rgba[p + 1] = 34; rgba[p + 2] = 44; rgba[p + 3] = 255; }
      else if (border) { rgba[p] = 20; rgba[p + 1] = 24; rgba[p + 2] = 22; rgba[p + 3] = 255; }
      else if (t?.impassable) { rgba[p] = 84; rgba[p + 1] = 74; rgba[p + 2] = 66; rgba[p + 3] = 255; }
      else if (o) {
        const m = /\d+/g;
        const rgb = o.color.match(m)?.map(Number) ?? [120, 120, 120];
        rgba[p] = rgb[0] ?? 120; rgba[p + 1] = rgb[1] ?? 120; rgba[p + 2] = rgb[2] ?? 120; rgba[p + 3] = 255;
      } else { rgba[p] = 152; rgba[p + 1] = 158; rgba[p + 2] = 148; rgba[p + 3] = 255; }
    }
  }
  const b64 = rgba.toString('base64');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Reclamation Day — Map ID Preview</title>
<style>body{margin:0;background:#101512;color:#b8f5b8;font:12px monospace}#hud{position:fixed;top:8px;left:8px;background:#0c140ee6;border:1px solid #48c948;padding:8px 12px;max-width:440px;z-index:2}canvas{image-rendering:pixelated;display:block}</style></head>
<body><div id="hud">Hover any tile for ID / Slug / Neighbors</div><canvas id="c" width="${w * 3}" height="${h * 3}"></canvas>
<script>
const W=${w},H=${h},tiles=${tilesJson},byId=new Map(tiles.map(t=>[t.id,t]));
const c=document.getElementById('c'),ctx=c.getContext('2d'),off=document.createElement('canvas');off.width=W;off.height=H;
const raw=Uint8ClampedArray.from(atob('${b64}'),ch=>ch.charCodeAt(0));
off.getContext('2d').putImageData(new ImageData(raw,W,H),0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,W*3,H*3);
ctx.font='bold 10px monospace';ctx.textAlign='center';
for(const t of tiles){if(t.pixels<90)continue;ctx.fillStyle='#000';ctx.fillText(t.id,t.cx*3+1,t.cy*3+1);ctx.fillStyle=t.owner?'#fff':'#e7ffe7';ctx.fillText(t.id,t.cx*3,t.cy*3);ctx.font='9px monospace';ctx.fillStyle='#ffe89c';ctx.fillText(t.label,t.cx*3,t.cy*3+11);ctx.font='bold 10px monospace';}
c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),px=Math.floor((e.clientX-r.left)/3),py=Math.floor((e.clientY-r.top)/3);let best=null,bd=1e9;for(const t of tiles){const d=(t.cx-px)**2+(t.cy-py)**2;if(d<bd){bd=d;best=t;}}if(best)document.getElementById('hud').innerHTML='<b>ID '+best.id+'</b> ('+best.slug+') — '+best.label+'<br>Area: '+best.area+' | Prov: '+best.province+'<br>Owner: '+(best.owner?best.owner.tag+' ('+best.owner.name+')':'Unowned')+'<br>Neighbors: '+best.neighbors.map(n=>n+' '+(byId.get(n)?.slug||'')).join(', ');});
</script></body></html>`;
}

function main(): void {
  const gameDir = process.env.EU5_GAME_DIR ?? DEFAULT_GAME_DIR;
  const mapDataDir = path.join(gameDir, 'in_game/map_data');
  const namedColors = loadNamedColors(mapDataDir);
  const byRgb = loadDefinitions(mapDataDir, namedColors);
  const { w, h, idGrid, stats } = scanRegion(mapDataDir, byRgb);
  const bp = loadBlueprint();

  const adjOut: Record<string, TileStats> = {};
  for (const t of stats.values()) adjOut[String(t.id)] = t;
  fs.mkdirSync(path.resolve(process.cwd(), 'tests/artifacts'), { recursive: true });
  fs.writeFileSync(path.resolve(process.cwd(), 'tests/artifacts/region-adjacencies.json'), JSON.stringify(adjOut, null, 2));
  fs.writeFileSync(path.resolve(process.cwd(), 'docs/map-preview.html'), buildHtml(w, h, idGrid, stats, bp));
  console.log(`[map:preview] Rendered ${stats.size} tiles (${w}x${h} crop) -> docs/map-preview.html & tests/artifacts/region-adjacencies.json`);
}

main();
