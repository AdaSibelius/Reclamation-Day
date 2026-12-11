import fs from 'node:fs';
import path from 'node:path';

interface TagDef {
  tag: string;
  name: string;
  color: [number, number, number];
  color2: [number, number, number];
  culture: string;
  religion: string;
  difficulty: number;
  type: 'settled' | 'pop' | 'building';
  techLevel?: number;
  include: string;
  govType?: string;
  heir?: string;
  rank?: string;
  capital: string;
  locations?: string[];
  popScale?: number;
}

interface BuildingDef {
  type: string;
  tag: string;
  level: number;
  location: string;
}

interface ScenarioDef {
  country: string;
  playstyle: string;
  proficiency: string;
}

interface MapBlueprint {
  bookmark: string;
  currentAge: string;
  discoveredRegions: string[];
  needsRename?: string[];
  locationNames: Record<string, string>;
  tags: TagDef[];
  buildings: BuildingDef[];
  scenarios: ScenarioDef[];
}

const BOM = '\uFEFF';

function writeModFile(relPath: string, content: string, withBom: boolean): void {
  const full = path.resolve(process.cwd(), relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const payload = withBom ? `${BOM}${content}` : content;
  fs.writeFileSync(full, payload, 'utf8');
  const lines = content.split(/\r?\n/).length;
  if (lines > 250) {
    console.warn(`[build:map] WARN ${relPath} is ${lines} lines (target <= 250).`);
  }
}

function renderCountryDefs(bp: MapBlueprint): string {
  const blocks = bp.tags.map((t) =>
    [
      `# ${t.name} — ${t.tag}`,
      `${t.tag} = {`,
      `\tcolor = rgb { ${t.color.join(' ')} }`,
      `\tcolor2 = rgb { ${t.color2.join(' ')} }`,
      `\tculture_definition = ${t.culture}`,
      `\treligion_definition = ${t.religion}`,
      `\tdescription_category = administrative`,
      `\tdifficulty = ${t.difficulty}`,
      `}`,
    ].join('\n'),
  );
  return `# Generated from docs/map-blueprint.json — do not hand-edit\n${blocks.join('\n\n')}\n`;
}

function renderSetupCountries(bp: MapBlueprint): string {
  const regions = bp.discoveredRegions.join(' ');
  const blocks = bp.tags.map((t) => {
    const lines = [`\t\t${t.tag} = {`];
    if (t.type === 'settled') {
      lines.push(`\t\t\town_control_core = { ${(t.locations ?? []).join(' ')} }`);
    } else if (t.type === 'pop') {
      lines.push(`\t\t\ttype = pop`);
      lines.push(`\t\t\tadd_pops_from_locations = { ${(t.locations ?? []).join(' ')} }`);
    } else {
      lines.push(`\t\t\ttype = building`);
    }
    lines.push(`\t\t\tcapital = ${t.capital}`);
    lines.push(`\t\t\tdiscovered_regions = { ${regions} }`);
    if (t.techLevel !== undefined) lines.push(`\t\t\tstarting_technology_level = ${t.techLevel}`);
    lines.push(`\t\t\tinclude = "${t.include}"`);
    const govParts = [
      t.govType && t.govType !== 'tribe' ? `type = ${t.govType}` : '',
      t.heir ? `heir_selection = ${t.heir}` : '',
      t.type === 'building' ? 'reforms = { banking_country }' : '',
      'ruler = random',
    ].filter(Boolean);
    lines.push(`\t\t\tgovernment = { ${govParts.join(' ')} }`);
    if (t.rank) lines.push(`\t\t\tcountry_rank = ${t.rank}`);
    lines.push(`\t\t}`);
    return lines.join('\n');
  });
  return `current_age = ${bp.currentAge}\n\ncountries = {\n\tcountries = {\n${blocks.join('\n')}\n\t}\n}\n`;
}

function renderPops(bp: MapBlueprint): string {
  const locLines: string[] = ['locations = {'];
  const seen = new Set<string>();
  for (const t of bp.tags) {
    if (!t.locations?.length) continue;
    locLines.push(`\t# ${t.name} (${t.tag})`);
    const s = t.popScale ?? 1.0;
    for (const loc of t.locations) {
      if (seen.has(loc)) {
        throw new Error(`Duplicate location ownership '${loc}' detected in docs/map-blueprint.json!`);
      }
      seen.add(loc);
      if (t.type === 'pop') {
        locLines.push(`\t${loc} = { define_pop = { type = tribesmen size = ${(0.85 * s).toFixed(3)} culture = ${t.culture} religion = ${t.religion} } }`);
      } else if (t.govType === 'tribe') {
        locLines.push(`\t${loc} = { define_pop = { type = tribesmen size = ${(0.8 * s).toFixed(3)} culture = ${t.culture} religion = ${t.religion} } }`);
      } else {
        const b = (0.35 * s).toFixed(3);
        const p = (1.1 * s).toFixed(3);
        locLines.push(`\t${loc} = { define_pop = { type = burghers size = ${b} culture = ${t.culture} religion = ${t.religion} } define_pop = { type = peasants size = ${p} culture = ${t.culture} religion = ${t.religion} } }`);
      }
    }
  }
  locLines.push('}', '');
  return locLines.join('\n');
}

function renderBuildings(bp: MapBlueprint): string {
  const lines = [
    'locations = {',
    '}',
    '',
    'building_manager = {',
    ...bp.buildings.map((b) => `\t${b.type} = { tag = ${b.tag} level = ${b.level} location = ${b.location} }`),
    '}',
    '',
  ];
  return lines.join('\n');
}

function renderLocationsLoc(bp: MapBlueprint): string {
  const entries = Object.entries(bp.locationNames).map(([slug, label]) => ` ${slug}: "${label}"`);
  return `l_english:\n${entries.join('\n')}\n`;
}

function renderScenarios(bp: MapBlueprint): string {
  const blocks = bp.scenarios.map((s) =>
    [
      `${s.country}_scenario = {`,
      `\tcountry = ${s.country}`,
      `\tflag = ${s.country}_scenario`,
      `\tplayer_playstyle = ${s.playstyle}`,
      `\tplayer_proficiency = ${s.proficiency}`,
      `\tbookmark = ${bp.bookmark}`,
      `}`,
    ].join('\n'),
  );
  return `# Generated from docs/map-blueprint.json\n${blocks.join('\n\n')}\n`;
}

function checkContiguityWarnings(bp: MapBlueprint): void {
  for (const t of bp.tags) {
    if (t.type === 'settled' && t.locations?.length && !t.locations.includes(t.capital)) {
      throw new Error(`Settled tag ${t.tag} capital '${t.capital}' is not in its owned locations!`);
    }
    for (const loc of t.locations ?? []) {
      if (/_mountains(?:_\d+)?$|impassable/.test(loc)) {
        throw new Error(`Impassable location '${loc}' cannot be assigned to tag ${t.tag}!`);
      }
    }
  }
  const adjPath = path.resolve(process.cwd(), 'tests/artifacts/region-adjacencies.json');
  if (!fs.existsSync(adjPath)) return;
  const raw = JSON.parse(fs.readFileSync(adjPath, 'utf8')) as Record<string, { id: number; slug: string; neighbors: number[] }>;
  const bySlug = new Map(Object.values(raw).map((t) => [t.slug, t]));

  for (const t of bp.tags) {
    if (t.type !== 'settled' || !t.locations || t.locations.length <= 1) continue;
    const ownedIds = new Set(t.locations.map((s) => bySlug.get(s)?.id).filter((n): n is number => n !== undefined));
    const startId = bySlug.get(t.capital)?.id;
    if (startId === undefined) continue;
    const visited = new Set<number>([startId]);
    const queue = [startId];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const tile = raw[String(cur)];
      for (const n of tile?.neighbors ?? []) {
        if (ownedIds.has(n) && !visited.has(n)) {
          visited.add(n);
          queue.push(n);
        }
      }
    }
    if (visited.size < ownedIds.size) {
      console.warn(`[build:map] WARN exclave detected for ${t.tag} (${t.name}): ensure fo_relay_outpost covers disconnected tiles.`);
    }
  }
}

function main(): void {
  const bp = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'docs/map-blueprint.json'), 'utf8')) as MapBlueprint;
  checkContiguityWarnings(bp);

  writeModFile('mod/in_game/setup/countries/fo_appalachia.txt', renderCountryDefs(bp), true);
  writeModFile('mod/main_menu/setup/2102/10_countries.txt', renderSetupCountries(bp), false);
  writeModFile('mod/main_menu/setup/2102/06_pops.txt', renderPops(bp), false);
  writeModFile('mod/main_menu/setup/2102/07_cities_and_buildings.txt', renderBuildings(bp), false);
  writeModFile('mod/main_menu/localization/english/replace/fo_appalachia_locations_l_english.yml', renderLocationsLoc(bp), true);
  writeModFile('mod/main_menu/common/scenarios/00_scenarios.txt', renderScenarios(bp), true);

  console.log(`[build:map] Compiled ${bp.tags.length} tags, ${Object.keys(bp.locationNames).length} named tiles, ${bp.buildings.length} buildings.`);
}

main();
