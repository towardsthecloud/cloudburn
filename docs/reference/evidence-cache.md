# Evidence Cache

Facts about discovery evidence reuse that the code does not show. Configuration and the cache API are in the
[SDK README](../../packages/sdk/README.md#reusable-evidence) and the
[CLI README](../../packages/cloudburn/README.md). Stores are defined in
[evidence-cache.ts](../../packages/sdk/src/evidence-cache.ts).

## Freshness

- A TTL bounds how long ago evidence was collected, not how old its source is. `observedAt` never affects reuse
  because recollection cannot return newer data; an AWS price-list publication date can trail collection by weeks.
- Period-based evidence puts its observation window in the cache key.
- Rolling-window datasets freeze the observation timestamp to a freshness bucket. Scans within one TTL share an
  interval and can omit up to one TTL of recent activity. With the cache off, each scan keeps its own timestamp.
- A complete entry means its evidence contract holds for the collected scope, not that every account resource is in
  the catalog. Resource Explorer indexing and replication lag, and a view can cover part of an account.
- A cache hit is not a coverage claim. Source delays and unknown resources stay visible through `evidence`
  completeness, coverage, and diagnostics.

## Refresh and ownership

- There is no stale-fallback mode. A refresh that starts and does not complete (denial, failure, cancellation, crash)
  leaves older evidence blocked for every reader until a complete refresh succeeds.
- Only a complete, successful owner publishes a replacement. Failed, partial, or cancelled collection invalidates
  without replacing.
- Lease tokens stop an old writer from overwriting a successor. The default lease is 30 seconds, renewed every third of
  its length.
- Each key has one shared load. Each waiter cancels independently, so one caller cancelling does not abort work that
  others wait on.

## Authorization scope

- If STS identity validation is unavailable, discovery continues with customer reuse disabled.
- A successful STS call proves identity, not that every service operation is still authorized. Later IAM, SCP,
  resource-policy, or network-condition changes need a new `authorizationContext`, `refresh`, or `off`.
- Public pricing has no customer authorization key. Its own TTL controls refetching of the moving `current` price
  list. Missing pricing stays incomplete and supplies no estimate, and a cached activity dataset may keep a missing
  price until its own freshness interval expires.

## CloudWatch metric intervals

- Metric intervals are cached per day: 5 minutes for the last 3 days, which can receive late or revised points, and
  7 days for older days. These are initial policies, not an AWS immutability guarantee.
  `ttlMs.datasets['metric-buckets']` overrides both, and zero recollects every requested interval.
- Daily intervals align to the requested aggregation phase, and the requested window is never rounded to obtain a hit.
  Changing the phase, such as an hourly Lambda window moving from 12:00 to 12:05, prevents historical reuse.
  Windows needing more than 512 intervals per series use the original collector.
- Interval entries share `maxEntries` and `maxBytes` with other evidence. For example, 100 Lambda functions with
  4 metric series and 8 daily and edge intervals need about 3,200 entries, so the default 1,000 can evict useful
  intervals in larger fleets.
- Reuse is reported through the `aws: attempt` diagnostic sink as `type: 'metric-cache'`. `requestsAvoided` is a
  lower bound, counted only when every interval was reused. The event never carries metric names, dimensions,
  credentials, or datapoint values.

## Hosted stores

- A hosted `EvidenceCacheStore` must keep the opaque entry, lease token and expiry, `invalidated` barrier, and access
  timestamp intact, and use a consistent clock across workers.
- Backend transactions, fencing, access controls, encryption, and retention belong to the consumer. This repository
  provisions no hosted cache service.
