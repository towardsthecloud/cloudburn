# Review guide

Rules for automated pull request reviewers. [AGENTS.md](AGENTS.md) owns orientation; each rule links to the page that
owns its details.

## Severity

- **Block (Medium or higher):** a broken public contract (rule IDs, `ScanResult` and finding shapes, SDK exports, CLI
  options and exit codes, `action.yml` inputs and outputs); a wrong verdict (false finding, missed finding, or a pass
  on unknown evidence); reuse of stale cached evidence; unexpected or repeated billable AWS calls; untrusted input
  reaching the action's PR output or the privileged release workflow; release tags or releases at the wrong commit.
- **Nit at most:** missing TSDoc on public library exports, naming, and documentation wording that does not change
  a contract.

## Always check

- **No added code comments.** Flag every comment a change adds, in source, tests, scripts, configuration, and
  workflows. Tool directives such as `biome-ignore`, `@ts-expect-error`, and shebangs are exempt, and so is TSDoc on
  the public API of the published libraries (the exports of `packages/sdk/src/index.ts` and
  `packages/rules/src/index.ts`). A fact the code can't show belongs in the owning page under `docs/`.
- **Rule IDs are immutable.** Under `packages/rules/src/aws/`, never renumber, reuse, or reassign an ID, even after
  removing a rule. Configuration, consumer profiles, and scan manifests pin IDs; the metadata test checks only
  uniqueness. See [rule ID compatibility](docs/reference/rule-ids.md#compatibility-status).
- **Static rules cover both IaC formats.** A static evaluator change needs Terraform-shaped and CloudFormation-shaped
  test cases; no check enforces this ([testing strategy](docs/TESTING.md)).
- **Cache versions follow dataset changes.** In `packages/sdk/src/providers/aws/discovery-registry.ts`, bump a
  dataset's `schemaVersion` when its normalized output changes and `loaderVersion` when its collection, normalization,
  or observation semantics change (loaders live in `packages/sdk/src/providers/aws/resources/`). Without the bump,
  cached evidence from the old loader is reused until its TTL expires. Bumping an unchanged dataset discards its
  cache and repeats billable CloudWatch collection. See [dataset versions](docs/guides/adding-a-provider-resource.md).
- **Unknown evidence stays unknown.** Missing, partial, failed, or unresolved evidence must surface as nullable
  values and `unknown` coverage (`getLiveEvaluationCoverage`), never as zero, `assessed`, or `passed`. Metric windows
  must match the declared `freshness.observation` window, which uses complete UTC days for daily lookbacks. See
  [adding a provider resource](docs/guides/adding-a-provider-resource.md).
- **Identity fails closed.** In `packages/rules/src/aws/resource-identity.ts`, `packages/rules/src/shared/`, the Cost
  Optimization Hub loader and rules, and `packages/sdk/src/engine/finding-precedence.ts`, contradictory or malformed
  IDs, ARNs, accounts, or Regions must drop `resourceKey` and `opportunityId` and keep provenance only. Otherwise
  precedence suppresses a real native finding. Tie-breaks use UTF-16 code-unit order, and freshness timestamps need
  an explicit timezone. See the [SDK README](packages/sdk/README.md#live-discovery).
- **Public shapes are additive and documented.** `ScanResult` is also the output of `cloudburn --format json`. A
  change to exported SDK types, result fields, CLI options, or exit codes must be additive and must update
  the TSDoc on the changed type and the affected package README in the same pull request.
  If a pull request deletes a test, check that the contract it covered is still tested elsewhere.
- **Action output treats PR content as untrusted.** In `packages/action/src/`, escape PR-controlled text such as
  file paths and diagnostics before it goes into comments or summaries. Update only marker comments written by the
  token's GraphQL viewer, and keep comment bodies under GitHub's 65,536-character limit. `action.yml` outputs are
  additive only, and its description stays under Marketplace's 125-character limit. See the
  [action instructions](packages/action/AGENTS.md).
- **Release recovery is privileged.** In `.github/workflows/release.yml`, check a dispatched ref's ancestry and the
  absence of pending changesets before any setup step. Check npm provenance naming that exact SHA before
  `pnpm install` or any other repository code runs. Toolchain setup actions may run first. Compare peeled commits
  for annotated tags, and create tags only for packages that commit released. Version tags are immutable, and the
  floating major tag never moves backwards. See
  [release recovery](docs/guides/releasing.md#recover-published-release-follow-up-steps).
- **MCP tools stay read-only and host-independent.** In `packages/mcp/src/`, tools must not change AWS resources,
  must reject relative paths, and must write nothing but JSON-RPC to stdout. Tool names, inputs, and results are
  additive only. Plugin MCP launchers are pinned by the build, never by hand-edited versions. See the
  [MCP instructions](packages/mcp/AGENTS.md).
- **Changesets.** A user-visible change to `cloudburn`, `@cloudburn/sdk`, `@cloudburn/rules`, `@cloudburn/action`,
  or `@cloudburn/mcp` needs one `.changeset/*.md` file per package, `patch` or `minor` only. A missing changeset is
  Medium: the change is never versioned or released, so users do not receive it. Documentation-only changes need
  none. Keep the action's and MCP package's `workspace:*` SDK pins. See [contributor changesets](docs/guides/releasing.md#contributor-changesets).

## Intentional behavior

- Precedence output is sorted deterministically and does not preserve rule or evaluator order. The precedence graph
  is opportunity-local, so A→B→C does not suppress C when B has no match for that opportunity
  ([finding precedence](packages/sdk/src/engine/finding-precedence.ts)).
- `findingCount` in `evaluations.rules` counts findings before precedence, so it can exceed what remains under
  `providers`.
- A `recommendation` without `opportunityId` skips precedence on purpose; the SDK never rebuilds identity from
  display fields.
- Auto Scaling group ARNs with a colon in the group name are not canonicalized, because AWS forbids colons there.
- Rule evaluator tests use SDK-normalized dataset fixtures. Template parsing and joins belong in SDK provider tests,
  not rule tests.
- The release workflow labels the version pull request after creating it, and a labeling failure does not fail the
  run. Changesets offers no atomic labeling, so the short race is accepted.
- The [ownership table](docs/README.md#editing-sources-and-ownership) names package manifests and test directories
  as plain text, so the Owning pages check ignores them. Changesets rewrites manifest versions in every release pull
  request, and a linked manifest would make pages due on each one. The check records that a page was considered; a
  named page's reason is for the reviewer to judge.

## Do not report

- Generated output: `packages/*/dist/`, `pnpm-lock.yaml`, and package versions and `CHANGELOG.md` files written
  by Changesets.
- Files of upstream skills listed in `skills-lock.json`; the skills CLI owns them.
- Issues that CI already catches: Biome lint and formatting, typecheck, `turbo boundaries` import direction,
  `pnpm docs:check` links and aliases, the metadata test (unique IDs, evaluator modes, declared dataset reads,
  multi-dataset coverage hooks), the action bundle test (no AWS SDK or Smithy in the static bundle), the action
  manifest test (Marketplace description length), and `pnpm repo:test` (changeset bump levels, `workspace:*` SDK pins,
  synthetic fixture account IDs, type-only SDK imports in the VS Code extension).
- A failure that needs two or more independent unlikely events, or pre-existing behavior in code the pull request
  doesn't change, unless the consequence is a wrong verdict, untrusted input reaching PR output or the release
  workflow, or a release at the wrong commit.
- In `packages/vscode/`, stale diagnostics that need an aliased config (a symlink, a config outside the workspace, or
  one discovered in an ancestor directory) combined with another event, such as a failed rescan, a rename back,
  toggling `scanOnSave` during a pending refresh, or a superseded scan finishing late. A manual scan recovers them.
  Still report a refresh trigger the [extension README](packages/vscode/README.md) documents that stops working, and
  stale or missing findings after an ordinary edit, save, create, rename, or delete of an IaC file or the folder's
  config. Evidence: #344, where each fix to config tracking drew a new aliasing case in the next review.

## Evidence bar

A finding is a defect in what the pull request adds or changes, with a trigger that real use, a release, or CI
reaches. Pre-existing behavior counts only with one of the consequences that
[Do not report](#do-not-report) keeps. Back any claim about AWS API behavior, serialization, or limits with AWS documentation or the installed SDK source.
For a finding about cache versions or coverage, name the normalized field or semantic that changed and the rule whose
verdict it affects.
