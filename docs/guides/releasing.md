# Releasing

## Contributor changesets

Add a changeset for a user-facing change to a versioned package: `cloudburn`, `@cloudburn/sdk`, `@cloudburn/rules`,
`@cloudburn/mcp`, `@cloudburn/vscode`, or `@cloudburn/action` (versioned and tagged, but not published to npm — see
[GitHub Action sync](#github-action-sync)). Changes to the agent plugin or its skill ship as `@cloudburn/mcp` changes;
see [agent plugin sync](#agent-plugin-sync). Documentation-only changes do not need one. `pnpm changeset:version` and `pnpm release` belong to the automated release
flow or an explicit maintainer operation; never run them during feature work.

Write `.changeset/<random-kebab-case-slug>.md` directly with one package per file:

```md
---
'@cloudburn/sdk': patch
---

Describe the user-visible change.
```

Use `patch` for fixes and `minor` for features. Do not create major changesets. Never run the interactive changeset prompt,
version command, or publish command during feature work.

## VS Code extension

`@cloudburn/vscode` is private and versioned through Changesets; it is not published to npm. After versioning,
build a local archive with `pnpm exec turbo run package:vsix --filter @cloudburn/vscode` and inspect
the contents before distribution. The build copies the workspace package version into a generated manifest in
`dist/vscode/`, with the public name `cloudburn-vscode` and existing `dannysteenman` Marketplace publisher.
Packaging requires the global `vsce` CLI (`npm install --global @vscode/vsce`) and writes
`packages/vscode/dist/cloudburn.vsix`. The archive contains only the manifest, README, changelog, license, icon, README
media, and extension bundle; the CLI, SDK, AWS libraries, and test runners stay out. Packaging resolves README image
links to `packages/vscode/media/` on GitHub `main`, so merge new listing assets before publishing. The
[capture notes](../../packages/vscode/media/README.md) explain how to refresh the screenshots and animation.

The [extension release workflow](../../.github/workflows/vscode-release.yml) follows the tag-triggered pattern used by
the SAM and IAM Service Principal Snippets extensions. It accepts only `@cloudburn/vscode@<version>` tags matching the
package manifest at a commit on `main`, and requires that commit's manifest version to differ from its first parent.
The tag must point to the version-bump commit; a later source or manifest metadata commit cannot reuse the version.
It runs extension lint, typechecking, transport tests, and real-editor tests
with the built CLI before packaging one VSIX. Before uploading the artifact, it checks that the packaged extension icon
is present, nonempty, and no larger than 1,024 KB. Independent publish jobs upload that same artifact to Visual Studio
Marketplace and Open VSX. Both jobs skip an already-published version, so rerunning a partially failed release can repair
the missing destination when the archive is valid. If the archive itself needs a fix, ship a new patch version instead.
Publishing CLIs are pinned in the workflow; version changes remain owned by Changesets.

Before the first release, create a GitHub Actions Trusted Publishing policy under the `dannysteenman`
[Marketplace publisher](https://marketplace.visualstudio.com/manage/publishers/dannysteenman/trustedpublishing):
repository owner `towardsthecloud`, repository `cloudburn`, workflow `vscode-release.yml`, and no environment.
The publishing job grants `id-token: write`; its Marketplace step uses `vsce publish --oidc` with the pinned
publishing CLI. OIDC errors fail publication without falling back to a PAT.

Configure the `OPEN_VSX_TOKEN` repository Actions secret with publishing access to the `dannysteenman` Open VSX
namespace. The Open VSX account must have accepted its publisher agreement, and the namespace must exist. The token
is passed only to the Open VSX publish step as `OVSX_PAT`; validation and packaging do not receive it.

Keep any existing `VSCE_TOKEN` secret until the first OIDC release succeeds, then remove it after confirming no other
workflow uses it. Existing tags retain their original workflow: retrying a tag created before this migration can still
require the PAT. A missing policy or failed token exchange appears as a failed Marketplace publish job. To recover,
correct the policy and rerun the failed job; the existing tag and tested VSIX remain the release source.

Merging the Changesets version PR creates the scoped tag and dispatches the extension workflow at that tag. This explicit
dispatch is necessary because a tag pushed with `GITHUB_TOKEN` does not trigger another push workflow. A maintainer's
tag push also triggers publication directly. The monorepo Release workflow reports dispatch success; the separate
**Release VS Code extension** run reports validation and upload results. Check that run before treating the extension as
published. Each registry's listing requires publisher setup and a successful upload.

Retry a released version without changing its version number:

```bash
gh workflow run vscode-release.yml --repo towardsthecloud/cloudburn --ref '@cloudburn/vscode@<version>'
```

Dispatching at a branch fails the release guard. If the original tag or GitHub release is missing, use the monorepo
`published-release-ref` recovery described below; it also supports extension-only releases and dispatches the publisher
at the recovered tag without trying to publish the private package to npm.

If recovery rejects the original commit because it still contains an unrelated changeset, keep that changeset
and do not retarget the version tag. For an extension-only bump, an authorized maintainer can recover the
missing tag at the original version-bump commit after verifying that it is on `main`, only the extension
version changed, and the tag does not already exist. Pushing that tag with maintainer credentials starts the
extension publisher; do this only when ready to publish. Verify both registry jobs independently. Keep any
pending SDK or other package release separate.

## Automated release flow

On `main`, the release workflow uses Changesets to create or update a `chore: version packages` pull request, then applies
the repository's existing `release` label. Maintainers must create this label in the repository. Labeling failures are
non-fatal so missing labels or temporary API errors do not fail a successful release run.
Merging that pull request runs `pnpm release`, which verifies the repository,
force-builds packages, and publishes changed packages to npm. When the `cloudburn` CLI is published, the same workflow
updates its formula in the Homebrew tap from the npm tarball. The step retries every 30 seconds for up to 30 attempts
with a 15-minute deadline while npm propagates the tarball, matching the plugin sync retry budget. Each download has
a 60-second timeout. If no complete, non-empty download succeeds, it fails without updating the formula; once npm
serves the tarball, recover the original release with `published-release-ref`.

Homebrew, GitHub Action sync, and agent plugin sync run as background steps after publication, each with its own
package-selection condition. They reuse the artifacts force-built before npm publication. Recovery builds the selected
action/plugin targets together in one Turbo invocation before starting the syncs, so their shared SDK/rules outputs
cannot be rebuilt concurrently. GitHub waits for every background step before job cleanup and fails the release if
any destination fails; other selected destinations still get an update attempt.

## GitHub Action sync

`@cloudburn/action` is private: `changeset publish` never sends it to npm, but
`privatePackages: { version: true, tag: true }` in `.changeset/config.json` still versions it and emits the
`@cloudburn/action@x.y.z` tag and GitHub release. Its `@cloudburn/sdk` dependency is pinned with `workspace:*`
(an exact version), so every SDK release leaves the action out of range and Changesets patch-bumps it — the action
version therefore tracks the SDK automatically. Keep the `workspace:*` pin; a ranged dependency would break tracking
for patch releases.

After publishing, the `Sync GitHub Action` step reads `packages/action/package.json`, uses the prepared bundle, clones
`towardsthecloud/cloudburn-action` with `ACTION_REPO_TOKEN`, copies `action.yml`, `dist/index.cjs`,
`dist/main.wasm.gz`, `README.md`, and `LICENSE`, and commits only on content changes. It then reconciles each
artifact independently — `v<version>` tag, floating `v<major>` tag, and GitHub release from
`packages/action/CHANGELOG.md` — so re-runs heal partial syncs. When the remote already holds a newer version (a
`published-release-ref` recovery for an older release), the step preserves `main` and the "latest" release marker.
The floating major tag advances independently: recovering the newest `v1` release still repairs `v1` when `v2` exists,
but recovering an older `v1` release never moves `v1` backwards. Version tags remain immutable.

Before the first sync, create the public `towardsthecloud/cloudburn-action` repository with `main` as its default branch
and configure the `ACTION_REPO_TOKEN` secret with `contents: write` on that repository — the same pattern as
`HOMEBREW_TAP_TOKEN`. The first automated release remains a draft. Publish that draft through the GitHub UI with
"Publish this Action to the GitHub Marketplace" checked (`action.yml` carries the `branding` metadata). The Marketplace
listing is [CloudBurn Scan](https://github.com/marketplace/actions/cloudburn-scan); its name comes from `action.yml`
`name`, so keep that value unchanged to preserve the listing. This listing setup is manual. Verify a workflow using the first published action and record the result
in the rollout issue. Then verify that the first subsequent automated release updates the Marketplace listing and
record that result too; successful monorepo CI alone does not establish either rollout requirement.

The workflow and `.changeset/config.json` are authoritative for release automation. Maintainers may dispatch the workflow
manually; local versioning and publishing require an explicit maintenance task. Changesets uses its GitHub changelog
adapter through [the local changelog wrapper](../../scripts/changelog.cjs), so generated changelog entries include pull
request and commit links. The wrapper retries GitHub's explicit internal-query failure up to 3 attempts, waiting 1 second
then 2 seconds. Concurrent release and dependency entries share each retry delay to preserve request batching.
Authentication, permission, and other query failures still fail immediately; exhausted retries fail the release without
substituting incomplete changelog entries. This retry policy applies only to changelog lookups. It does not rerun versioning
or publishing. `pnpm release:test` covers changelog failures against a local synthetic GitHub endpoint and release
recovery against temporary Git remotes. It runs as part of `pnpm test` and `pnpm verify`.

## Agent plugin sync

`@cloudburn/mcp` is published to npm like the other public packages. Its `workspace:*` SDK pin makes every SDK release
patch-bump it, as with the action. Its build also writes the agent plugin to `packages/mcp/dist/plugin/`, stamping the
package version into the plugin manifests and the `npx -y @cloudburn/mcp@<version>` launchers.

After a release publishes `@cloudburn/mcp`, the `Sync agent plugin` step uses the prepared package artifacts, clones
`towardsthecloud/cloudburn-plugin` with `PLUGIN_REPO_TOKEN`, replaces everything except `.git` with the built plugin,
and commits only on content changes. It creates the immutable `v<version>` tag before pushing `main`, then creates the
GitHub release from `packages/mcp/CHANGELOG.md`. The sync runs after npm publication and first waits up to 15
minutes until the exact version's tarball downloads, because `changeset publish` returns before the registry serves
it (6 minutes for 0.1.1) and metadata can appear before the tarball. The plugin therefore never pins a server version
that cannot be installed; if npm is still not serving it, the step fails before pushing, and a `published-release-ref`
recovery completes the sync. The workflow never cancels a running release, so a push to `main` during that wait
queues instead of skipping the sync. When the remote already holds a newer version, a recovery sync tags the older release but keeps
`main` and the latest release marker.

Release prerequisites, which a passing source build does not establish:

1. npm trusted publishing requires an existing package. Before the first automated release, a maintainer publishes an
   initial `@cloudburn/mcp` version manually and configures this repository's release workflow as its trusted
   publisher.
2. Create the public `towardsthecloud/cloudburn-plugin` repository with `main` as its default branch and issues
   disabled, then configure the `PLUGIN_REPO_TOKEN` secret with `contents: write` on that repository.
3. After the first sync, install from the plugin repository in Claude Code and Codex and run a scan through each.
4. Submit the plugin repository root as a **Plugin bundle** in Anthropic's developer portal at
   `claude.ai/directory/manage`, tracking `main`, and follow its review. The directory scans every new commit on
   `main`, and each version is held for review because the MCP server starts through `npx`.
5. Public repositories appear on skills.sh once people install their skills; there is no submission step. The public
   Codex directory accepts only remote MCP servers, so Codex users install from the plugin repository marketplace.

Record the verification of each step in the rollout issue.

### Submit to the official MCP Registry

The npm package declares `mcpName: io.github.towardsthecloud/cloudburn`. The
[official MCP Registry](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/quickstart.mdx)
checks this field in the published npm package; changing the source manifest alone does not make a version eligible.
Registry submission is a separate maintainer step after the automated npm release.

1. Release `@cloudburn/mcp` through the existing Changesets workflow, then verify the exact published version:

   ```bash
   npm view @cloudburn/mcp@<released-version> mcpName
   ```

   The result must be `io.github.towardsthecloud/cloudburn`. Do not submit an older version that lacks this field.
2. Install the official publisher with `brew install mcp-publisher`. From `packages/mcp` in the released checkout,
   run `mcp-publisher init` to prepare `server.json`. Check that `name` matches `mcpName`, the package identifier is
   `@cloudburn/mcp`, `registryType` is `npm`, and `transport.type` is `stdio`. Set both the server version and package
   version to the exact published npm version. Include the repository URL and the Node.js 24+ requirement in the
   description, and remove any example API-key requirements: IaC scans need no credentials, while live checks use
   the caller's AWS credential chain. Prepare this manifest for the released version rather than maintaining a
   second version pin alongside Changesets.
3. Run `mcp-publisher login github` as an Owner of the `towardsthecloud` GitHub organization, then run
   `mcp-publisher validate` and `mcp-publisher publish`. The
   [registry authentication guide](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/authentication.mdx)
   documents the organization-ownership requirement.
4. Confirm the entry and exact version in the registry API, then record the result in the rollout issue:

   ```bash
   curl 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.towardsthecloud/cloudburn'
   ```

## Coordinated contract releases

For an explicitly authorized release task, first inspect current `main`, the open Changesets version PR, recent Release
workflow runs, and npm versions/dist-tags. If artifacts already exist, verify them before deciding whether remaining
policy, documentation, or validation changes need a follow-up changeset. Never republish an existing npm version.

After the release changes land, review the workflow-managed version PR: package changelogs, all dependent version
bumps, and lockfile changes. `workspace:*` is intentional in repository manifests and resolves to exact versions when
packed: CLI -> SDK -> rules. Merge that version PR to publish through the existing Release workflow; do not run a
second local publish alongside it.

`pnpm verify` includes package exports, declaration typechecks, real static scans, offline discovery, and installation
of all three packed packages in an isolated consumer. `pnpm release` repeats verification on the versioned checkout
and force-builds before publishing.

After publication, confirm npm's exact versions, dist-tags, internal dependency versions, tarball contents, and
integrity metadata. Install those exact registry versions into a fresh consumer without workspace overrides and run
ESM/CommonJS discovery and declaration checks against the installed artifacts. Verify the CLI version and Homebrew
update when the CLI ships. A version commit, green build, or tarball packed locally is not publication evidence.
Record the verified versions and the [SDK upgrade example](../../packages/sdk/README.md#optimization-contract-upgrade)
in the release issue and downstream integration handoff.

### Recover published release follow-up steps

Changesets CLI v3 requires `changesets/action` v2. The v1 action parsed CLI v2 console messages and can report a
successful job after npm publication while missing the v3 publish events, Git tags, GitHub releases, and Homebrew
update. Keep the action's hyphenated v2 inputs/outputs aligned with the CLI major version.

Keep Changesets formatter detection disabled in `.changeset/config.json`. Changesets 3.1.0 invokes
`pnpm exec @biomejs/biome`, but pnpm exposes the executable as `biome`; that mismatch stops versioning.
This setting does not change repository lint checks or the changelog adapter.

If follow-up steps were skipped, verify each published npm version and tarball first. Action-only and extension-only releases skip this npm check.
Dispatch the Release workflow on `main` with `published-release-ref` set to the original version commit's full SHA.
The workflow checks out that commit, verifies it belongs to `main`, and identifies only packages whose versions changed
in that commit. For each changed npm package, it verifies the exact npm version and that its provenance names the
repository and release SHA. The private `@cloudburn/action` and `@cloudburn/vscode` packages need no npm version or provenance.
Recovery bypasses Changesets publishing and creates or pushes only the selected packages' tags. It verifies every
selected tag against the original release commit before creating GitHub releases from the versioned changelogs.
Unchanged packages' older tags remain untouched, including missing tags. A rejected tag push fails recovery instead of
allowing GitHub release creation to silently attach a new tag to current `main`.

Recovery supports any released subset, including action-only and extension-only releases. Missing or mismatched npm provenance fails
recovery; existing selected tags must already point to the same commit. Ancestry and the absence of pending changesets
are checked immediately after checkout, before repository setup or installation; this prevents recovery from rewriting
a version PR. Recovery can resume after a partial failure: missing GitHub releases are created, existing releases are
kept, Homebrew runs only when `cloudburn` changed, action sync runs only when `@cloudburn/action` changed, and plugin
sync runs only when `@cloudburn/mcp` changed, and extension publishing is dispatched only when `@cloudburn/vscode` changed.
It never overwrites existing version tags or republishes npm packages.
GitHub may reject a historical tag push by the workflow token when the release commit has an older workflow definition.
In that case, an authorized maintainer must create the missing tags at the provenance-verified commit using their existing
repository access, then rerun recovery. Do not broaden token permissions or accept a different tag target to make recovery pass.
A normal dispatch with no recovery ref retains the standard version-PR/publish flow.
