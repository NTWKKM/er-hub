# er-hub — Workspace Engineering Rules

## 1. Runtime, Module System & Editing Discipline
- **Package Manager**: Pin strictly to `pnpm` (`pnpm@11.5.0`). Never invoke `npm` or `yarn`; install with `pnpm install --frozen-lockfile`.
- **Native ESM (`"type": "module"`)**: Every `.js`/`.jsx` file and stdin runner resolves as ESM. Never use CommonJS `require(...)`; for read-only Node one-offs, pass `node --input-type=module - <<'JS'` and keep follow-up shell commands on a separate line after `JS`.
- **No Ad-Hoc File-Mutation Scripts**: Never rewrite `src/` or `tests/` files via `node` `fs.writeFileSync` or regex scripts in `run_command`—always use `edit_file` so JSX structure and `PostToolUse` formatting remain intact.

## 2. Fast Test Iteration vs. Full Validation
- **Targeted TDD (`< 2s`)**: During edits, run only the affected test files via `pnpm exec vitest run tests/<target>.test.jsx` instead of spawning all 39 isolated Vitest workers on every step.
- **Completion Gate**: Run full `pnpm test && pnpm build` once at `[VALIDATE]` before concluding code changes.

## 3. Clinical Safety, XSS & PHI Invariants
- **100% Client-Side & 24h Draft TTL**: Zero backend or outbound network calls. Only patient HN inside ER NOTE (`src/pages/er-note/registry.js`) and Home Medication (`src/pages/tools/homeMedicationModel.js`) `localStorage` drafts is persisted, purged after 24 hours without edits.
- **Safe `dangerouslySetInnerHTML` Sinks**: Every `*Html` field rendered via `dangerouslySetInnerHTML` in view-model modules (`src/pages/tools/*Model.js`, `src/engines/*.js`) must interpolate only `Number`/`parseFloat`-validated values, static clinical constants, or HTML-escaped strings—never raw form state (`f.*`).
- **Route & Contract Sync**: Keep `src/route-table.js`, `src/pages/loaders.js` (`tests/app-guards.test.jsx`), and root contract diaries (`ARCHITECTURE.md`, `CONTEXT.md`, `DESIGN.md`) synchronized when routes, clinical rules, or module seams change.
