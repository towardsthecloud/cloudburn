# AGENTS.md

CloudBurn is a pnpm/Turborepo monorepo for a CLI, SDK, pure rule package, bundled GitHub Action, MCP server
with its agent plugin, and VS Code extension. These detect AWS cost issues in IaC and live accounts. Dependency direction is
`cloudburn CLI`, `@cloudburn/action`, and `@cloudburn/mcp` -> `@cloudburn/sdk` -> `@cloudburn/rules`.
The VS Code extension runs the CLI through its JSON interface.

## Where to look

- Read the nearest package instructions before editing: [CLI](packages/cloudburn/AGENTS.md),
  [SDK](packages/sdk/AGENTS.md), [rules](packages/rules/AGENTS.md), [action](packages/action/AGENTS.md),
  [MCP and plugin](packages/mcp/AGENTS.md), or [VS Code](packages/vscode/AGENTS.md).
- Setup and focused commands: [local development](docs/guides/local-development.md). Test boundaries and CI:
  [testing strategy](docs/TESTING.md).
- New rule: [adding a rule](docs/guides/adding-a-rule.md). New live AWS dataset:
  [adding a provider resource](docs/guides/adding-a-provider-resource.md). Before assigning or changing a rule ID,
  read the [ID convention and compatibility status](docs/reference/rule-ids.md).
- Releases and recovery: [release guide](docs/guides/releasing.md). Documentation ownership and upkeep:
  [documentation catalog](docs/README.md).

## Constraints

- Don't add code comments. Make code explain itself with names, types, and tests, and record a fact it can't show in
  the owning page under docs/. The exception is TSDoc (purpose, parameters, return value) on the public API of the
  published libraries: the exports of `packages/sdk/src/index.ts` and `packages/rules/src/index.ts`.
- Update skills in `skills-lock.json` with `pnpm dlx skills update --project --yes`; never hand-edit their files or lock
  entries. Edit custom skills such as `roadmap` directly; keep repository overrides here.
- Root build and test scripts delegate to Turbo; docs, release, and validation wrappers may run directly. Package
  scripts invoke tools. Never recurse into Turbo.
- Use the pre-PR simplifier where `tdd` references the unavailable `code-review` skill.

## Validation

- Documentation only: `pnpm docs:check && pnpm docs:test`.
- Behavior, tests, dependencies, or build configuration: finish with `pnpm verify`. It includes the documentation,
  repository policy, and boundary checks and all test suites.

## Git and releases

- Use Conventional Commits with the package scope for package changes. Pull requests target `main`, use the repository
  template, and get the `enhancement` label for `feat`, `bug` for `fix`, or `documentation` for `docs`.
- Before `gh pr create`, write the description to a file and run
  `node scripts/check-owning-pages.mjs --since origin/main --body <file>`. Update each listed page the change makes
  false; name every other one by path in the Documentation section with why it stays true.
- User-facing package changes need a changeset ([release guide](docs/guides/releasing.md#contributor-changesets)).
  Never run versioning or publishing commands in a feature task.

## Code Review Rules

Apply [`REVIEW.md`](REVIEW.md) to every review. It holds this repository's
severity, invariants, intentional behavior, and skip rules.
