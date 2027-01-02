# @cloudburn/sdk

## 0.38.10

### Patch Changes

- [#395](https://github.com/towardsthecloud/cloudburn/pull/395) [`97c9c32`](https://github.com/towardsthecloud/cloudburn/commit/97c9c3245cf2e58c4253e702932f0e4934f76777) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Speed up static scans by loading the Terraform parser only for Terraform files, reading configuration once per CLI scan, and processing only the datasets that have inputs in each template or module.

## 0.38.9

### Patch Changes

- [#387](https://github.com/towardsthecloud/cloudburn/pull/387) [`dcc7790`](https://github.com/towardsthecloud/cloudburn/commit/dcc77909d3ea8690dc9698761cd3f0cac0949ad9) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Update the AWS SDK runtime clients used for cloud discovery.

## 0.38.8

### Patch Changes

- [#378](https://github.com/towardsthecloud/cloudburn/pull/378) [`073099f`](https://github.com/towardsthecloud/cloudburn/commit/073099fa783c2a8fc703068539698a21d87f6588) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Update the AWS SDK clients used for live discovery and cost analysis.

## 0.38.7

### Patch Changes

- [#377](https://github.com/towardsthecloud/cloudburn/pull/377) [`8b802c5`](https://github.com/towardsthecloud/cloudburn/commit/8b802c5964c9b8b26cf200d140ac280998ca9217) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Update the AWS SDK clients used for live discovery and cost analysis.

- [#375](https://github.com/towardsthecloud/cloudburn/pull/375) [`8d3ce49`](https://github.com/towardsthecloud/cloudburn/commit/8d3ce49b047e66aea87e2938f7d3fb4caee7f6ce) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Update AWS SDK clients and shared types to compatible releases with refreshed service models and credential-provider fixes.

## 0.38.6

### Patch Changes

- [#374](https://github.com/towardsthecloud/cloudburn/pull/374) [`b1afbb7`](https://github.com/towardsthecloud/cloudburn/commit/b1afbb7973ebe103e6caec1b86b9f0afba84d587) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Update AWS SDK clients to compatible minor releases with refreshed service models and endpoints.

- [#372](https://github.com/towardsthecloud/cloudburn/pull/372) [`bea2a78`](https://github.com/towardsthecloud/cloudburn/commit/bea2a78807c1a853d6cb2eb500bc062dceb09f40) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Update AWS SDK clients and the MCP client/server packages to supported in-major releases.

## 0.38.5

### Patch Changes

- [#365](https://github.com/towardsthecloud/cloudburn/pull/365) [`8613b1a`](https://github.com/towardsthecloud/cloudburn/commit/8613b1a98fd51d2c6986d85c218558852e7aebd4) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Update AWS SDK clients and service model types to supported in-major releases.

## 0.38.4

### Patch Changes

- [#362](https://github.com/towardsthecloud/cloudburn/pull/362) [`d090aeb`](https://github.com/towardsthecloud/cloudburn/commit/d090aebf10d27b95318994994dc212bc6e2cc4ba) Thanks [@tynianov1](https://github.com/tynianov1)! - Attribute a suppression directive on a resource's own boundary line to that resource only. A directive such as `} # cloudburn-ignore-all` closing one resource directly above the next no longer also suppresses findings on the resource that starts on the following line, so those findings stay active and still trigger `--exit-code` and `--fail-on`. This applies to both Terraform and CloudFormation YAML. A standalone comment line between two resources still applies to the resource below it.

## 0.38.3

### Patch Changes

- [#342](https://github.com/towardsthecloud/cloudburn/pull/342) [`17c9ade`](https://github.com/towardsthecloud/cloudburn/commit/17c9adee230809f92a3ba0cc79e6e781825530af) Thanks [@axonstone](https://github.com/axonstone)! - Update AWS SDK clients and YAML parsing dependencies to current compatible releases.

## 0.38.2

### Patch Changes

- [#338](https://github.com/towardsthecloud/cloudburn/pull/338) [`1fc5301`](https://github.com/towardsthecloud/cloudburn/commit/1fc5301c18dc219879c32d67b37a61982aad4810) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Ignore a temporary AWS admission directory that another user owns or that is a symbolic link when selecting local coordination storage.

- [#336](https://github.com/towardsthecloud/cloudburn/pull/336) [`3e8d3cb`](https://github.com/towardsthecloud/cloudburn/commit/3e8d3cb63f92faf7d6b4424a8d4e4645d0122320) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Report YAML parse errors in config files as codes with line and column numbers only, so source lines no longer leak into error messages.

- [#335](https://github.com/towardsthecloud/cloudburn/pull/335) [`97007d9`](https://github.com/towardsthecloud/cloudburn/commit/97007d90bbcd4e3b9bef100a37d16f89f8305c7f) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Redact AWS error text in discovery diagnostic `details`, Resource Explorer region status `notes`, and debug logs the same way `categorizeError` redacts thrown errors, and replace credential-provider failures there with fixed credentials guidance. Redaction now also covers ECS and EKS container credential endpoints, `X-Amz-Credential` and SigV4 `Authorization` header values, plain-text AWS secret keys and session tokens, and access key IDs.

- [#339](https://github.com/towardsthecloud/cloudburn/pull/339) [`77ecadb`](https://github.com/towardsthecloud/cloudburn/commit/77ecadbc68050b210dd3ab228044a2632f98c21d) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Keep unresolved IaC values unknown instead of defaulting.

- [#334](https://github.com/towardsthecloud/cloudburn/pull/334) [`0b77c47`](https://github.com/towardsthecloud/cloudburn/commit/0b77c475ab122c296666ec02889efee65ade17dc) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Locate Terraform resources in one linear lexer pass and skip oversized Terraform files.

- [#337](https://github.com/towardsthecloud/cloudburn/pull/337) [`b5c3516`](https://github.com/towardsthecloud/cloudburn/commit/b5c3516dc0869e7233f16a5a7d99f807b24c1adf) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Ignore empty or relative `XDG_CACHE_HOME` when resolving per-user cache directories, export `resolveCloudBurnCacheDirectory`, and refuse symbolic-linked or foreign-owned evidence cache directories.

- [#333](https://github.com/towardsthecloud/cloudburn/pull/333) [`4250bfc`](https://github.com/towardsthecloud/cloudburn/commit/4250bfc7b1e56e6ac717cdf6b686858e1b289fa1) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Make YAML suppression-comment detection linear so long `&`/`!` runs, many quotes, or whitespace-padded directives in a scanned file can no longer hang static scans.
- Updated dependencies [[`77ecadb`](https://github.com/towardsthecloud/cloudburn/commit/77ecadbc68050b210dd3ab228044a2632f98c21d)]:
  - @cloudburn/rules@0.35.2

## 0.38.1

### Patch Changes

- [#323](https://github.com/towardsthecloud/cloudburn/pull/323) [`31d42f6`](https://github.com/towardsthecloud/cloudburn/commit/31d42f6123d98d01c2929a9eee2964964b37728c) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Hydrate catalog-discovered CloudFront distributions from ListDistributions summaries instead of one GetDistribution request per distribution.

- [#324](https://github.com/towardsthecloud/cloudburn/pull/324) [`2c10f45`](https://github.com/towardsthecloud/cloudburn/commit/2c10f45694ec90a3ec0ac9dfa87e57cf890ff4d9) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Hydrate EKS managed node groups for up to 3 clusters per region concurrently, shortening live discovery for accounts with many EKS clusters.

- [#326](https://github.com/towardsthecloud/cloudburn/pull/326) [`654663b`](https://github.com/towardsthecloud/cloudburn/commit/654663b0c5425f6c878767bc987c80d0542902a8) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Speed up CloudWatch log-stream discovery on accounts with many log groups. Log streams are now listed for up to 10 log groups at a time per region instead of one log group after another, with the same results.

- [#330](https://github.com/towardsthecloud/cloudburn/pull/330) [`ce10444`](https://github.com/towardsthecloud/cloudburn/commit/ce104442ce0582743fb5ced8a6df9ca36181cb87) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Speed up untagged-resource discovery by resolving EC2, KMS and SSM creation-origin metadata concurrently within each region.

- [#331](https://github.com/towardsthecloud/cloudburn/pull/331) [`9d80bd9`](https://github.com/towardsthecloud/cloudburn/commit/9d80bd96bd35a6aed12eb194b0d3ab513e8f841b) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Reuse bounded SQLite connections in the local AWS admission store.

- [#328](https://github.com/towardsthecloud/cloudburn/pull/328) [`b73df4e`](https://github.com/towardsthecloud/cloudburn/commit/b73df4e10b94138d255b9e1d1166faad69755b6f) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Reuse persistent evidence cache handles and update only access times on cache hits.

- [#329](https://github.com/towardsthecloud/cloudburn/pull/329) [`0403703`](https://github.com/towardsthecloud/cloudburn/commit/0403703ffc3a0a14ba9e27befc78c300ea8fbc95) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Reuse the sorted Resource Explorer catalog across provisional rule snapshots during live discovery instead of re-sorting it after every dataset completes.

- [#327](https://github.com/towardsthecloud/cloudburn/pull/327) [`8daad1c`](https://github.com/towardsthecloud/cloudburn/commit/8daad1cd6e23f19f21a8d190c191992bedb9ff76) Thanks [@devin-ai-integration](https://github.com/apps/devin-ai-integration)! - Live scans now share each rule's derived evaluation indexes between `evaluateLive` and `getLiveEvaluationCoverage` instead of building them once per callback.
- Updated dependencies [[`8daad1c`](https://github.com/towardsthecloud/cloudburn/commit/8daad1cd6e23f19f21a8d190c191992bedb9ff76), [`d9da329`](https://github.com/towardsthecloud/cloudburn/commit/d9da32908b8956308caddd9f78944c6980f5887a)]:
  - @cloudburn/rules@0.35.1

## 0.38.0

### Minor Changes

- [#313](https://github.com/towardsthecloud/cloudburn/pull/313) [`9906040`](https://github.com/towardsthecloud/cloudburn/commit/99060404d817bcc6f2c1575755fc0c5a75e523e2) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add `resolveScanPolicy`, `flattenFindings`, `filterBuiltInRules`, `validateServices`, and `categorizeError` so integrations share the CLI's policy precedence, finding flattening, rule filtering, service validation, and redacted error categories instead of copying them.

- [#313](https://github.com/towardsthecloud/cloudburn/pull/313) [`9906040`](https://github.com/towardsthecloud/cloudburn/commit/99060404d817bcc6f2c1575755fc0c5a75e523e2) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Remove the deprecated `RuleConfig` and `ScanSource` type aliases and the `RegisteredRules` type, which no package in this repository used. Use `CloudBurnModeConfig` and `Source` instead.

### Patch Changes

- Updated dependencies [[`9906040`](https://github.com/towardsthecloud/cloudburn/commit/99060404d817bcc6f2c1575755fc0c5a75e523e2)]:
  - @cloudburn/rules@0.35.0

## 0.37.3

### Patch Changes

- [#310](https://github.com/towardsthecloud/cloudburn/pull/310) [`8b4996d`](https://github.com/towardsthecloud/cloudburn/commit/8b4996d241b29f7cf3a6cbeffc956d8a54e0f78c) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Stop reporting Cost Explorer as having no data when an account has no SageMaker usage. SageMaker Savings Plans coverage is now read grouped by service, so such an account passes `CLDBRN-AWS-SAGEMAKER-3` and keeps `cost-explorer-access` available.

## 0.37.2

### Patch Changes

- [#308](https://github.com/towardsthecloud/cloudburn/pull/308) [`fc0f015`](https://github.com/towardsthecloud/cloudburn/commit/fc0f015a06fdbdf3c400fe5f116712f2458b1418) Thanks [@axonstone](https://github.com/axonstone)! - Exclude built-in AWS defaults and service-managed resources from untagged-resource discovery. Use scoped EC2, KMS and SSM metadata to distinguish default resources from customer resources, and expose uncertain creation origins as unknown coverage instead of tagging findings.
  
  Keep resources deleted after catalog indexing unknown without skipping valid tagging findings for other resources.
- Updated dependencies [[`fc0f015`](https://github.com/towardsthecloud/cloudburn/commit/fc0f015a06fdbdf3c400fe5f116712f2458b1418)]:
  - @cloudburn/rules@0.34.2

## 0.37.1

### Patch Changes

- [#290](https://github.com/towardsthecloud/cloudburn/pull/290) [`7940b9f`](https://github.com/towardsthecloud/cloudburn/commit/7940b9fc0b97678315476d5ad6a25c8310174514) Thanks [@axonstone](https://github.com/axonstone)! - Complete the coordinated optimization-contract release with immutable rule IDs, a minimal SDK integration example, and installed-package checks. SDK 0.37.1 pins @cloudburn/rules 0.34.1; upgrade the application's SDK dependency and lockfile together (and any direct rules dependency to 0.34.1).
  
  Intentional pre-1.0 changes from SDK 0.36.x: Hub financial fields are nullable; canonical identity, freshness deduplication, and action-aware precedence can change final finding membership/counts/order. Hub Graviton evidence supersedes equivalent native EC2/RDS findings, and Savings Plans namespaces distinguish purchase families. Update runtime guards and persisted result contracts to retain scoped capabilities, recommendation provenance/identity, and optional normalized impact. Unknown financial evidence never means zero. Final providers are post-precedence; evaluations retain pre-precedence evidence. Distinct actions are not automatically additive.
  
  [CloudBurn Cloud #141](https://github.com/towardsthecloud/cloudburn-monorepo/issues/141) must replace its pre-launch result/worker/artifact contract directly; no compatibility adapter or migration is provided. Product profiles remain application-owned. See the [SDK upgrade notes](https://github.com/towardsthecloud/cloudburn/blob/main/packages/sdk/README.md#optimization-contract-upgrade) for the example and integration requirements. The release does not change rule IDs or discovery algorithms from SDK 0.37.0.
- Updated dependencies [[`7940b9f`](https://github.com/towardsthecloud/cloudburn/commit/7940b9fc0b97678315476d5ad6a25c8310174514)]:
  - @cloudburn/rules@0.34.1

## 0.37.0

### Minor Changes

- [#288](https://github.com/towardsthecloud/cloudburn/pull/288) [`d42bb8a`](https://github.com/towardsthecloud/cloudburn/commit/d42bb8a835918db561c91a1e94d2549307482d1d) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Propagate finding `impact` through AWS discovery normalization, evaluation resource projections, and `CloudBurnClient.discover()`; normalize missing or unusable Cost Optimization Hub financial fields to `null` without invalidating otherwise complete recommendations, fill missing summary financials from compatible `GetRecommendation` detail evidence — including the distinct `costCalculationLookbackPeriodInDays` impact window — while keeping known summary values such as zero authoritative, and re-export the new financial evidence types.

- [#286](https://github.com/towardsthecloud/cloudburn/pull/286) [`e9ebe98`](https://github.com/towardsthecloud/cloudburn/commit/e9ebe985e9433192bb479c5a5648f8399af0ca11) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Expose AWS capability metadata and live capability outcomes. `getRuleCapabilities` lists the AWS capabilities a built-in rule requires without any AWS calls, and live `discover()` results now carry a read-only `capabilities` projection that reports `available`, `partial`, `unavailable`, or `error` readiness with machine-readable reasons and account, regional, or recommendation-source scopes. Regional scopes report only Regions with observed dataset evidence and fall back to `all-regions` for an all-Region target with none; `data-unavailable` distinguishes unavailable source data from access or enrollment failures. The projection reuses already collected discovery evidence and never probes, enrolls, or mutates AWS setup.
  
  Catalog prerequisite failures report `dataset-unavailable` for capabilities that could not be assessed, preserving the original Resource Explorer failure in scan diagnostics instead of attributing it to downstream enrollment or permissions.

- [#287](https://github.com/towardsthecloud/cloudburn/pull/287) [`49902e5`](https://github.com/towardsthecloud/cloudburn/commit/49902e594341bd6c42f107787b007950e04c31a4) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Apply deterministic action-aware finding precedence across native and Cost Optimization Hub rules using normalized `resourceKey`/`opportunityId` identity, select the freshest Hub recommendation summary per scoped identity, and expose normalized recommendation metadata on findings and evaluated resources.

### Patch Changes

- Updated dependencies [[`e9ebe98`](https://github.com/towardsthecloud/cloudburn/commit/e9ebe985e9433192bb479c5a5648f8399af0ca11), [`d42bb8a`](https://github.com/towardsthecloud/cloudburn/commit/d42bb8a835918db561c91a1e94d2549307482d1d), [`49902e5`](https://github.com/towardsthecloud/cloudburn/commit/49902e594341bd6c42f107787b007950e04c31a4)]:
  - @cloudburn/rules@0.34.0

## 0.36.1

### Patch Changes

- [#271](https://github.com/towardsthecloud/cloudburn/pull/271) [`518a164`](https://github.com/towardsthecloud/cloudburn/commit/518a164a7b17bd70cb871735ac017a8690644395) Thanks [@axonstone](https://github.com/axonstone)! - Refresh AWS SDK and YAML dependencies used by discovery and IaC scans.

## 0.36.0

### Minor Changes

- [#261](https://github.com/towardsthecloud/cloudburn/pull/261) [`8c295fd`](https://github.com/towardsthecloud/cloudburn/commit/8c295fd0c73803f0e36048bdd00ab522c4ed9ecd) Thanks [@axonstone](https://github.com/axonstone)! - Report unknown coverage instead of a passed evaluation for ECR lifecycle-content rules when a lifecycle policy cannot be parsed, and for the Lambda memory rule when Compute Optimizer has not analyzed a function. The Lambda memory recommendation dataset now retains every Compute Optimizer result for selected functions with a normalized `assessment`, collapsing function versions to the unqualified ARN. The shared ECR lifecycle parser accepts `sinceImagePulled` and `sinceImageTransitioned` as tagged image retention caps in both IaC and discovery scans. Both datasets bump their evidence cache versions so upgraded scans recollect instead of reusing pre-upgrade evidence.

### Patch Changes

- [#263](https://github.com/towardsthecloud/cloudburn/pull/263) [`33ce5f2`](https://github.com/towardsthecloud/cloudburn/commit/33ce5f2bc98ce5b1f8f937aaed9e0972965aadcf) Thanks [@axonstone](https://github.com/axonstone)! - Keep Lambda memory recommendation collection Region-wide so published function versions stay covered, and leave the Lambda function metrics evidence version unchanged so upgrades do not discard cached CloudWatch windows.

- Updated dependencies [[`abef4cd`](https://github.com/towardsthecloud/cloudburn/commit/abef4cd8798a5fc65e6d6799e608f45ce35d72d6), [`8c295fd`](https://github.com/towardsthecloud/cloudburn/commit/8c295fd0c73803f0e36048bdd00ab522c4ed9ecd)]:
  - @cloudburn/rules@0.33.0

## 0.35.2

### Patch Changes

- [#258](https://github.com/towardsthecloud/cloudburn/pull/258) [`27dc6ef`](https://github.com/towardsthecloud/cloudburn/commit/27dc6ef300c7d1a4801a9ac7f2543f7630120380) Thanks [@axonstone](https://github.com/axonstone)! - Include dataset attribution in discovery request telemetry, including uncached loads and shared CloudWatch batches. Report contributing datasets once per attempt and narrow attribution when retrying selected metric queries.

## 0.35.1

### Patch Changes

- [#255](https://github.com/towardsthecloud/cloudburn/pull/255) [`b4eff84`](https://github.com/towardsthecloud/cloudburn/commit/b4eff8413f465037eba952b5402582eb5a6fbaaa) Thanks [@axonstone](https://github.com/axonstone)! - Defer live AWS imports until discovery operations need them. Static scans and package imports avoid AWS client and credential-provider loading, while preserving ESM/CommonJS exports, synchronous helpers, and managed credential and cancellation contexts.

## 0.35.0

### Minor Changes

- [#253](https://github.com/towardsthecloud/cloudburn/pull/253) [`779d55f`](https://github.com/towardsthecloud/cloudburn/commit/779d55f66ff594844a2e7088b7ae2c4d92a81108) Thanks [@axonstone](https://github.com/axonstone)! - Pipeline independent account collection and complete catalog scopes, and report provisional evaluated rule findings through discovery progress. Preserve final precedence, partial-region evidence, and cancellation semantics while reusing the established evidence cache.

- [#252](https://github.com/towardsthecloud/cloudburn/pull/252) [`52305f9`](https://github.com/towardsthecloud/cloudburn/commit/52305f9667d1b11c8431d02a34726e11a45b4cac) Thanks [@axonstone](https://github.com/axonstone)! - Reuse complete historical CloudWatch metric intervals across scans and combine compatible pending queries across datasets. Refresh recent intervals for late data while preserving exact observation windows, sample-weighted aggregates, per-series status, and independent cancellation.

## 0.34.0

### Minor Changes

- [#251](https://github.com/towardsthecloud/cloudburn/pull/251) [`ee068c6`](https://github.com/towardsthecloud/cloudburn/commit/ee068c6cd09ed9507c124d486b821e4fbfc12cca) Thanks [@axonstone](https://github.com/axonstone)! - Add explicitly configured reusable AWS evidence with versioned dependencies, credential-session scopes, local persistent storage, process coordination, freshness provenance, and refresh/off controls. Preserve incomplete coverage and re-evaluate rules and configuration on each scan.

### Patch Changes

- [#248](https://github.com/towardsthecloud/cloudburn/pull/248) [`3b6876f`](https://github.com/towardsthecloud/cloudburn/commit/3b6876f8e5d897e5e48913f7e45cc2b4c71e3772) Thanks [@axonstone](https://github.com/axonstone)! - Reuse ELB inventory for request activity, follow target-group pagination, and preserve later-page relationships. Restrict HTTP request metrics to ALBs and HTTP-only Classic listeners, retaining unsupported or incomplete activity as unknown evidence.

- Updated dependencies [[`3b6876f`](https://github.com/towardsthecloud/cloudburn/commit/3b6876f8e5d897e5e48913f7e45cc2b4c71e3772)]:
  - @cloudburn/rules@0.32.3

## 0.33.0

### Minor Changes

- [#239](https://github.com/towardsthecloud/cloudburn/pull/239) [`5b984b7`](https://github.com/towardsthecloud/cloudburn/commit/5b984b7262f1627abfbf95dd9cf59de907627b3a) Thanks [@axonstone](https://github.com/axonstone)! - Share AWS request pacing, concurrency, and retry feedback across scans and local processes. Meter CloudWatch datapoint throughput, support explicit quota overrides, and report attributed request timing in discovery debug logs.

### Patch Changes

- [#249](https://github.com/towardsthecloud/cloudburn/pull/249) [`bbd31f9`](https://github.com/towardsthecloud/cloudburn/commit/bbd31f9f7e2341b7b8d0f8d1d5fd839374176e23) Thanks [@axonstone](https://github.com/axonstone)! - Manage deadlines, cancellation, credentials, and client disposal across discovery status, initialization, supported resource types, catalog collection, and public pricing. Share catalog and control-plane request admission with discovery collectors, and bound regional status workers and probe retries while preserving setup behavior.

- [#237](https://github.com/towardsthecloud/cloudburn/pull/237) [`761df29`](https://github.com/towardsthecloud/cloudburn/commit/761df293ff815b86ed49d9ac229d77109a87922d) Thanks [@axonstone](https://github.com/axonstone)! - Preserve CloudWatch completeness across every metric loader to prevent false idle findings. Correct Lambda's rolling 7-day window and weight duration by sample counts. Discovery evaluations now include assessed and unknown metric resource coverage and can report `unknown`; callers validating status strings must accept this value. Config metric counts and estimates remain null when evidence is unavailable.

- [#246](https://github.com/towardsthecloud/cloudburn/pull/246) [`68b2ba0`](https://github.com/towardsthecloud/cloudburn/commit/68b2ba0e00fb54708e5f2756049de0652296ac38) Thanks [@axonstone](https://github.com/axonstone)! - Batch SageMaker, NAT gateway, and VPC endpoint metrics across resource lookups to reduce CloudWatch requests while preserving complete evidence and selected resource scope. Bound pending metric work and let S3 and DynamoDB hydration workers continue as individual lookups finish.

- [#247](https://github.com/towardsthecloud/cloudburn/pull/247) [`c0503a6`](https://github.com/towardsthecloud/cloudburn/commit/c0503a691d687e5416034aa9ad6b6656a64f56ec) Thanks [@axonstone](https://github.com/axonstone)! - Reuse CloudFront list-summary price classes and modification timestamps, avoiding redundant distribution detail requests during fallback discovery. Preserve catalog selection and use bounded continuous workers for required detail lookups. Exclude unsupported tenant-only price-class evidence from both summary and detail responses to prevent false pricing findings.

- [#236](https://github.com/towardsthecloud/cloudburn/pull/236) [`61f70d7`](https://github.com/towardsthecloud/cloudburn/commit/61f70d747f909de16178f06fea2bd8c52b7db493) Thanks [@axonstone](https://github.com/axonstone)! - Stop queued discovery work after a fatal mapper failure while preserving prompt cancellation and observing active worker failures.

- Updated dependencies [[`c0503a6`](https://github.com/towardsthecloud/cloudburn/commit/c0503a691d687e5416034aa9ad6b6656a64f56ec), [`761df29`](https://github.com/towardsthecloud/cloudburn/commit/761df293ff815b86ed49d9ac229d77109a87922d)]:
  - @cloudburn/rules@0.32.2

## 0.32.1

### Patch Changes

- [#220](https://github.com/towardsthecloud/cloudburn/pull/220) [`43677ed`](https://github.com/towardsthecloud/cloudburn/commit/43677ed95a2231b580a90a6f2406c3f11e8366a4) Thanks [@axonstone](https://github.com/axonstone)! - Enforce AWS request timeouts, use the discovery control region for STS account-ID resolution when the profile has no default region, and check regional indexes concurrently to reduce all-region discovery latency.

  Cache regional dataset dependencies, load regions concurrently, and retain healthy-region findings when other regions fail. Exclude incomplete regional evidence from joined rules and evaluated-resource projections. Explicit targets also select the region for account and Resource Explorer control-plane calls.

  Require complete CPU and both network directions before counting EC2 idle days, deduplicate daily observations, and align the observation window to complete UTC days.

  Batch CloudWatch queries by supported query and datapoint limits with aligned windows and bounded concurrency, and keep recent log-stream hydration workers busy when individual requests are slow.

  Isolate static dataset relationships and rule evaluation by Terraform module directory or CloudFormation template so one source cannot satisfy another source’s missing lifecycle or autoscaling configuration.

  Index Terraform S3 and ECR policy references once per source scope to avoid rescanning every policy for every resource.

  Use one bounded filesystem walk for mixed IaC scans, skip nested symlink loops and duplicate links, and preserve support for explicit symlink roots.

  Give wrapped AWS service calls one retry owner so retries cannot multiply through nested loops, while retaining transient-error recovery and direct control-plane SDK retries.

  Bound each discovery run with a configurable deadline and cancellation signal. Reuse and release AWS clients and Resource Explorer lookups within the run, pin metric observation time, and trace physical request timing without sensitive request data.

- Updated dependencies [[`43677ed`](https://github.com/towardsthecloud/cloudburn/commit/43677ed95a2231b580a90a6f2406c3f11e8366a4)]:
  - @cloudburn/rules@0.32.1

## 0.32.0

### Minor Changes

- [#217](https://github.com/towardsthecloud/cloudburn/pull/217) [`7a69c3a`](https://github.com/towardsthecloud/cloudburn/commit/7a69c3aeddc7810a4b9dc44400efdf4fbbed93e3) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Load Hub rightsizing through shared enrollment, pagination, and deduplication. Expose typed configurations and common recommendation evidence, with diagnostics for unavailable details and access.

- [#218](https://github.com/towardsthecloud/cloudburn/pull/218) [`e83ad0f`](https://github.com/towardsthecloud/cloudburn/commit/e83ad0f9d8e850f82bf5f62e83897be6788dcbaa) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Load Graviton recommendations through the shared Cost Optimization Hub loader and expose current and recommended configurations, compatibility inference, and common recommendation evidence. Report unavailable evidence as diagnostics.

- [#216](https://github.com/towardsthecloud/cloudburn/pull/216) [`4a5f31b`](https://github.com/towardsthecloud/cloudburn/commit/4a5f31be22c859869f34f44277a7f4b972256c63) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Load idle-capacity recommendations through the shared Cost Optimization Hub session, scoped to the selected Regions. Preserve typed current and recommended configuration and report incomplete or unavailable evidence as diagnostics. Compare exact actions when applying finding precedence.

- [#219](https://github.com/towardsthecloud/cloudburn/pull/219) [`629f912`](https://github.com/towardsthecloud/cloudburn/commit/629f9126aa70fd717670e8d60c84de31547944e7) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Load product-generation upgrade recommendations through the shared Cost Optimization Hub seam. Export typed configurations, project both configurations in evaluation evidence, and report incomplete or denied evidence as unavailable.

### Patch Changes

- [#214](https://github.com/towardsthecloud/cloudburn/pull/214) [`4246560`](https://github.com/towardsthecloud/cloudburn/commit/4246560ab4913b22bbf3ea968eef173b4f81d175) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Detect available Transit Gateway VPC attachments with no traffic during a complete 30-day window and include public regional attachment pricing when available.

- [#215](https://github.com/towardsthecloud/cloudburn/pull/215) [`e265e3b`](https://github.com/towardsthecloud/cloudburn/commit/e265e3b040e3aaa0fe414d86453114d72e6bafe5) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add opt-in Cost Optimization Hub reservation purchase findings with typed evidence, shared read-only loading, and rule-declared native-finding precedence.

- [#207](https://github.com/towardsthecloud/cloudburn/pull/207) [`8f40c21`](https://github.com/towardsthecloud/cloudburn/commit/8f40c218170c6f3c7892247d501e6699fa211f33) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Report Compute, EC2 Instance, and SageMaker Savings Plans purchase recommendations from Cost Optimization Hub, and flag material SageMaker Savings Plans coverage gaps from Cost Explorer without duplicate findings.

- Updated dependencies [[`7a69c3a`](https://github.com/towardsthecloud/cloudburn/commit/7a69c3aeddc7810a4b9dc44400efdf4fbbed93e3), [`4246560`](https://github.com/towardsthecloud/cloudburn/commit/4246560ab4913b22bbf3ea968eef173b4f81d175), [`e265e3b`](https://github.com/towardsthecloud/cloudburn/commit/e265e3b040e3aaa0fe414d86453114d72e6bafe5), [`e83ad0f`](https://github.com/towardsthecloud/cloudburn/commit/e83ad0f9d8e850f82bf5f62e83897be6788dcbaa), [`4a5f31b`](https://github.com/towardsthecloud/cloudburn/commit/4a5f31be22c859869f34f44277a7f4b972256c63), [`8f40c21`](https://github.com/towardsthecloud/cloudburn/commit/8f40c218170c6f3c7892247d501e6699fa211f33), [`629f912`](https://github.com/towardsthecloud/cloudburn/commit/629f9126aa70fd717670e8d60c84de31547944e7)]:
  - @cloudburn/rules@0.32.0

## 0.31.0

### Minor Changes

- [#206](https://github.com/towardsthecloud/cloudburn/pull/206) [`bda6f2d`](https://github.com/towardsthecloud/cloudburn/commit/bda6f2d06907316904cf242add3477d2e89a6593) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add `CLDBRN-AWS-KMS-1` to flag Regions with at least 50 enabled customer-managed KMS keys or at least 10 created during the previous full month. Add `CLDBRN-AWS-KMS-2` to flag enabled customer-managed keys that are at least 90 days old and have no recorded KMS cryptographic use during a complete 90-day tracking window. Both rules share one KMS discovery scan, keep raw aliases private, and surface incomplete metadata without treating it as proof that a key is unused.

### Patch Changes

- [#204](https://github.com/towardsthecloud/cloudburn/pull/204) [`cb8da02`](https://github.com/towardsthecloud/cloudburn/commit/cb8da02f764975f9a9ff98905e586c1b2b72aa85) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add a discovery check that recommends targeted daily AWS Config recording overrides when current inventory, recent resource turnover, and configuration-item volume show a saving. Keep continuous recording for Firewall Manager dependencies, and report inconclusive turnover inspection as unavailable when it could change the finding decision.

- Updated dependencies [[`cb8da02`](https://github.com/towardsthecloud/cloudburn/commit/cb8da02f764975f9a9ff98905e586c1b2b72aa85), [`bda6f2d`](https://github.com/towardsthecloud/cloudburn/commit/bda6f2d06907316904cf242add3477d2e89a6593)]:
  - @cloudburn/rules@0.31.0

## 0.30.1

### Patch Changes

- [#202](https://github.com/towardsthecloud/cloudburn/pull/202) [`a5d4329`](https://github.com/towardsthecloud/cloudburn/commit/a5d43294f0a4f7062b54e6d411dd334f57f79a4a) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Keep readable DynamoDB tables when individual metadata calls are denied, preserve actionable Resource Explorer setup errors, and base Lambda memory and DynamoDB inactivity findings on valid AWS usage evidence. Lambda memory recommendations are now opt-in because they require AWS Compute Optimizer enrollment.

- Updated dependencies [[`a5d4329`](https://github.com/towardsthecloud/cloudburn/commit/a5d43294f0a4f7062b54e6d411dd334f57f79a4a)]:
  - @cloudburn/rules@0.30.1

## 0.30.0

### Minor Changes

- [#195](https://github.com/towardsthecloud/cloudburn/pull/195) [`af4c97d`](https://github.com/towardsthecloud/cloudburn/commit/af4c97d64426c3172f63be984162d72b7815fe81) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Run the ECR lifecycle policy content rules during live discovery by normalizing tagged and untagged retention coverage from each repository policy.

### Patch Changes

- [#193](https://github.com/towardsthecloud/cloudburn/pull/193) [`31f66e6`](https://github.com/towardsthecloud/cloudburn/commit/31f66e63002484cf5bac9a954c04872c9291a4a6) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Load Secrets Manager last-access metadata through paginated `ListSecrets` calls so read-only roles can evaluate unused-secret rules without `DescribeSecret` access.

- [#196](https://github.com/towardsthecloud/cloudburn/pull/196) [`51ee56c`](https://github.com/towardsthecloud/cloudburn/commit/51ee56ce86d72cc13258d57fa44584bb4d5a6435) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Report whether AWS discovery was blocked by a service control policy or resource-based policy when the AWS error identifies the denial source.

- Updated dependencies [[`af4c97d`](https://github.com/towardsthecloud/cloudburn/commit/af4c97d64426c3172f63be984162d72b7815fe81)]:
  - @cloudburn/rules@0.30.0

## 0.29.0

### Minor Changes

- [#166](https://github.com/towardsthecloud/cloudburn/pull/166) [`783e67c`](https://github.com/towardsthecloud/cloudburn/commit/783e67cb0e1da3a6938f6667a6f54c10d4ba9763) Thanks [@axonstone](https://github.com/axonstone)! - Remove four heuristic AWS rules that could flag valid cost choices without usage evidence: disabled API Gateway caching, missing CloudWatch metric filters, configured Lambda provisioned concurrency, and ungated S3 Intelligent-Tiering. Default scans no longer report those findings, and the unused provider datasets are no longer loaded or exported.

- [#179](https://github.com/towardsthecloud/cloudburn/pull/179) [`442bf8b`](https://github.com/towardsthecloud/cloudburn/commit/442bf8b120b9cbe8788b7bb964100023ba6420c8) Thanks [@axonstone](https://github.com/axonstone)! - Add an AWS cost guardrail that flags budgets forecast to breach their limit before actual spend exceeds it.

### Patch Changes

- [#191](https://github.com/towardsthecloud/cloudburn/pull/191) [`6bb5baa`](https://github.com/towardsthecloud/cloudburn/commit/6bb5baacd9b99b23f9bbdf107ba6e03394b5e321) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Mark discovery datasets unavailable when every regional load is denied, so affected rules are skipped instead of reported as passing against an empty dataset.

- [#192](https://github.com/towardsthecloud/cloudburn/pull/192) [`40bbec2`](https://github.com/towardsthecloud/cloudburn/commit/40bbec2ea82d93fc203901b0de4811a9f357c473) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Load Lambda configuration through paginated `ListFunctions` calls so read-only roles can evaluate Lambda discovery rules without `GetFunctionConfiguration` access.

- Updated dependencies [[`783e67c`](https://github.com/towardsthecloud/cloudburn/commit/783e67cb0e1da3a6938f6667a6f54c10d4ba9763), [`442bf8b`](https://github.com/towardsthecloud/cloudburn/commit/442bf8b120b9cbe8788b7bb964100023ba6420c8)]:
  - @cloudburn/rules@0.29.0

## 0.28.0

### Minor Changes

- [#164](https://github.com/towardsthecloud/cloudburn/pull/164) [`5fa14dc`](https://github.com/towardsthecloud/cloudburn/commit/5fa14dc0ffe090c4d2d0ff2ccbb4f73344beb12b) Thanks [@axonstone](https://github.com/axonstone)! - Add optional discovery evaluation evidence with normalized resource identities, complete rule metadata, and explicit
  triggered, passed, or not-applicable outcomes for generic SDK consumers.

### Patch Changes

- Updated dependencies [[`5fa14dc`](https://github.com/towardsthecloud/cloudburn/commit/5fa14dc0ffe090c4d2d0ff2ccbb4f73344beb12b)]:
  - @cloudburn/rules@0.28.0

## 0.27.0

### Minor Changes

- [#161](https://github.com/towardsthecloud/cloudburn/pull/161) [`2b7f011`](https://github.com/towardsthecloud/cloudburn/commit/2b7f01139c6fcbc51761370ca5785f0ddebec5ce) Thanks [@axonstone](https://github.com/axonstone)! - Add opt-in live rule evaluation evidence so SDK consumers can report which resources passed each discovery check.

### Patch Changes

- Updated dependencies [[`2b7f011`](https://github.com/towardsthecloud/cloudburn/commit/2b7f01139c6fcbc51761370ca5785f0ddebec5ce)]:
  - @cloudburn/rules@0.27.0

## 0.26.0

### Minor Changes

- [#135](https://github.com/towardsthecloud/cloudburn/pull/135) [`375f489`](https://github.com/towardsthecloud/cloudburn/commit/375f489a05a22b78373e4c38062f5dd8f8916f66) Thanks [@axonstone](https://github.com/axonstone)! - Carry the RDS storage type in the static and discovery RDS instance datasets, and add a static ElastiCache cluster dataset that normalizes node types from Terraform cache clusters and replication groups plus their CloudFormation equivalents.

### Patch Changes

- Updated dependencies [[`375f489`](https://github.com/towardsthecloud/cloudburn/commit/375f489a05a22b78373e4c38062f5dd8f8916f66)]:
  - @cloudburn/rules@0.26.0

## 0.25.0

### Minor Changes

- [#133](https://github.com/towardsthecloud/cloudburn/pull/133) [`f3b9ab3`](https://github.com/towardsthecloud/cloudburn/commit/f3b9ab37f36d8e4690de2018a57ac291e0d9d82d) Thanks [@axonstone](https://github.com/axonstone)! - Expose rule severity, observable mode-specific fail-on policy results, and auditable resource-local Terraform and CloudFormation YAML suppressions in static scan results.

### Patch Changes

- Updated dependencies [[`f3b9ab3`](https://github.com/towardsthecloud/cloudburn/commit/f3b9ab37f36d8e4690de2018a57ac291e0d9d82d)]:
  - @cloudburn/rules@0.25.0

## 0.24.1

### Patch Changes

- [`1ad8fab`](https://github.com/towardsthecloud/cloudburn/commit/1ad8fab27ee6c2ecce5d0bcfcf93fd5efbe80c3a) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Refresh toolchain dependencies: pin TypeScript to 5.9.3 (guarded against `pnpm update --latest` via `updateConfig.ignoreDependencies`), update Biome to 2.5.4, and rebuild the workspace lockfile so installed versions match the declared catalog.

## 0.24.0

### Minor Changes

- [#71](https://github.com/towardsthecloud/cloudburn/pull/71) [`ec078bc`](https://github.com/towardsthecloud/cloudburn/commit/ec078bc33e208812b6ce5898d7046987cb8da41f) Thanks [@axonstone](https://github.com/axonstone)! - Hydrate normalized AWS Budget spend details and support opt-in global untagged-resource discovery through a Resource Explorer aggregator.

- [#73](https://github.com/towardsthecloud/cloudburn/pull/73) [`e66ff1f`](https://github.com/towardsthecloud/cloudburn/commit/e66ff1f23eda9f77b7faa76754477c5afc58c91d) Thanks [@axonstone](https://github.com/axonstone)! - Harden live discovery throughput and resilience: RDS instances and snapshots are described in filtered batches instead of one call per identifier, ELBv2 target-group lookups run in bounded parallel batches, Route 53 operations share the account-wide five-request-per-second budget across datasets, retries, and concurrent discovery runs, shared SageMaker endpoint configs are described once per region, every discover run caps combined in-flight AWS calls per service and region across concurrent datasets, Resource Explorer catalog failures degrade to account-scoped datasets with diagnostics instead of aborting the run, and `CloudBurnClient.discover` accepts an `onProgress` callback streaming catalog and dataset progress events.

### Patch Changes

- [#70](https://github.com/towardsthecloud/cloudburn/pull/70) [`aff07f8`](https://github.com/towardsthecloud/cloudburn/commit/aff07f8377e49fb2f1a215e46de901415a12d71e) Thanks [@axonstone](https://github.com/axonstone)! - Report malformed and oversized static IaC files as sanitized non-fatal scan diagnostics without changing the public parser return shape, and reuse account identity resolution within each discovery run.

- Updated dependencies [[`ec078bc`](https://github.com/towardsthecloud/cloudburn/commit/ec078bc33e208812b6ce5898d7046987cb8da41f)]:
  - @cloudburn/rules@0.24.0

## 0.23.1

### Patch Changes

- [#67](https://github.com/towardsthecloud/cloudburn/pull/67) [`06bb5de`](https://github.com/towardsthecloud/cloudburn/commit/06bb5de0fe5f2c02dc679afe61767e282109d015) Thanks [@axonstone](https://github.com/axonstone)! - Harden live discovery and static scanning: CloudWatch Logs metric-filter hydration now bounds concurrent DescribeMetricFilters calls, every AWS client uses adaptive retry mode with explicit connection/request timeouts, and malformed Terraform files are skipped instead of aborting the entire static scan.

## 0.23.0

### Minor Changes

- [#66](https://github.com/towardsthecloud/cloudburn/pull/66) [`cb7cf91`](https://github.com/towardsthecloud/cloudburn/commit/cb7cf911c1c18ecf9ae025944614e42ec44c5eb0) Thanks [@axonstone](https://github.com/axonstone)! - Add scoped AWS credentials support for live discovery. `CloudBurnClient.discover()` accepts `aws.credentials` (a static identity or credential provider), and the new `withAwsClientCredentials()` helper scopes credentials to every AWS client created inside a callback. Existing behavior is unchanged when no credentials are supplied.

## 0.22.0

### Minor Changes

- [#62](https://github.com/towardsthecloud/cloudburn/pull/62) [`4d25e80`](https://github.com/towardsthecloud/cloudburn/commit/4d25e80b65edbff1eb556896973b1032a9319255) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS discovery support for EC2 stop timestamps and SageMaker endpoint activity.

### Patch Changes

- Updated dependencies [[`4d25e80`](https://github.com/towardsthecloud/cloudburn/commit/4d25e80b65edbff1eb556896973b1032a9319255)]:
  - @cloudburn/rules@0.23.0

## 0.21.2

### Patch Changes

- [#58](https://github.com/towardsthecloud/cloudburn/pull/58) [`67c3b85`](https://github.com/towardsthecloud/cloudburn/commit/67c3b850e90902e51f480ee2112a0a75544dab5c) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Gracefully degrade AWS discovery when required datasets are throttled or otherwise unavailable by retrying longer and surfacing skipped-rule diagnostics instead of aborting the run.

- Updated dependencies [[`e1d241f`](https://github.com/towardsthecloud/cloudburn/commit/e1d241f0d50b4a3acc3e1facf5b633005e13415d)]:
  - @cloudburn/rules@0.22.0

## 0.21.1

### Patch Changes

- [#55](https://github.com/towardsthecloud/cloudburn/pull/55) [`becbfa3`](https://github.com/towardsthecloud/cloudburn/commit/becbfa39f352be0f1ad33585af199ad55e2ebe69) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Reduce live discovery fan-out with batched Resource Explorer queries, add throttling-aware retries and debug tracing, and add log-group-level CloudWatch activity hydration to avoid full log-stream enumeration for stale log group checks.

- Updated dependencies [[`becbfa3`](https://github.com/towardsthecloud/cloudburn/commit/becbfa39f352be0f1ad33585af199ad55e2ebe69)]:
  - @cloudburn/rules@0.21.1

## 0.21.0

### Minor Changes

- [#52](https://github.com/towardsthecloud/cloudburn/pull/52) [`8cd3b28`](https://github.com/towardsthecloud/cloudburn/commit/8cd3b28794555b0a876830b55e77ce21622fa581) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS static IaC dataset support for new cost review rules across S3, ECR, EBS, EC2, DynamoDB, ECS, Lambda, RDS, and Redshift.

### Patch Changes

- [#53](https://github.com/towardsthecloud/cloudburn/pull/53) [`b59a9f3`](https://github.com/towardsthecloud/cloudburn/commit/b59a9f3b0f2ae04894095cf79d3b070e61e1fbb6) Thanks [@axonstone](https://github.com/axonstone)! - Add AWS discovery dataset support for idle NAT gateways and running SageMaker notebook instances.

- Updated dependencies [[`8cd3b28`](https://github.com/towardsthecloud/cloudburn/commit/8cd3b28794555b0a876830b55e77ce21622fa581), [`b59a9f3`](https://github.com/towardsthecloud/cloudburn/commit/b59a9f3b0f2ae04894095cf79d3b070e61e1fbb6)]:
  - @cloudburn/rules@0.21.0

## 0.20.0

### Minor Changes

- [#50](https://github.com/towardsthecloud/cloudburn/pull/50) [`e9b3176`](https://github.com/towardsthecloud/cloudburn/commit/e9b317658e97cc11670b0fc962eed3d08f0368d5) Thanks [@axonstone](https://github.com/axonstone)! - Add shared S3 analysis support for detecting lifecycle rules that abort incomplete multipart uploads within 7 days.

- [#48](https://github.com/towardsthecloud/cloudburn/pull/48) [`c5da62e`](https://github.com/towardsthecloud/cloudburn/commit/c5da62e474f04daedaea58cc26a46082dc18cbd6) Thanks [@axonstone](https://github.com/axonstone)! - Add static AWS dataset loaders for the new dual-mode IaC rules, including DynamoDB autoscaling state, Elastic IP association state, EKS node groups, EMR cluster instance types, and Route 53 records and health checks across Terraform and CloudFormation inputs.

- [#49](https://github.com/towardsthecloud/cloudburn/pull/49) [`0a91238`](https://github.com/towardsthecloud/cloudburn/commit/0a9123845a9c7486415d50fb2ee466b4b4095c04) Thanks [@axonstone](https://github.com/axonstone)! - Add AWS discovery datasets and hydrators for Lambda memory sizing, CloudWatch log metric-filter coverage, DynamoDB table utilization, Budgets and Cost Anomaly Detection summaries, load balancer request activity, CloudFront request activity, and ElastiCache cluster activity.

### Patch Changes

- Updated dependencies [[`0a91238`](https://github.com/towardsthecloud/cloudburn/commit/0a9123845a9c7486415d50fb2ee466b4b4095c04), [`e9b3176`](https://github.com/towardsthecloud/cloudburn/commit/e9b317658e97cc11670b0fc962eed3d08f0368d5), [`c5da62e`](https://github.com/towardsthecloud/cloudburn/commit/c5da62e474f04daedaea58cc26a46082dc18cbd6)]:
  - @cloudburn/rules@0.20.0

## 0.19.0

### Minor Changes

- [#47](https://github.com/towardsthecloud/cloudburn/pull/47) [`f44751b`](https://github.com/towardsthecloud/cloudburn/commit/f44751b57e30beec44eea85fd28d911544f38ce6) Thanks [@axonstone](https://github.com/axonstone)! - Add AWS discovery loaders and registry wiring for API Gateway stages, CloudFront distributions, Cost Explorer service spend deltas, DynamoDB tables and autoscaling, Route 53 zones, records, and health checks, and Secrets Manager secrets.

- [#45](https://github.com/towardsthecloud/cloudburn/pull/45) [`9413ce1`](https://github.com/towardsthecloud/cloudburn/commit/9413ce138cf0bdf5ed95e7231a796e884692831e) Thanks [@axonstone](https://github.com/axonstone)! - Add AWS discovery datasets and hydrators for Lambda function metrics plus enriched RDS instance, reservation, CPU, and snapshot metadata needed by the new ELB, Lambda, and RDS built-in rules.

### Patch Changes

- Updated dependencies [[`f44751b`](https://github.com/towardsthecloud/cloudburn/commit/f44751b57e30beec44eea85fd28d911544f38ce6), [`9413ce1`](https://github.com/towardsthecloud/cloudburn/commit/9413ce138cf0bdf5ed95e7231a796e884692831e)]:
  - @cloudburn/rules@0.19.0

## 0.18.0

### Minor Changes

- [#42](https://github.com/towardsthecloud/cloudburn/pull/42) [`58b7ff0`](https://github.com/towardsthecloud/cloudburn/commit/58b7ff07e307ebdcd67b9689c04904789dd765a1) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS discovery dataset support for richer EBS volume metadata and EBS snapshot hydration used by the new EBS discovery rules.

### Patch Changes

- Updated dependencies [[`58b7ff0`](https://github.com/towardsthecloud/cloudburn/commit/58b7ff07e307ebdcd67b9689c04904789dd765a1)]:
  - @cloudburn/rules@0.18.0

## 0.17.2

### Patch Changes

- Updated dependencies [[`a5d9bd4`](https://github.com/towardsthecloud/cloudburn/commit/a5d9bd44ed280d8226a6657f49af19dfba16f36a)]:
  - @cloudburn/rules@0.17.2

## 0.17.1

### Patch Changes

- Updated dependencies [[`b46ad3b`](https://github.com/towardsthecloud/cloudburn/commit/b46ad3b7d483b5a1176b42e115da0be97afc2c3c)]:
  - @cloudburn/rules@0.17.1

## 0.17.0

### Minor Changes

- [#70](https://github.com/towardsthecloud/cloudburn/pull/70) [`86973af`](https://github.com/towardsthecloud/cloudburn/commit/86973af86fa232b34de2c84db1b044d7e08d4872) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS discovery datasets and loaders for ElastiCache, EMR, and Redshift cost checks.

### Patch Changes

- [#69](https://github.com/towardsthecloud/cloudburn/pull/69) [`5b2b05d`](https://github.com/towardsthecloud/cloudburn/commit/5b2b05da55a407a9355e00ff705675ca63902ffc) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Avoid auto-loading repository `.cloudburn.yml`/`.cloudburn.yaml` while running in CI unless an explicit config path is provided.

- [#68](https://github.com/towardsthecloud/cloudburn/pull/68) [`174948b`](https://github.com/towardsthecloud/cloudburn/commit/174948bc5cf9ad39a0a202df45bd258ec856f017) Thanks [@dannysteenman](https://github.com/dannysteenman)! - fix cloudformation parsing to skip symlinks and oversized templates during static scans

- Updated dependencies [[`86973af`](https://github.com/towardsthecloud/cloudburn/commit/86973af86fa232b34de2c84db1b044d7e08d4872)]:
  - @cloudburn/rules@0.17.0

## 0.16.0

### Minor Changes

- [#64](https://github.com/towardsthecloud/cloudburn/pull/64) [`6c5ede0`](https://github.com/towardsthecloud/cloudburn/commit/6c5ede0afdf5ee0f1eff46a7092731a86ecebea0) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS discovery dataset support for reserved instances, load balancers, and target groups, and enrich discovered EC2 instances with architecture and launch time metadata.

- [#66](https://github.com/towardsthecloud/cloudburn/pull/66) [`2bd5361`](https://github.com/towardsthecloud/cloudburn/commit/2bd53619cb89f2dbb911e83319993e57632c9b44) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS ECS and EKS discovery datasets, hydrators, and AWS SDK clients required by the new ECS and EKS discovery rules.

### Patch Changes

- Updated dependencies [[`2bd5361`](https://github.com/towardsthecloud/cloudburn/commit/2bd53619cb89f2dbb911e83319993e57632c9b44), [`6c5ede0`](https://github.com/towardsthecloud/cloudburn/commit/6c5ede0afdf5ee0f1eff46a7092731a86ecebea0)]:
  - @cloudburn/rules@0.16.0

## 0.15.0

### Minor Changes

- [#63](https://github.com/towardsthecloud/cloudburn/pull/63) [`dc32229`](https://github.com/towardsthecloud/cloudburn/commit/dc32229f8703c590e70da30970312548b7aa25a1) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS discovery datasets and hydrators for CloudTrail trails and CloudWatch Logs log groups and log streams.

- [#59](https://github.com/towardsthecloud/cloudburn/pull/59) [`02a6583`](https://github.com/towardsthecloud/cloudburn/commit/02a6583e7b84250746e89a3378d97985b13f4c82) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add mode-local `services` config filtering for `scan` and `discover`, and rename the exported scan-mode type from `ScanSource` to `Source`.

- [#61](https://github.com/towardsthecloud/cloudburn/pull/61) [`86ef49e`](https://github.com/towardsthecloud/cloudburn/commit/86ef49e617c9ff1e1c5e7bbcb7463e67a02bb9c2) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Remove `text` from the config output-format contract. CloudBurn config now accepts only `table` or `json` for mode `format`, and existing `format: text` values fail validation.

### Patch Changes

- [#62](https://github.com/towardsthecloud/cloudburn/pull/62) [`f0dc39c`](https://github.com/towardsthecloud/cloudburn/commit/f0dc39cf1385832efb5c6a4aa51a997c946eb4cf) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Extend AWS EC2 and EBS discovery hydration so EBS volume datasets include attachment metadata and EC2 instance datasets include instance state for attachment-aware cost rules.

- Updated dependencies [[`dc32229`](https://github.com/towardsthecloud/cloudburn/commit/dc32229f8703c590e70da30970312548b7aa25a1), [`f0dc39c`](https://github.com/towardsthecloud/cloudburn/commit/f0dc39cf1385832efb5c6a4aa51a997c946eb4cf), [`02a6583`](https://github.com/towardsthecloud/cloudburn/commit/02a6583e7b84250746e89a3378d97985b13f4c82)]:
  - @cloudburn/rules@0.15.0

## 0.14.0

### Minor Changes

- [#55](https://github.com/towardsthecloud/cloudburn/pull/55) [`c25f3cd`](https://github.com/towardsthecloud/cloudburn/commit/c25f3cda250f1e6f558d1c65137cdade9f556640) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS datasets and hydrators for ECR lifecycle policy discovery, Elastic IP association state, interface VPC endpoint activity, RDS idle detection, and EC2 low-utilization evaluation.

### Patch Changes

- Updated dependencies [[`c25f3cd`](https://github.com/towardsthecloud/cloudburn/commit/c25f3cda250f1e6f558d1c65137cdade9f556640)]:
  - @cloudburn/rules@0.14.0

## 0.13.3

### Patch Changes

- [#50](https://github.com/towardsthecloud/cloudburn/pull/50) [`e44707c`](https://github.com/towardsthecloud/cloudburn/commit/e44707cf0a0c25e0addbad9fc0de4556ecdb475f) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Refresh the npm README with clearer SDK docs for static scans, discovery setup, and core entrypoints.

- Updated dependencies [[`e44707c`](https://github.com/towardsthecloud/cloudburn/commit/e44707cf0a0c25e0addbad9fc0de4556ecdb475f)]:
  - @cloudburn/rules@0.13.2

## 0.13.2

### Patch Changes

- [#48](https://github.com/towardsthecloud/cloudburn/pull/48) [`e754f73`](https://github.com/towardsthecloud/cloudburn/commit/e754f73d73051d2965d5ba50559474e0362d1df5) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Fix AWS Resource Explorer discovery and initialization for local-only accounts by using the selected region as the control plane, reusing existing local indexes, and falling back to local-only setup when cross-region aggregator creation is denied.

- [#48](https://github.com/towardsthecloud/cloudburn/pull/48) [`e754f73`](https://github.com/towardsthecloud/cloudburn/commit/e754f73d73051d2965d5ba50559474e0362d1df5) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Treat AWS service access-denied errors during live discovery hydration as non-fatal diagnostics so CloudBurn can continue evaluating other datasets instead of aborting the full discover run.

## 0.13.1

### Patch Changes

- [#46](https://github.com/towardsthecloud/cloudburn/pull/46) [`3839f9b`](https://github.com/towardsthecloud/cloudburn/commit/3839f9b0ea143984426caba4b53f7ae46abfbde8) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Rename IaC source location fields from `startLine` and `startColumn` to `line` and `column` in parser and scanner results.

- Updated dependencies [[`3839f9b`](https://github.com/towardsthecloud/cloudburn/commit/3839f9b0ea143984426caba4b53f7ae46abfbde8)]:
  - @cloudburn/rules@0.13.1

## 0.13.0

### Minor Changes

- [#44](https://github.com/towardsthecloud/cloudburn/pull/44) [`de903f2`](https://github.com/towardsthecloud/cloudburn/commit/de903f25fac295271b4d2c5457d48e0b7fd3c20d) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add AWS RDS DB instance discovery hydration and registry wiring for the shared `aws-rds-instances` dataset used by the built-in RDS preferred instance-class rule.

### Patch Changes

- Updated dependencies [[`de903f2`](https://github.com/towardsthecloud/cloudburn/commit/de903f25fac295271b4d2c5457d48e0b7fd3c20d)]:
  - @cloudburn/rules@0.13.0

## 0.12.0

### Minor Changes

- [#41](https://github.com/towardsthecloud/cloudburn/pull/41) [`1e54a6b`](https://github.com/towardsthecloud/cloudburn/commit/1e54a6b5d747d4ef08915e98122a5cd26aa75b3d) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add static `aws-rds-instances` dataset loading so IaC scans can evaluate RDS DB instance class optimization rules.

- [#42](https://github.com/towardsthecloud/cloudburn/pull/42) [`6e7e1ac`](https://github.com/towardsthecloud/cloudburn/commit/6e7e1accc9aa3a58bb0d08a4dea7c63d9d7e0c67) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add real `.cloudburn.yml` and `.cloudburn.yaml` support with mode-specific `iac` and `discovery` config, explicit config-path loading, and mode-aware rule filtering.

### Patch Changes

- Updated dependencies [[`1e54a6b`](https://github.com/towardsthecloud/cloudburn/commit/1e54a6b5d747d4ef08915e98122a5cd26aa75b3d)]:
  - @cloudburn/rules@0.12.0

## 0.11.0

### Minor Changes

- [#37](https://github.com/towardsthecloud/cloudburn/pull/37) [`685a2c5`](https://github.com/towardsthecloud/cloudburn/commit/685a2c501e543e8d7b59b37c8aa4263d8bc4ce8a) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add S3 bucket discovery hydration for lifecycle and intelligent-tiering based optimization rules.

### Patch Changes

- Updated dependencies [[`685a2c5`](https://github.com/towardsthecloud/cloudburn/commit/685a2c501e543e8d7b59b37c8aa4263d8bc4ce8a)]:
  - @cloudburn/rules@0.11.0

## 0.10.0

### Minor Changes

- [#35](https://github.com/towardsthecloud/cloudburn/pull/35) [`267db25`](https://github.com/towardsthecloud/cloudburn/commit/267db25a3e3480d443d58a11cd3a7580646ad113) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Refactor static IaC scanning to use SDK-owned dataset registries and `StaticResourceBag`, so new static rules can be added without expanding the scan engine.

### Patch Changes

- Updated dependencies [[`267db25`](https://github.com/towardsthecloud/cloudburn/commit/267db25a3e3480d443d58a11cd3a7580646ad113)]:
  - @cloudburn/rules@0.10.0

## 0.9.0

### Minor Changes

- [#31](https://github.com/towardsthecloud/cloudburn/pull/31) [`163bab8`](https://github.com/towardsthecloud/cloudburn/commit/163bab87b4677e91b130bfcabb1e5ee6c0535079) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Refresh SDK-exposed built-in rule metadata to include the new S3 and EC2 cost optimization rules and updated S3 scan-mode support.

- [#33](https://github.com/towardsthecloud/cloudburn/pull/33) [`ac6a4be`](https://github.com/towardsthecloud/cloudburn/commit/ac6a4be9584481e7e887b8b5d9223a5b5494cb9b) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Refactor AWS live discovery to a registry-driven dataset orchestration flow and rename the provider orchestration module to `discovery.ts`.

### Patch Changes

- Updated dependencies [[`ac6a4be`](https://github.com/towardsthecloud/cloudburn/commit/ac6a4be9584481e7e887b8b5d9223a5b5494cb9b), [`163bab8`](https://github.com/towardsthecloud/cloudburn/commit/163bab87b4677e91b130bfcabb1e5ee6c0535079)]:
  - @cloudburn/rules@0.9.0

## 0.8.2

### Patch Changes

- [#29](https://github.com/towardsthecloud/cloudburn/pull/29) [`b734230`](https://github.com/towardsthecloud/cloudburn/commit/b734230a2151e5e6d4d366e1fa36bc408a7de1c8) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Expose built-in rule metadata through the SDK and enrich `cloudburn rules list` to group rules by provider and service.

  `cloudburn rules list` now shows `RULE_ID: description` in human-readable output and returns rule metadata objects in JSON instead of bare rule ID strings.

## 0.8.1

### Patch Changes

- [#26](https://github.com/towardsthecloud/cloudburn/pull/26) [`c474ddb`](https://github.com/towardsthecloud/cloudburn/commit/c474ddbf534190efe7dd9bb585d24ba1c503dfb1) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add an EC2 preferred-instance rule for static and discovery scans, including curated family recommendations and EC2 instance hydration support.

- Updated dependencies [[`c474ddb`](https://github.com/towardsthecloud/cloudburn/commit/c474ddbf534190efe7dd9bb585d24ba1c503dfb1)]:
  - @cloudburn/rules@0.8.1

## 0.8.0

### Minor Changes

- [#24](https://github.com/towardsthecloud/cloudburn/pull/24) [`0bf6dc3`](https://github.com/towardsthecloud/cloudburn/commit/0bf6dc3bbda5fbb4788258fc4cdc0560156a0398) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Route live AWS discovery through AWS Resource Explorer catalogs plus targeted hydrators, expose discovery setup and introspection helpers on `CloudBurnClient`, remove the legacy `scanLive()` / `live.*` compatibility surface, require discovery rules to declare `liveDiscovery`, and fail fast on missing or filtered default Resource Explorer views.

### Patch Changes

- Updated dependencies [[`0bf6dc3`](https://github.com/towardsthecloud/cloudburn/commit/0bf6dc3bbda5fbb4788258fc4cdc0560156a0398)]:
  - @cloudburn/rules@0.8.0

## 0.7.0

### Minor Changes

- [#21](https://github.com/towardsthecloud/cloudburn/pull/21) [`c0a57c8`](https://github.com/towardsthecloud/cloudburn/commit/c0a57c8642c94cd46835d3b0550696f255ebff23) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add Lambda function discoverer using `paginateListFunctions` and wire `lambdaFunctions` into the AWS scanner's `LiveEvaluationContext`.

### Patch Changes

- [#21](https://github.com/towardsthecloud/cloudburn/pull/21) [`c0a57c8`](https://github.com/towardsthecloud/cloudburn/commit/c0a57c8642c94cd46835d3b0550696f255ebff23) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Run AWS live discoverers concurrently, degrade to partial results when individual discoverers or Lambda regions fail, and add focused Lambda discovery coverage for normalization and live-scan findings.

- Updated dependencies [[`c0a57c8`](https://github.com/towardsthecloud/cloudburn/commit/c0a57c8642c94cd46835d3b0550696f255ebff23), [`c0a57c8`](https://github.com/towardsthecloud/cloudburn/commit/c0a57c8642c94cd46835d3b0550696f255ebff23)]:
  - @cloudburn/rules@0.7.0

## 0.6.1

### Patch Changes

- [#19](https://github.com/towardsthecloud/cloudburn/pull/19) [`231a7b0`](https://github.com/towardsthecloud/cloudburn/commit/231a7b06d4acfe34f3d2fd749fd118c71c6a0483) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Expose `parseIaC` from the SDK package root as a public autodetect parser helper for Terraform and CloudFormation inputs.

## 0.6.0

### Minor Changes

- [#16](https://github.com/towardsthecloud/cloudburn/pull/16) [`dee5aa0`](https://github.com/towardsthecloud/cloudburn/commit/dee5aa012f4b11da2fd4bc102f63bcdf2acc1b98) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add CloudFormation static parsing and aggregate Terraform and CloudFormation resources through a shared static IaC scan path.

### Patch Changes

- Updated dependencies [[`dee5aa0`](https://github.com/towardsthecloud/cloudburn/commit/dee5aa012f4b11da2fd4bc102f63bcdf2acc1b98)]:
  - @cloudburn/rules@0.6.0

## 0.5.0

### Minor Changes

- [#14](https://github.com/towardsthecloud/cloudburn/pull/14) [`a16b579`](https://github.com/towardsthecloud/cloudburn/commit/a16b579bd223464a55245dd8459e6a062626d9e2) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Generalize Terraform parsing to extract all AWS `resource` blocks into a shared static resource catalog for rule evaluation.

### Patch Changes

- Updated dependencies [[`a16b579`](https://github.com/towardsthecloud/cloudburn/commit/a16b579bd223464a55245dd8459e6a062626d9e2)]:
  - @cloudburn/rules@0.5.0

## 0.4.0

### Minor Changes

- [`9547c27`](https://github.com/towardsthecloud/cloudburn/commit/9547c273e21ba25bbb4b3567aed0129d1a3dd5e2) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Adopt the lean canonical scan contract with provider-grouped rule results, rule-level `service` / `source` / `message` fields, nested findings that omit empty optional values, and preserved Terraform source locations for IaC matches.

### Patch Changes

- Updated dependencies [[`9547c27`](https://github.com/towardsthecloud/cloudburn/commit/9547c273e21ba25bbb4b3567aed0129d1a3dd5e2)]:
  - @cloudburn/rules@0.4.0

## 0.3.0

### Minor Changes

- [#8](https://github.com/towardsthecloud/cloudburn/pull/8) [`e45d012`](https://github.com/towardsthecloud/cloudburn/commit/e45d012297e4cd19560fb84ca8dd0fa1f6cf7a23) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add Terraform static scanning for literal EBS gp2 volumes and extend the built-in EBS current-generation rule to support both live discovery and IaC evaluation.

### Patch Changes

- Updated dependencies [[`e45d012`](https://github.com/towardsthecloud/cloudburn/commit/e45d012297e4cd19560fb84ca8dd0fa1f6cf7a23)]:
  - @cloudburn/rules@0.3.0

## 1.0.0

### Major Changes

- [#2](https://github.com/towardsthecloud/cloudburn/pull/2) [`dbe5ab2`](https://github.com/towardsthecloud/cloudburn/commit/dbe5ab21d56d803452b5b62a7d92b648942af583) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Standardize rule conventions for multi-cloud support: new CLDBRN rule ID format, ScanMode replaced by Source, severity removed, Finding.location replaced by structured ResourceLocation, rule files and exports renamed to policy-describing names.

### Patch Changes

- Updated dependencies [[`dbe5ab2`](https://github.com/towardsthecloud/cloudburn/commit/dbe5ab21d56d803452b5b62a7d92b648942af583)]:
  - @cloudburn/rules@1.0.0

## 0.2.0

### Minor Changes

- [#1](https://github.com/towardsthecloud/cloudburn/pull/1) [`73cd4b0`](https://github.com/towardsthecloud/cloudburn/commit/73cd4b080aaca0c6601d565ea6e7958780c8de0c) Thanks [@dannysteenman](https://github.com/dannysteenman)! - Add the first executable live AWS rule for detecting EBS gp2 volumes that should migrate to gp3.

### Patch Changes

- Updated dependencies [[`73cd4b0`](https://github.com/towardsthecloud/cloudburn/commit/73cd4b080aaca0c6601d565ea6e7958780c8de0c)]:
  - @cloudburn/rules@0.2.0

## 0.1.0

### Minor Changes

- chore: initial public scaffold and version bump

### Patch Changes

- Updated dependencies []:
  - @cloudburn/rules@0.1.0
