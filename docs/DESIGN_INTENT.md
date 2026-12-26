# DESIGN INTENT
Changes need operator approval. Critics cite entries by id.

| id | pillar or locked decision | rules out |
|---|---|---|
| D1 | Mod name *Reclamation Day*, start date `2102.10.23` (*Fallout 76* / Reclamation Day), 3 Ages (`2102–2402`: Scavengers, Reclamation, Reconstruction) | pre-war starts, 1337 European dates, or jumping straight to 2281 |
| D2 | Full Continental North America (eventual global scope) reusing EU5's vanilla heightmap and `locations.png`; Appalachia & Ohio River Valley is the Phases 1–5 vertical slice | custom heightmap authoring or hand-editing `setup/2102/` outside `docs/map-blueprint.json` |
| D3 | Post-apocalyptic statecraft over meme parody: supply lines, water logistics, permanent pre-war Salvage + manufacturing arc, 4 default Estates (*Old Worlders*, *Caravan Barons*, *Militia*, *Wastelanders*), Companies (`country_type = building`), and dynamic Diseases/Hazards (Scorched Plague, New Plague, radstorms, FEV) | fourth-wall jokes, anachronisms, or flat modifier-only factions |
| D4 | Asymmetric survival & tech scarcity: finite pre-war tech (Fusion Cores, Power Armor, G.E.C.K.s) vs. high-manpower agrarian, tribal, and Society of Pops polities; Open Vaults as 1-tile nations, Closed Vaults as hidden 1-tile discovery micro-states | uniform tech parity across all wasteland tags |
| D5 | Hybrid Canon + Sandbox emergence: singular pre-war threats (Enclave, Master's Army) use historical Situations; post-war polities (NCR, Brotherhood Chapters, Appalachian Coalitions) emerge dynamically for qualifying tags | brittle railroaded history for every post-war nation |
| D6 | Canon grounded in mainline Fallout games (1–4, New Vegas, 76), the Fallout TV series, and `https://fallout.wiki` (`docs/lore/` cache); pre-2161 lore outside Appalachia/Lost Hills is open creative space | uncited wiki contradictions or unapproved faction renames |
| D7 | Diegetic retro-futurist UI split: RobCo phosphor-green CRT (`#050C07`/`#18FF62`) reserved strictly for Events (Classic Pip-Boy 2000) and recessed 2D Vault-Tec portrait apertures; all strategy lateral views use mid-century warm-paper dossiers, Slocum's Joe Outliner, and broadsheet Situations | full-screen green CRT on dense tables or default medieval EU5 chrome |
| D8 | Strict `fo_` namespacing (and registered 3-letter uppercase country tags), additive-first files, and canonical Fallout names on every occupied `own_control_core` tile | unprefixed IDs or vanilla European/Indigenous names on occupied tiles |

audience: Europa Universalis V grand-strategy players and Fallout lore fans
tone: grounded retro-futurist Americana — bleak, bureaucratic, darkly ironic, never meme-parody
visual_reference: 1950s American print dossiers, Pip-Boy 2000 hardware, mid-century broadsheets, diner guest checks, and RobCo CRT terminals (`docs/UI_THEME_CRT.md`, `docs/UI_THEME_PIPBOY.md`)
