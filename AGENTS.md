# Repository Guidelines

## Project Structure & Module Organization
- `src/` contains the TypeScript extension entry point, command implementations, and helper modules; `out/` holds the compiled `extension.js` that VS Code loads.
- Asset folders like `images/` and `icons/` supply the extension iconography referenced in `package.json`, while `examples/` and `fail_cases/` give runnable `.easycmd` snippets to verify behavior.
- Configuration and metadata live at the repo root (`package.json`, `tsconfig.json`, `eslint.config.mjs`, `README.md`, `AGENTS.md`). `test_commands_list.md` documents sample commands that can be validated manually or with integration tests.

## Build, Test, and Development Commands
1. `npm run compile` – transpiles TypeScript via `tsc -p ./`; run it before packaging or publishing.
2. `npm run watch` – keeps `tsc` in watch mode for faster iterative development.
3. `npm run lint` – enforces the ESLint rules defined in `eslint.config.mjs` on `src/`.
4. `npm run test` – executes `vscode-test`, which launches the extension host to run acceptance suites; use this after changes to commands or CodeLens behavior.
5. `npm run package` – builds a `.vsix` with `vsce package --no-dependencies` for local installations.
6. `npm run vscode:prepublish` – shorthand for `npm run compile` and required before publishing to the marketplace.

## Coding Style & Naming Conventions
- Source files use TypeScript with module syntax; follow the lint rules in `eslint.config.mjs` (semi-colons required, warnings for `eqeqeq`, `curly`, and naming conventions).
- Prefer camelCase/public PascalCase for classes and exported helpers; import aliases should also follow camelCase.
- Keep indentation consistent with 4-space tabs (TypeScript default) and respect the `tsconfig.json` module resolution settings.

## Testing Guidelines
- Testing relies on `@vscode/test-electron`/`@vscode/test-cli`; trigger them through `npm run test` which compiles the extension first.
- There is no enforced coverage threshold yet, but new code should include scenario coverage in the integration tests directory inside `test/` if added.
- Name test files with `*.test.ts` and document the commands they exercise in `test_commands_list.md` when appropriate.

## Commit & Pull Request Guidelines
- The repo’s git history uses short, descriptive statements (e.g., `fix…`, `add…`, `update…`); keep new commit messages brief and imperative-like, referencing the feature or fix.
- PRs should explain the change, mention linked issues when relevant, and highlight any manual validation steps; attach screenshots only if UI/CodeLens output changed.
- Rebase locally to keep history linear and run `npm run lint && npm run test` before requesting review.

## Packaging & Distribution Notes
- `.vsix` bundles live alongside this code (`easycmd-*.vsix`) for quick installs; regenerate them via `npm run package` when releasing.
