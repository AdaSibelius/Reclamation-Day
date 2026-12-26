---
paths:
  - "tools/**"
---
# Verification, Build & Asset Tooling
- Strict TypeScript (`tsc --noEmit`), ESM (`"type": "module"`), Node built-ins only unless approved.
- Keep `tools/lib/override-files.ts` in sync with `ARCHITECTURE.md` whenever registering or removing a vanilla override.
- Keep asset generators (`build-*-ui.ts`, `build-map.ts`, `slice_portrait_sheet.py`) deterministic and idempotent.
- Local Ollama scripts (`tools/generate-content.ts`, `tools/hermes-scout.ts`) target `http://localhost:11434/v1/chat/completions` and read cached lore from `docs/lore/` (`npm run fetch:lore`). Follow `AGENTS.md` section 8 for when to use or skip local models.
