# @cloudburn/sdk

Start at the [client facade](src/scanner.ts). Live discovery starts in [live orchestration](src/providers/aws/discovery.ts);
static scans in [static orchestration](src/providers/aws/static.ts). The registries and the
[public types](src/types.ts) record the contracts; [AWS request scheduling](../../docs/reference/aws-request-scheduling.md)
and the [evidence cache](../../docs/reference/evidence-cache.md) hold the cross-cutting rules. For a new live dataset, follow
[adding a provider resource](../../docs/guides/adding-a-provider-resource.md). The [package README](README.md) owns
public SDK usage and AWS permissions.

## Public API

- Treat `CloudBurnClient`, exported types, and package exports as the SDK's integration contract for scripts and downstream clients.
- Prefer additive API changes. Treat changes to exported types, runtime return shapes, or package exports as breaking until proven otherwise.
- Keep consumer-facing types on the SDK package surface and keep rule-authoring internals in `rules`.

## Integration Contracts

- Preserve stable return shapes from scanner methods and config loaders.
- Keep the canonical `providers -> rules -> findings` result shape stable. Rules stay pure and the SDK only regroups non-empty rule outputs under providers.
- Design new integration points for external callers first, not only the CLI.

## Boundaries

- SDK owns config loading, IaC parsing, live discovery, rule registry assembly, and scan orchestration.
- SDK exposes generic rule metadata, normalized findings, evaluation status, and evaluated-resource projections through
  `discover()`. Consuming applications choose rule IDs for their products and own product-specific schemas, policy,
  presentation metadata, remediation guidance, and persistence validation.
- Keep normalized AWS evidence in the discovery dataset registry. Consumers must not need service-specific AWS
  enrichment or rule-specific resource parsing to interpret a discovery result.
- SDK owns `.cloudburn.yml` / `.cloudburn.yaml` loading, upward config discovery, mode-specific config validation, and rule registry filtering for `iac` and `discovery`.
- Static IaC scanning is dataset-driven. Parse only the source kinds required by active `staticDependencies`, then load the requested datasets into `StaticResourceBag`.
- Live AWS discovery is Resource Explorer first and dataset-driven. Prepare one catalog alongside independent account collection; load required datasets only after their declared catalog inputs are complete.
- Rules declare dataset keys through `staticDependencies`, `discoveryDependencies`, and optional supporting evidence in
  `optionalDiscoveryDependencies`. SDK owns dataset-to-resource-type mapping and dataset loader wiring.
- Keep mode and service filtering in registry selection so excluded rules cannot trigger dataset loading.
- Keep AWS static orchestration in `src/providers/aws/static.ts` (`loadAwsStaticResources`). Do not reintroduce hardcoded Terraform/CloudFormation/service branching in orchestration.
- Keep AWS live orchestration in `src/providers/aws/discovery.ts` (`discoverAwsResources`). Do not reintroduce hardcoded resource/service branching in orchestration.
- Do not add new account-wide per-service region fan-out discoverers.
- Keep AWS client, request, cache, and discovery modules behind dynamic imports in `scanner.ts` so static scans, metadata
  access, and config loading never load them. Check cancellation in each import continuation before starting work.
- Keep live AWS imports deferred in both ESM and CommonJS: the build emits internal chunks, so publish the complete
  `dist/` directory.
- Seed the Resource Explorer catalog with `ListResources` filter strings, not `Search`, which caps results at 1,000.
  Keep `MaxResults` at 999 so AWS reliably returns pagination tokens.
- Keep user-facing CLI concerns out of the SDK.
- Keep pure rule declarations, finding shapes, and authoring helpers in `rules`.

## Testing

- Cover `CloudBurnClient` facade behavior directly.
- Test config behavior, orchestration flow, and provider integration seams.
- In unit tests, mock provider or external boundaries instead of re-testing the CLI or downstream SDK clients.
- Keep representative discovery integration flows in the `test/discovery-http-*.test.ts` topic suites, which share
  `test/helpers/discovery-http.ts`: use the real SDK pipeline with only the AWS HTTP transport intercepted. Use synthetic responses and fail unexpected requests before network access.
- Static provider tests should split into dataset loader tests and orchestration tests.
- Live provider tests should split into Resource Explorer catalog tests, hydrator tests, and orchestration tests.
