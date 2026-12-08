# AWS Request Scheduling

Facts about AWS request admission, retries, and telemetry that the code does not show. Defaults and limits live in
[request policies](../../packages/sdk/src/providers/aws/request-policy.ts) and the
[request module](../../packages/sdk/src/providers/aws/request.ts). Usage, storage location, and overrides are in the
[SDK README](../../packages/sdk/README.md#request-scheduling-and-service-coverage).

## Quota identity

- The signing caller's account takes precedence over account hints from catalog resources, which can belong to member
  accounts in an organization.
- When that lookup fails, requests use isolated in-memory admission scoped `unresolved:<run-id>`. Pacing and retry
  limits hold within the run, but cross-scan coordination is unavailable.
- The STS identity request cannot join account-scoped coordination because the account is unknown until it returns.
  Its result, including a failure, is memoized for the active operation only.

## Admission

- Admission enforces a token bucket and a rolling window: 1 second for rates of at least 1 per second, otherwise one
  start per `1 / ratePerSecond` seconds.
- A prepared signature is held for at most 4 minutes, inside the usual 5-minute SigV4 signing window. After a longer
  wait the SDK prepares a fresh signature while the concurrency reservation stays. No request is sent, no retry
  allowance is spent, and the attempt count does not advance.
- Overlapping processes with different policies use the strictest value of each field. A quota with no active
  reservations, no penalty, and 60 idle seconds adopts a less restrictive policy.
- Reservations record the owning process, a generation, and the discovery deadline as expiry. A crash after a committed
  reservation can conservatively consume capacity until the owner is gone or the deadline passes.
- Coordination supports one OS user on one machine's local filesystem. Network filesystems are unsupported, and hosted
  workers need a distributed store keyed by the same quota identities. Stop every participating process before
  repairing or removing admission files.

## Retries

- CloudBurn owns retries. Each wrapper attempt is a single SDK attempt, so SDK retries cannot multiply. A call makes up
  to 6 attempts by default, and each retry spends a shared per-quota allowance.
- An exhausted allowance stops retries, but newly admitted initial requests still probe for recovery.
- The allowance returns through a refund, a successful attempt, or a healthy quota idling for 60 seconds.
  A retry reservation that never dispatched is refunded.
- Failures before dispatch, such as credential timeouts, keep their per-call retries but publish no shared feedback
  and do not count as recovery probes.
- Throttling and retryable transient failures halve the quota's refill rate, down to 1/32 of the configured rate, and
  start a shared cooldown of 500 ms that doubles to 8 seconds. A success admitted after the latest failure reduces the
  penalty by one step. Older in-flight successes are ignored.

## Cleanup

- Completion cleanup waits at most 100 ms. On timeout or storage failure the original AWS response or error is returned
  unchanged, telemetry reports `cleanupOutcome: "deferred"`, and the release retries in the background with
  unreferenced timers.

## Service coverage

- Resource Explorer catalog reads, setup mutations, status probes, and polls share the regional
  `resource-explorer-2:non-search` quota. Each status probe makes at most 2 attempts, so persistent throttling yields
  unavailable evidence instead of holding workers for the full retry budget.
- S3 lifecycle and intelligent-tiering reads have no documented combined request quota. Each S3 operation uses the
  local fallback policy on its own, shared across buckets. Large accounts may need `CLOUDBURN_AWS_QUOTA_OVERRIDES` or
  a longer discovery `timeoutMs`.
- Public pricing needs no AWS quota. Its 5-second timeout composes with operation cancellation. A timeout leaves
  pricing `null`, and cancellation aborts discovery.

## Telemetry

- Debug logging emits one `aws: attempt` JSON object per admission or physical attempt, without request bodies,
  headers, credentials, or raw error payloads.
- An attempt shared by several datasets is one event that lists all of them, so requests are not double counted.
