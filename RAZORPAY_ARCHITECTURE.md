# Razorpay Payment Integration — Universal Architecture Guide

> Production-grade reference for integrating Razorpay into any consumer-facing
> mobile or web application that exchanges money for an inventory-constrained
> resource: e-commerce stock, hotel rooms, event seats, delivery slots,
> marketplace listings, ticket allocations, subscription seats, etc.
>
> This document is implementation-agnostic. Snippets are illustrative. The
> design assumes a Firebase/Firestore + Cloud Functions backend but the same
> shape works on any stack (Node + Postgres, Go + DynamoDB, Rails + Redis…).

---

## Table of contents

1. [Goals and non-goals](#1-goals-and-non-goals)
2. [Design philosophy — why this shape](#2-design-philosophy--why-this-shape)
3. [End-to-end flow architecture](#3-end-to-end-flow-architecture)
4. [Component responsibilities](#4-component-responsibilities)
5. [State machine](#5-state-machine)
6. [Database schema (generic)](#6-database-schema-generic)
7. [Security architecture](#7-security-architecture)
8. [Edge cases catalog](#8-edge-cases-catalog)
9. [Retry strategy](#9-retry-strategy)
10. [Manual review and refund scenarios](#10-manual-review-and-refund-scenarios)
11. [Deployment checklist](#11-deployment-checklist)
12. [Testing checklist](#12-testing-checklist)
13. [Sequence diagrams](#13-sequence-diagrams)
14. [Glossary](#14-glossary)

---

## 1. Goals and non-goals

### Goals

- **No money is captured without a server-side confirmation.** The mobile SDK's
  "success" callback is never trusted on its own.
- **No inventory is sold twice.** Concurrent payment attempts for the same
  scarce resource resolve to at most one winner — before any money moves.
- **No money is captured without inventory being assigned.** Payment and
  resource state stay consistent; one cannot exist without the other.
- **Status converges on a terminal value exactly once.** Duplicate webhooks,
  retries, simultaneous verify/webhook events, and reconciliation runs all
  produce the same outcome as a single invocation.
- **Tampering by the client is impossible.** The client never holds the
  authoritative price, never holds the signing key, never reads other users'
  payment records.
- **Failures are observable, not silent.** Every anomaly (late capture on
  failed order, missing inventory after capture, etc.) is flagged for human
  review with enough context to act.

### Non-goals

- **Refund automation.** Refunds are typically driven by business policy and
  handled out-of-band (Razorpay dashboard, ops tool). This guide stops at
  *flagging* refund-required cases — it does not initiate them automatically.
- **Marketplace splits / Razorpay Route.** Multi-party payouts add complexity
  beyond the scope of this doc.
- **Subscription billing / Razorpay Subscriptions.** Recurring billing has a
  different lifecycle.
- **Per-payment-method optimizations.** UPI Intent vs Collect vs Cards have
  subtly different timing, but the architecture absorbs the differences. (One
  exception worth flagging: NPCI deprecated UPI Collect — typed VPA / phone
  number — effective **28 Feb 2026**. Indian merchants on Razorpay must ensure
  their integration surfaces UPI Intent on both platforms; on iOS this is a
  one-line `Info.plist` configuration and is easy to miss. See §11.)

### Audience

Backend engineers and mobile engineers implementing or auditing a payment
flow. Familiarity with HTTP, HMAC, basic distributed systems concepts, and
the platform-native mobile development model is assumed.

---

## 2. Design philosophy — why this shape

### Mobile clients cannot be trusted with three things

1. **Secrets.** APKs and IPAs are decompilable. Any constant in the binary is
   public. The Razorpay `key_secret`, webhook signing secret, and quote
   signing secret must live server-side only.
2. **Price authority.** Client code can be patched. Even the unmodified client
   can have bugs. The price the user pays must be computed by code that the
   user cannot influence.
3. **Payment confirmation.** The SDK's `onPaymentSuccess` callback only proves
   the SDK process completed and returned. It does not prove money was
   captured. Only a server-to-server query to Razorpay's API can prove that.

These three constraints jointly force a backend-first architecture for every
payment-affecting decision.

### Why four convergent verification mechanisms

A single confirmation path will sometimes fail. The mobile network drops, the
app gets force-killed, the webhook delivery hits a transient failure. Each
failure mode is independent of the others, so the architecture provides four
independent paths that all converge on the same terminal state:

| Mechanism | Initiator | Typical latency | Covers |
|---|---|---|---|
| Client verify (callable) | Mobile app | ~1 second post-capture | Happy path |
| Webhook | Razorpay's servers | Seconds | Client never comes back |
| Scheduled reconciler | Cloud Scheduler | Up to 10–15 minutes | Webhook missed |
| SDK failure report (callable) | Mobile app | ~1 second post-failure | Fast inventory release |

All four call the **same idempotent transactional mutator**. The system is
guaranteed exactly-once terminal status regardless of how many of these fire.

### Why integer arithmetic for currency

`Double` for money is a bug factory. `1199.995 * 100` produces
`119999.49999999999` on one runtime and `119999.5` on another. Equality
comparison stops being a yes/no question. The fix is universal: hold and
reason about amounts as integer minor units (paise, cents, satoshis…) and
only convert to a display string at the UI boundary.

### Why book first, pay second (PENDING_PAYMENT hold)

If two users see the last available room/seat/item and both tap Pay Now:

- **Pay-first design.** Both pay successfully, then only one gets the
  resource. The other needs a refund — a hard customer-service problem.
- **Book-first hold.** Only one passes the availability check inside the
  transaction. The other is rejected with "sold out" *before* any money
  moves.

The hold also gives the user a stable resource ID to retry against if their
first payment attempt fails.

### Why "external API first, database second" inside the create-order step

When `createOrder` does both (a) call Razorpay to create an order and (b)
write the local DB state for the hold, the order matters:

- **Razorpay-first then DB.** If the function crashes between the two, only
  an unpaid Razorpay order exists. Razorpay auto-expires unpaid orders. No
  inventory hold leaks.
- **DB-first then Razorpay.** A crash leaves `PENDING_PAYMENT` rows holding
  inventory with no corresponding Razorpay order. The reconciler eventually
  cleans them up, but during the lag window inventory is unfairly blocked.

Always do the non-rollbackable external call first; commit the database
transaction last.

---

## 3. End-to-end flow architecture

### High-level sequence

```
[1] Client builds a cart / selects a resource
       │
[2] Client → quotePayment (callable)
       │   - server reads prices from DB, computes total in minor units
       │   - returns { amount, currency, quoteToken (HMAC, 10-min TTL) }
       │
[3] Client compares server amount against on-screen estimate
       │   - matches  → proceed
       │   - differs  → show "Price updated to ₹X" confirmation
       │
[4] Client → createPaymentOrder (callable, requires quoteToken)
       │   - verifyQuote(token): HMAC + uid + freshness + recompute price
       │   - call Razorpay orders.create() — FIRST
       │   - transaction: availability check → write PENDING_PAYMENT rows
       │                  → write payments/{orderId} doc
       │   - return { orderId, razorpayKeyId, prefill data }
       │
[5] Client opens Razorpay SDK with returned config
       │
[6] User completes payment in the SDK overlay
       │
[7] SDK → onPaymentSuccess(paymentId, signature)
       │   or onPaymentError(code, description)
       │
[8a] (success) Client → verifyPayment (callable)
       │   - HMAC-verify signature locally
       │   - call Razorpay payments.fetch() to confirm captured
       │   - if captured  → applyTerminalUpdate(PAID)  → cascade to holds
       │   - if pending  → return "pending" → client attaches DB listener
       │   - if failed   → applyTerminalUpdate(FAILED) → cascade to holds
       │
[8b] (failure) Client → reportSdkFailure (callable)
       │   - confirm with Razorpay that no capture exists
       │   - if no capture → applyTerminalUpdate(FAILED)
       │   - if captured   → leave PENDING, let the PAID path win
       │
[9] Razorpay → webhook (HTTPS, server-to-server, async)
       │   - HMAC-verify raw body
       │   - applyTerminalUpdate(PAID or FAILED based on event)
       │   - return 401/400/200/500 per the contract
       │
[10] Scheduled reconciler (every N minutes)
       │   - query PENDING payments older than N minutes
       │   - poll Razorpay for each, apply terminal update if resolved
       │   - force-fail orders past the hold-expiry threshold
       │
[11] Terminal state: PAID → fulfill (ship, confirm, issue ticket…)
                     FAILED → resource released, user retries with a new order
```

### Flow stages explained

#### Stage A — Quote (optional but recommended)

A **read-only** call that returns the server-authoritative price plus an
HMAC-signed token. Use it when:

- The client displays a computed price the user must confirm.
- Prices can change during the user's session.
- You want to detect tampering attempts at the cheapest possible point
  (no inventory held, no external API calls).

Skip it when the price is trivially fixed (e.g. a static product SKU) — but
the token-based defense still pays off in any inventory-aware flow.

#### Stage B — Order creation

The first step that **commits state** anywhere:

1. Verify the quote token (HMAC + binding to user + freshness + recompute).
2. Call the payment gateway's order-create endpoint **before** any local
   write. This produces a globally unique `orderId`.
3. In a single ACID transaction:
   - Re-check availability under the snapshot.
   - Reserve the resource (`PENDING_PAYMENT` rows).
   - Insert the payment record (`payments/{orderId}`, status `PENDING`).
4. Return `{ orderId, publicKey, prefill }` to the client.

If any step fails, compensating action is **not** required for the Razorpay
order — it will auto-expire. Only the local writes are subject to the
transaction's atomicity.

#### Stage C — SDK checkout

The client opens the gateway's SDK with `orderId`. The SDK is a UI component
that handles the user's interaction with their bank/card/UPI app. The
backend has no involvement until the SDK reports back.

Two anti-patterns to avoid:

- **Storing payment data in the client between callbacks.** If the app dies
  mid-checkout, the data is lost. The server-side payment doc is the source
  of truth; the client can always reconstruct from `orderId`.
- **Trusting the SDK callback alone.** Always follow up with the verification
  step (Stage D).

#### Stage D — Verification (Check 1)

When the SDK reports success, the client invokes a server callable that:

1. Verifies the gateway-provided signature against the server-only secret
   (constant-time HMAC).
2. Calls the gateway's `payments.fetch` API for the authoritative status.
3. Applies the terminal update — only if Razorpay confirms `captured`.

Status `pending` returned to the client means: don't show success yet. Open
a DB listener on the payment doc and wait for the webhook or reconciler.

#### Stage E — Webhook (Check 2)

A server-to-server async event. The gateway calls your endpoint when the
payment state changes. Mandatory because the client might never come back
(killed app, lost network, OS swap-out).

Implementation requirements:

- HMAC-verify the **raw body** before parsing.
- Constant-time signature comparison.
- Idempotent processing (call the same terminal mutator).
- HTTP semantics: 401 for bad signature, 400 for malformed/unknown, 200 for
  success or idempotent no-op, **500 for transient internal errors so the
  gateway retries**.

#### Stage F — Reconciliation (Check 3)

A scheduled job (every N minutes) that finds stuck payments. Two passes:

- **Pass 1 (active polling):** payments still `PENDING` after N minutes get
  polled against the gateway's API. Whatever the gateway reports, apply.
- **Pass 2 (force-fail):** payments still `PENDING` past the hold-expiry
  threshold (e.g. 15 minutes) are force-failed — releases inventory.

The reconciler is also the catch-all for any failure mode the other three
checks miss.

#### Stage G — Fulfilment

Once the payment doc's status flips to `PAID`, downstream business logic
runs: ship the order, send a confirmation, enable seat access, etc. This is
the natural place to hook a confirmation email writer or to publish a
domain event.

---

## 4. Component responsibilities

### Cloud Function: `quotePayment` (callable)

**Inputs:** user-selected resource references + intent metadata (dates,
quantities, attributes). **No total**.

**Outputs:** `{ amountMinorUnits, currency, quoteToken }`.

**Side effects:** none. Pure read + HMAC sign.

**Authorization:** authenticated caller required.

### Cloud Function: `createPaymentOrder` (callable)

**Inputs:** the same resource references + `quoteToken`.

**Outputs:** `{ orderId, publicKey, amountMinorUnits, currency, prefill }`.

**Side effects:** creates one gateway order; writes N `PENDING_PAYMENT`
resource rows; writes one `payments/{orderId}` doc with status `PENDING`.

**Authorization:** authenticated caller; quote token must bind to this
user's uid.

### Cloud Function: `verifyPayment` (callable, Check 1)

**Inputs:** `{ orderId, gatewayPaymentId, gatewaySignature }`.

**Outputs:** `{ status: "paid" | "pending" | "failed" }`.

**Side effects:** transactional update of payment doc + cascade to resource
rows, **only if** the gateway's API confirms captured.

**Authorization:** authenticated caller; caller must own
`payments/{orderId}` (defense in depth — also enforced by the rule layer).

### Cloud Function: `webhook` (HTTPS, Check 2)

**Inputs:** gateway-signed event payload.

**Outputs:** HTTP status code.

**Side effects:** same transactional update as `verifyPayment`.

**Authorization:** HMAC of raw body against webhook secret. No user auth —
the gateway is the principal.

### Cloud Function: `reconcilePayments` (scheduled, Check 3)

**Inputs:** none (scheduled trigger).

**Outputs:** logs, metrics.

**Side effects:** terminal updates for stuck payments.

**Authorization:** runs as the function's service identity.

### Cloud Function: `reportSdkFailure` (callable, fast-release)

**Inputs:** `{ orderId, code, description }`.

**Outputs:** `{ status: "paid" | "pending" | "failed" }`.

**Side effects:** terminal update **only if** gateway confirms no capture.

**Authorization:** authenticated caller; caller must own the order.

### Shared backend module

Holds the secret bindings, the gateway client factory, the price-computation
helper (a pure function called by `quotePayment` and `createPaymentOrder`),
the quote-token signer/verifier, the gateway signature verifiers, and the
**single transactional mutator** used by all status-changing functions.

### Mobile client

- A `PaymentRepository` abstraction that wraps the four callables and exposes
  a live snapshot of the payment doc as a stream.
- A use-case layer that maps domain inputs to repository calls.
- A ViewModel state machine that mirrors the payment lifecycle.
- A platform-specific SDK integration that consumes a `PaymentSdkConfig`
  produced by `createPaymentOrder`.

> **SDK delegate lifecycle (critical).** The gateway SDK's success / failure
> callback delegate **must outlive the screen / ViewModel that initiated the
> payment**. The SDK overlay is owned by the platform's window/activity, not
> by your view tree — if the user navigates away while the overlay is still
> on screen, a screen-scoped delegate is deallocated. On iOS this can
> manifest as `EXC_BAD_ACCESS` when the SDK calls back into freed memory; on
> Android it silently swallows the callback.
>
> **Pattern.** Implement the SDK delegate on a long-lived singleton (or the
> Application's lifecycle owner). The singleton forwards events to whichever
> ViewModel is currently subscribed. The ViewModel reacts via a hot stream
> (Combine `PassthroughSubject`, Kotlin `SharedFlow`, RxJava subject…) and
> the subscription is the only thing tied to the screen.

---

## 5. State machine

### Payment-level states

```
                ┌──────────┐
                │ INITIAL  │
                └────┬─────┘
                     │ quotePayment
                     ▼
                ┌──────────┐
                │ QUOTED   │ ← (client-side only; not persisted server-side)
                └────┬─────┘
                     │ createPaymentOrder
                     ▼
              ┌────────────┐
              │  PENDING   │←──────────────┐
              └─────┬──────┘               │
                    │                       │  (transient)
        ┌───────────┼───────────┐          │
        │           │           │          │
   verifyPayment   webhook   reconciler ───┘
    succeeds      arrives    polls
        │           │           │
        └───────────┼───────────┘
                    ▼
              ┌──────────┐
              │   PAID   │  ← terminal (money in, resources confirmed)
              └──────────┘

              ┌──────────┐
              │  PENDING │
              └─────┬────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
   reportSdkFailure webhook reconciler
   confirms no     payment.failed  force-fail at expiry
   capture                       
        │           │           │
        └───────────┼───────────┘
                    ▼
              ┌──────────┐
              │  FAILED  │  ← terminal (released; resources cancelled)
              └─────┬────┘
                    │  late capture (rare race)
                    ▼
        ┌──────────────────────┐
        │ NEEDS_MANUAL_REVIEW  │  ← terminal (support intervenes — refund)
        └──────────────────────┘
```

### Allowed transitions

| From | To | Trigger | Notes |
|---|---|---|---|
| (none) | `PENDING` | `createPaymentOrder` commits | Initial state on doc creation |
| `PENDING` | `PAID` | `verifyPayment`, webhook, reconciler | Idempotent — first writer wins |
| `PENDING` | `FAILED` | `reportSdkFailure`, webhook, reconciler | Idempotent |
| `PAID` | `PAID` | Any duplicate event | No-op, observability timestamp bump |
| `FAILED` | `FAILED` | Duplicate failure event | No-op, observability timestamp bump |
| `FAILED` | `NEEDS_MANUAL_REVIEW` | Late capture event arrives | Resource recovery not automatic — see §10 |
| `PAID` | `NEEDS_MANUAL_REVIEW` | Inventory invariant violated | E.g. resource was deleted out-of-band |

### Disallowed transitions (must be rejected by the mutator)

- `PAID` → `FAILED` — captured money cannot be retroactively undone
  client-side
- `PAID` → `PENDING` — terminal states are sticky
- `FAILED` → `PAID` (silently) — must route through manual review

### Resource-level states (generic)

Where "resource" is whatever the user is reserving — booking, item slot,
ticket, etc.

```
   PENDING_PAYMENT  ──→ CONFIRMED      (payment captured)
                   ──→ CANCELLED      (payment failed or expired)
                   ──→ NEEDS_REVIEW   (anomaly)
```

Resource transitions are driven only by the payment mutator. No other code
path may move a resource into or out of `PENDING_PAYMENT`.

### State machine on the client

The mobile UI tracks a richer set of intermediate states that don't need to
exist server-side:

```
Idle
  → Quoting
    → ConfirmingPrice (if server amount ≠ estimate)
      → CreatingOrder
        → OpeningSdk
          → AwaitingConfirmation
            (5-min countdown — see "Confirmation deadline UX" below)
            → Paid          (terminal)
            → Failed        (retryable — unlimited; back to Quoting via retry)
            → TakingLonger  (timer expired; back-nav unlocks; listener stays)
```

**Optional:** a `NeedsSupport` state can be retained as a manual-escalation
path (e.g. accessibility shortcut, deep-link from a support email) but it is
**not** reached automatically from the retry counter — see §9.

#### Confirmation deadline UX

While the payment is in `AwaitingConfirmation`, the client should:

- Display a **full-screen overlay** (not just a spinner near the button) so
  the user can't accidentally interact with the form below.
- Run a **bounded countdown timer** (5 minutes is a sensible default — well
  past the slowest UPI/netbanking settlement, well below the gateway's order
  expiry). The countdown is a UI deadline, not a logical one.
- **Block back navigation** while the timer is running.
- At 0:00, transition to a `TakingLonger` state that **relaxes back-nav** and
  surfaces a "Go to my orders" action. The Firestore listener stays attached
  so a late webhook still updates the state in the background.

This pattern shifts the perceived UX latency away from "indeterminate spinner"
to a clear, bounded waiting period with a graceful exit.

---

## 6. Database schema (generic)

### `payments/{orderId}`

The authoritative record of a payment attempt. Document ID is the gateway's
order ID.

| Field | Type | Notes |
|---|---|---|
| `orderId` | string | Primary key — also the gateway's order ID |
| `userId` | string | Auth subject. Used by access rules. |
| `tenantId` | string? | If multi-tenant (e.g. multi-hotel platform), denormalized for filtering |
| `resourceRefs` | string[] | IDs of resources held by this payment (booking IDs, line-item IDs, ticket IDs…) |
| `resourceType` | string | Discriminator for fulfillment routing |
| `groupRef` | string? | Cross-references resources reserved together (multi-room booking, multi-item cart…) |
| `amount` | integer | **Minor units only** (paise/cents). Never floating-point. |
| `currency` | string | ISO 4217 code |
| `status` | enum | `PENDING` \| `PAID` \| `FAILED` \| `NEEDS_MANUAL_REVIEW` |
| `gatewayPaymentId` | string? | Populated when captured |
| `gatewaySignature` | string? | Audit only — already verified by the mutator |
| `failureReason` | string? | Set when `FAILED`. Free-form. |
| `needsManualReview` | boolean | Set true alongside `NEEDS_MANUAL_REVIEW` state |
| `manualReviewReason` | string? | Discriminator: `"captured_on_failed_order"`, `"invariant_violation"`, etc. |
| `capturedPaymentId` | string? | For the manual-review case — late capture's payment ID for refund reference |
| `capturedSignature` | string? | Audit |
| `lastPollAt` | timestamp? | Last `verifyPayment` or reconciler poll |
| `lastWebhookAt` | timestamp? | Last webhook touch |
| `createdAt` | timestamp | Read-only |
| `updatedAt` | timestamp | Bumped on every mutation |

### `{resource}/{resourceId}` (generic resource doc)

Whatever your application reserves: bookings, orders, tickets, slots,
subscriptions. The payment-relevant fields are:

| Field | Type | Notes |
|---|---|---|
| `status` | enum | Domain-specific. Must include `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`. |
| `paymentOrderId` | string | Back-reference to the payment doc |
| `amountMinorUnits` | integer | Canonical per-resource amount in paise/cents |
| `paidAmountMinorUnits` | integer | Set to `amountMinorUnits` on PAID cascade |
| `reservedAt` | timestamp | When `PENDING_PAYMENT` was set |
| `userId` | string | The reserving user; used for ownership checks |

### Indexes

| Collection | Composite | Used by |
|---|---|---|
| `payments` | `(status, createdAt)` | Reconciler |
| `payments` | `(userId, createdAt desc)` | User payment history listing |
| `{resource}` | `(domain-key, status, time-range...)` | Availability checks under PENDING + CONFIRMED |

### Accounting invariant

For any `payments/{orderId}` with status `PAID`:

```
sum(resource.amountMinorUnits for resource in resourceRefs) == payments.amount
```

The mutator asserts this inside the transaction. Violation aborts the
transaction and flags `NEEDS_MANUAL_REVIEW`.

---

## 7. Security architecture

### Trust boundaries

```
┌──────────────────────────────────────────────────────────────────────┐
│ UNTRUSTED                                                            │
│                                                                       │
│   Mobile client (decompilable, patchable, network-MITM-able)         │
│   - holds: publicKey (after createOrder)                             │
│   - does NOT hold: keySecret, webhookSecret, quoteSecret             │
│   - is treated as: a hostile actor for every payment-affecting input │
│                                                                       │
├────────────────────── ↑ HTTPS, auth token ────────────────────────────┤
│                                                                       │
│ TRUSTED                                                              │
│                                                                       │
│   Cloud Functions runtime                                            │
│   - holds: keySecret, webhookSecret, quoteSecret (Secret Manager)    │
│   - reads/writes: payments/, resources/ collections                  │
│                                                                       │
│   Database (Firestore, etc.)                                         │
│   - rules: no client writes to payments/ or resources/               │
│   - rules: client reads scoped by userId                             │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              │ Server-to-server (HMAC-signed)
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│ EXTERNAL                                                             │
│                                                                       │
│   Razorpay (orders, payments APIs, webhook source)                   │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

### Secret handling

| Secret | Visibility | Storage | Rotation |
|---|---|---|---|
| `RAZORPAY_KEY_ID` (publishable) | Server + client (via response) | `.env` or runtime config | Same time as key_secret |
| `RAZORPAY_KEY_SECRET` | Server only | Cloud Secret Manager / Vault / KMS-encrypted env var | Rotate via gateway dashboard; update secret store |
| `RAZORPAY_WEBHOOK_SECRET` | Server only | Same | Rotate by editing the webhook config in the dashboard |
| `QUOTE_SIGNING_SECRET` | Server only | Same | Rotate any time; in-flight quote tokens invalidated (acceptable, TTL is short) |

**Hard rules:**

- Never commit secrets to git, even in `.env.example`.
- Never log secrets, even truncated.
- Never include secrets in error messages returned to the client.
- Use the platform's native secret-injection mechanism (Firebase
  `defineSecret`, AWS Secrets Manager, etc.) — not loose env files in
  production.

### Authentication requirements

| Endpoint | Auth requirement |
|---|---|
| `quotePayment` | Authenticated user; uid bound into the issued token |
| `createPaymentOrder` | Authenticated user; quote token must bind to this uid |
| `verifyPayment` | Authenticated user; must own `payments/{orderId}` |
| `reportSdkFailure` | Authenticated user; must own `payments/{orderId}` |
| `webhook` | No user auth; HMAC of raw body against webhook secret |
| `reconcilePayments` | Service identity only; never user-facing |

### Signature verification

Three independent signatures, all HMAC-SHA256 with constant-time compare:

1. **Quote token** = `base64url(payload) + "." + base64url(HMAC(payload,
   QUOTE_SIGNING_SECRET))`. Payload binds to uid + inputs + amount + nonce +
   issuedAt.
2. **Payment signature** = HMAC(`orderId|paymentId`, `KEY_SECRET`). Verified
   inside `verifyPayment`.
3. **Webhook signature** = HMAC(raw body bytes, `WEBHOOK_SECRET`). Verified
   inside the webhook handler — against the unparsed body to avoid
   JSON-canonicalization drift.

### Request tampering prevention

| Vector | Defense |
|---|---|
| Client sends fake total | Client never sends a total — server computes |
| Client tampers with item count | Server reads each item's price from DB, recomputes |
| Client tampers with quote token | HMAC invalidates any modification |
| Client replays an expired quote | TTL check (10 min) inside `verifyQuote` |
| Client swaps another user's quote token | Token binds to uid; verified against caller's uid |
| Client uses another user's orderId | `payments/{orderId}.userId` checked against caller's uid |
| Client floods `createOrder` | Rate limit per uid (platform-level) + idempotency via groupRef |

### Replay attack prevention

- Quote tokens include a nonce + `issuedAt`. The HMAC binds them.
- Quote tokens have a hard TTL (10 minutes default).
- Server independently recomputes the price on `createPaymentOrder` and
  rejects if it doesn't match the token's `amount` (covers price changes
  during the TTL window).
- Webhook payloads include `event.id` (gateway-provided). Storing the last
  N event IDs and rejecting duplicates is optional belt-and-suspenders — the
  idempotent mutator already handles it correctly.

### Idempotency

- Every state-changing function calls the **same** transactional mutator.
- The mutator reads the current status before writing. If terminal, it
  no-ops with a timestamp bump (for observability).
- The same `orderId` cannot be created twice — gateway returns the same
  order on duplicate idempotency-key requests, and the second
  `createPaymentOrder` call would find the existing `payments/{orderId}` doc
  on transaction read.

### Database access rules (Firestore-style)

```
match /payments/{orderId} {
  // Owner can fetch by known orderId, cannot list, cannot write.
  allow get:   if request.auth != null
               && resource.data.userId == request.auth.uid;
  allow list:  if false;
  allow write: if false;   // Cloud Functions (Admin SDK) only
}

match /{resourceCollection}/{resourceId} {
  // Domain-specific reads; writes only via Cloud Functions.
  allow read:  if request.auth != null;
  allow write: if false;
}
```

### Threat model summary

| Threat | Mitigation |
|---|---|
| Stolen mobile binary | Only `publicKey` is exposed; cannot capture money alone |
| MITM on `createOrder` call | TLS + HMAC quote token + server-side price recompute |
| Forged webhook | HMAC verify against raw body with constant-time compare |
| Forged SDK success callback | HMAC verify + server-side `payments.fetch` check |
| Replay of stolen quote token | uid binding + 10-min TTL + server recompute |
| Cross-user orderId access | Per-doc owner check + rules layer denies `list` |
| DB write race | Single transactional mutator + idempotency on terminal states |
| Gateway response tampering | Server-to-server TLS + gateway response signing |

---

## 8. Edge cases catalog

### User-initiated edge cases

| # | Scenario | Behavior | Mitigation |
|---|---|---|---|
| U1 | User closes the checkout overlay without paying | SDK fires `onPaymentError(code=cancelled)` | `reportSdkFailure` confirms with gateway, marks FAILED, releases hold within seconds |
| U2 | User force-closes the app mid-payment | No SDK callback ever fires | Webhook (seconds) or reconciler (up to expiry) eventually resolves |
| U3 | User taps Pay Now twice in quick succession | Both invocations start the quote flow | Client UI disables the button during `Quoting`/`CreatingOrder`. Server tolerates duplicate `quotePayment` calls (read-only). Duplicate `createPaymentOrder` would attempt to write a second payment doc — guard with a per-uid+resource lock OR accept a brief race that the second invocation's transaction will lose |
| U4 | User taps Try Again after a FAILED payment | Without care: payment to the same orderId would silently fail to update server state (FAILED→PAID is rejected by default) | Retry **always generates a new order** — fresh quote, fresh hold, fresh `orderId`. Old FAILED order stays harmlessly. **Also disable the gateway SDK's internal retry** so the user physically cannot pay against the failed orderId (see §9). |
| U5 | User leaves the app open in the background for hours | App returns; SDK might be stale | Server-side `payments` doc is authoritative. Client should re-fetch the current status on resume rather than trusting in-memory state |
| U6 | User has no email on the auth profile | Gateway can't email a receipt | Collect email at checkout (optional field); save back to auth profile so the prompt only appears once |
| U7 | User selects UPI Intent (e.g. GPay) in **test mode** | Real UPI apps don't process test-mode requests; SDK hangs awaiting a callback that never comes | Documented limitation. In test mode use `success@razorpay` / `failure@razorpay` UPI handles instead |
| U7a | iOS user opens UPI section but sees no app tiles, only the typed-VPA field | `LSApplicationQueriesSchemes` is missing from `Info.plist` → `UIApplication.canOpenURL` returns `false` for every UPI app → Razorpay SDK silently falls back to UPI Collect. Easy to miss because there is no error or log; the SDK simply renders the wrong UI | Declare `tez`, `gpay`, `phonepe`, `paytmmp`, `bhim`, `amazonpay`, `credpay` (and any other UPI apps you want to surface) under `LSApplicationQueriesSchemes` in iOS `Info.plist`. See §11 Client apps checklist. Android has no equivalent because the OS resolves UPI intents natively without per-app declarations |
| U8 | User selects UPI Intent in live mode and cancels in the UPI app | UPI app returns without success | SDK fires `onPaymentError`. Same path as U1 |
| U9 | User's payment slow-captures (UPI Collect, netbanking) | SDK reports success but `payments.fetch` returns `authorized`/`created`, not `captured` | `verifyPayment` returns `"pending"`. Client attaches a DB listener and waits for the webhook or reconciler |
| U10 | Two users race for the last unit of inventory | Both pass the client-side estimate; only one can succeed | Availability is rechecked **inside** the transaction in `createPaymentOrder`. The losing transaction aborts with `RESOURCE_EXHAUSTED` before any money moves |

### Gateway-initiated edge cases

| # | Scenario | Behavior | Mitigation |
|---|---|---|---|
| G1 | Webhook arrives normally | Idempotent terminal update | Standard happy path |
| G2 | Webhook arrives twice (gateway-side retry) | Second arrival sees terminal status | Mutator no-ops; bumps `lastWebhookAt` for observability |
| G3 | Webhook arrives **after** the reconciler has already processed | Same as G2 — terminal already | No-op |
| G4 | Webhook payload references an unknown `orderId` | Could indicate cross-environment misconfiguration | Return **400** (not 500) so the gateway stops retrying; log loudly |
| G5 | Webhook signature missing or invalid | Possible attack | Return **401**; do not log raw body |
| G6 | Webhook arrives for `payment.refunded` | Out of this doc's scope; could update a separate `refunds/` log | Optional refund tracker; see §10 |
| G7 | Late capture for a `FAILED` order | Resource may already be re-sold | Flag `NEEDS_MANUAL_REVIEW`; do not auto-recover |
| G8 | Gateway returns an error during `orders.create` | No DB state mutated yet | Return error to client; user retries |
| G9 | Gateway API rate-limit during reconciler | Job slows down | Backoff + retry next scheduled run; emit metric for ops |
| G10 | Gateway clock skew | Timestamps slightly off | Don't rely on gateway timestamps for ordering; rely on local `createdAt` + status reads |

### Backend-initiated edge cases

| # | Scenario | Behavior | Mitigation |
|---|---|---|---|
| B1 | Function crashes between `orders.create` and the DB transaction | Razorpay order exists, no DB writes | Order auto-expires (~15 min) at gateway. Harmless. |
| B2 | Function crashes inside the DB transaction | Transaction guarantees atomicity | DB ends up in the pre-transaction state. Caller sees a failed RPC. |
| B3 | Function crashes after the DB transaction commits but before returning to the client | Client sees a timeout; server state is committed | Client should be ready to look up the order by its locally-pending `groupRef` (or re-quote) on retry. Optionally implement an idempotency key per resource set |
| B4 | DB write fails inside the webhook handler | Webhook would 500 by default | **Return 500 explicitly** so the gateway retries with backoff. Do NOT 200 — that would silently strand the payment |
| B5 | Reconciler exceeds the function timeout (9 min default) | Partial batch processed | Resume next run. Track per-doc cursor if batches are very large |
| B6 | Reconciler restarts mid-batch (instance evicted) | Some docs already processed (idempotently) | Mutator's idempotency means resumed runs are safe |
| B7 | Accounting invariant violated during PAID cascade | `sum(resources.amountMinorUnits) != payment.amount` | Mutator throws, transaction aborts. Logs and (optionally) flips payment to `NEEDS_MANUAL_REVIEW` |
| B8 | A resource referenced by `resourceRefs` was deleted out-of-band | Mutator can't read it | Throw to abort the transaction; flag `NEEDS_MANUAL_REVIEW`. Investigate why resources are being deleted by non-payment paths |
| B9 | Two simultaneous reconciler runs (two Cloud Scheduler ticks coincide) | Same docs touched twice | Mutator idempotency makes this safe |
| B10 | Secret rotation in-flight (old quote tokens still in circulation) | Old tokens become invalid mid-flight | Acceptable — TTL is 10 min, user re-quotes |

### Network-initiated edge cases

| # | Scenario | Behavior | Mitigation |
|---|---|---|---|
| N1 | Network drops during `quotePayment` | Client times out | Read-only call; safe to retry indefinitely |
| N2 | Network drops during `createPaymentOrder` after the gateway order was created but the response didn't reach the client | Razorpay order + DB state both exist; client doesn't know about them | Two options: (a) idempotency key — server returns the same response on retry; (b) accept the brief orphan and rely on reconciler force-fail. The simpler option in most apps is (b) — abandoned orders self-clean within the expiry window |
| N3 | Network drops during SDK overlay | Gateway may still complete the payment via its bank flow | Webhook delivers when the payment resolves; reconciler is the floor |
| N4 | Network drops during `verifyPayment` | Client doesn't know the result | Client falls back to listening on the DB doc; webhook/reconciler write to it |
| N5 | Network drops during webhook delivery to your endpoint | Gateway retries with backoff | Idempotency handles re-delivery |
| N6 | High latency to gateway API during reconciler | Reconciler job slow | Per-item timeout + emit metric; do not block the whole job on one stuck call |
| N7 | DNS or TLS failure to gateway | Reconciler can't poll | Skip this run, retry next; payment stays PENDING; user-side webhook may still arrive |

### Race conditions

| # | Scenario | Resolution |
|---|---|---|
| R1 | `verifyPayment` and webhook arrive simultaneously | Both call the mutator. The first transaction commits; the second reads terminal status and exits as no-op |
| R2 | Reconciler polls just as the webhook arrives | Same as R1 |
| R3 | Two SDK retries somehow target the same orderId | Mutator is idempotent. Second arrival is no-op |
| R4 | `reportSdkFailure` and a successful capture race | `reportSdkFailure` queries the gateway first. If capture exists, it does NOT mark FAILED — leaves PENDING for the PAID path to win |
| R5 | New `createPaymentOrder` runs while the previous one's reconciler force-fail is in flight | Different `orderId`s — no conflict. The first order's failure cleanup cascades only to that order's resources |
| R6 | User taps Pay Now while a previous payment is still `awaitingConfirmation` | Client state machine prevents this (button disabled). If somehow bypassed, the second `createPaymentOrder` creates a fresh, independent order — both can in theory succeed and both resources are reserved. Avoid by enforcing client-side state |

### Client tampering edge cases

| # | Scenario | Defense |
|---|---|---|
| T1 | Patched client sends `amount: 1` | No effect — client doesn't supply an amount |
| T2 | Patched client sends a different `resourceId` | Server reads that resource's price; user pays the actual amount for that resource. (If you allow listing other users' resources, you have a different bug.) |
| T3 | Patched client skips the quote step and calls `createPaymentOrder` directly | Rejected — `quoteToken` is required |
| T4 | Patched client fabricates a quoteToken | HMAC fails — rejected |
| T5 | Patched client replays an old (within-TTL) token after the price changed | `createPaymentOrder` recomputes; mismatch with token's `amount` → reject with `quote_stale` |
| T6 | Patched client uses another user's orderId in `verifyPayment` | Owner check fails — rejected |
| T7 | Patched client calls `reportSdkFailure` on a paid order | Gateway query confirms captured; function returns `"pending"` without flipping FAILED |

---

## 9. Retry strategy

### Decision tree

```
User taps "Try Again" after a failed payment
                │
                ▼
   What state is the order in?
                │
   ┌────────────┼─────────────┬─────────────────────┐
   │            │             │                     │
   ▼            ▼             ▼                     ▼
 PENDING     FAILED          PAID            NEEDS_MANUAL_REVIEW
   │            │             │                     │
 reuse        new order    show success     escalate to support
 orderId     (re-quote)    (already paid)
                │
                ▼
   Why was it FAILED?
   - User declined / cancelled  → new order
   - Gateway-reported failure   → new order
   - Reconciler force-fail      → new order
   - reportSdkFailure cascaded  → new order

   Always new order when state is FAILED.
```

### Why "new order" is the default for FAILED retries

- The previously-failed order may not be paid-against anyway; the gateway's
  order lifecycle treats failures as final on its end.
- The transactional mutator rejects `FAILED → PAID` to keep the cancelled
  resource cascade consistent.
- Reserving fresh resources gives the user the same availability check as
  any other booking — if the inventory was re-sold in the meantime, they're
  correctly told "sold out" *before* paying.

### When to reuse an `orderId`

Only while the order is still `PENDING` **and** the SDK has not yet fired a
terminal callback. In practice this means:

- The SDK overlay was dismissed without a callback (e.g. user backgrounded
  the app while it was open). Reopening the SDK with the same options is
  fine.
- The verifyPayment call returned `"pending"` and the user wants to wait.
  Don't reopen the SDK — wait for the DB listener.

### Retry caps

**Recommendation: no session-level cap.** Each retry creates a fresh order
with a fresh availability check, fresh quote, and a fresh `orderId`. The
gateway-side order auto-expires unpaid orders so abandoned attempts don't
linger. There's no correctness reason to cap retries — and capping creates
the worst UX failure mode (user is one tap away from succeeding but the
app refuses).

| Scope | Counter | Limit | Action |
|---|---|---|---|
| Per session (ViewModel state) | `sessionRetryCount` | — (unlimited) | Increment for analytics; never gate the UI |
| Per server-side order | (no counter) | — | Each failure creates a new order; old orders auto-expire at the gateway |

If your business policy genuinely requires a hard cap (e.g. fraud screening,
suspicious activity), enforce it **server-side** via rate limiting on
`createPaymentOrder` or `quotePayment`. Don't gate purely on a client-side
counter — a determined attacker controls that counter.

### Disabling the gateway SDK's internal retry

Most payment-gateway SDKs (Razorpay's checkout in particular) ship with their
own retry UI: when a payment fails inside the overlay, instead of closing,
the SDK offers "Try a different method" or "Retry" buttons. **Turn this
off.** Reasoning:

- The gateway's internal retry keeps the **same `orderId`** alive. If a
  subsequent attempt succeeds, money is captured against that orderId.
- If your client's failure-handling code already marked the payment FAILED
  on the first sub-attempt (via `reportSdkFailure`), the second sub-attempt
  succeeds against an orderId your server thinks is dead → **late capture
  on FAILED order → manual review required**.
- Disabling the SDK's internal retry forces each user retry to start from
  scratch on your side: fresh quote, fresh `createPaymentOrder`, fresh
  `orderId`. The "late capture" race becomes structurally impossible.

For Razorpay specifically, pass to the SDK options:

```json
{ "retry": { "enabled": false, "max_count": 1 } }
```

For other gateways, check their SDK docs for the equivalent flag. If no
flag exists, document the constraint and educate the user via your own
retry UX (the next section).

### Backoff

Razorpay's webhook retry uses exponential backoff with jitter; no client
action is needed. For reconciler polling failures (gateway timeout, rate
limit), use per-call timeouts plus a backoff sleep between item polls within
a single scheduled run.

---

## 10. Manual review and refund scenarios

### When does a payment land in `NEEDS_MANUAL_REVIEW`?

1. **Late capture on a FAILED order.** Money was taken after we'd already
   cancelled the resources. The resources may have been re-sold.
2. **Accounting invariant violated.** Sum of resource amounts doesn't match
   the payment amount. Indicates a data integrity bug — never auto-recover.
3. **Resource missing during cascade.** A resource was deleted by a non-payment
   code path. Investigate the deletion source.
4. **Multiple captures for the same order** (rare gateway anomaly).

### Refund decision tree

```
                Payment in NEEDS_MANUAL_REVIEW
                          │
                          ▼
              Can the resource still be fulfilled?
                          │
                ┌─────────┴─────────┐
                Yes                 No
                │                   │
                ▼                   ▼
        Manually re-confirm       Issue refund
        resources via support     (full or partial)
        tool.                     via gateway dashboard
        Mark payment as           or API.
        PAID after invariant      Mark payment as
        re-asserted.              REFUNDED (terminal).
```

### Support tool requirements

A minimal ops console for this should expose:

- List of `payments` where `needsManualReview == true`, sorted by `updatedAt`
- For each: `orderId`, `userId`, `amount`, `manualReviewReason`,
  `capturedPaymentId`, the linked resource IDs and their current statuses
- Actions: "Mark refunded", "Mark recovered (re-confirm resources)",
  "Annotate"
- Audit log of every action with operator identity

### Refund flow (out of scope but documented for completeness)

The gateway's refund API requires the `paymentId` (not the `orderId`). Store
`capturedPaymentId` on the manual-review payment doc so support can issue
the refund without spelunking through gateway logs.

A future `paymentRefund` Cloud Function could:

- Accept `{ orderId, amount, reason }` from an authorized operator
- Verify operator role
- Call gateway's `payments/:id/refund` endpoint
- Write a `refunds/{refundId}` doc
- Flip the payment to `REFUNDED` (a new terminal state) or set `refunds[]`
  array on the payment doc

This adds a fifth terminal state to the machine; out of scope here.

---

## 11. Deployment checklist

### Pre-deploy

- [ ] Gateway test account exists; live account verified (KYC, bank, etc.)
- [ ] Test-mode API keys retrieved (`rzp_test_*`); never committed to git
- [ ] Live-mode API keys held by the deploy operator only
- [ ] Webhook secret generated (random high-entropy string) — used for both
      the gateway dashboard and the secret store
- [ ] Quote-signing secret generated (`openssl rand -hex 32` or equivalent)
- [ ] Deploy environment runs a mature LTS Node release (avoid bleeding
      edge for payment infra)
- [ ] CI configured to run the function-level test suite

### Secret installation

- [ ] `RAZORPAY_KEY_SECRET` set in secret manager
- [ ] `RAZORPAY_WEBHOOK_SECRET` set in secret manager
- [ ] `QUOTE_SIGNING_SECRET` set in secret manager
- [ ] `RAZORPAY_KEY_ID` set in `.env` or non-sensitive runtime config
- [ ] No secret values appear in commit history (rotate if they do)

### Database

- [ ] All required composite indexes deployed and `READY`
  - [ ] `payments(status, createdAt)` for the reconciler
  - [ ] Resource availability index (domain-specific)
- [ ] Security rules deployed
  - [ ] `payments/{orderId}` rule: owner-only `get`, no `list`, no `write`
  - [ ] Resource collection rules: appropriate read scoping, no client writes

### Cloud Functions

- [ ] Functions deployed: `quotePayment`, `createPaymentOrder`,
      `verifyPayment`, `reportSdkFailure`, `webhook`, `reconcilePayments`
- [ ] Each function declares only the secrets it actually uses
- [ ] Scheduler job created for `reconcilePayments` (every 10 minutes,
      timeout 9 minutes)
- [ ] Region selected to minimize latency to gateway and target user base
- [ ] Function memory tuned (default is fine for most; raise for batch
      reconciler if needed)

### Gateway dashboard

- [ ] Webhook URL registered (printed by the first functions deploy)
- [ ] Webhook events subscribed: `payment.captured`, `payment.failed`,
      `order.paid`
- [ ] Webhook secret matches the one stored server-side
- [ ] Test webhook delivery returns 200

### Client apps

- [ ] Mobile dependencies installed (Razorpay SDK on Android + iOS)
- [ ] Application class preloads the SDK
- [ ] Host Activity (Android) implements the payment-result listener
- [ ] **iOS: `Info.plist` declares `LSApplicationQueriesSchemes` with UPI app URL schemes**
      — at minimum `tez`, `gpay`, `phonepe`, `paytmmp`; ideally add `bhim`,
      `amazonpay`, `credpay`. Without this, the iOS Razorpay SDK cannot detect
      installed UPI apps (`UIApplication.canOpenURL` returns `false` for all of
      them) and silently falls back to the typed-VPA UPI Collect form, which
      NPCI deprecated on 28 Feb 2026. Android requires no equivalent — the OS
      resolves UPI intents natively.
- [ ] Build configurations verified for both debug and release
- [ ] Code signing / release pipelines updated as needed

### Monitoring

- [ ] Alert on `payments.needsManualReview == true` count > 0
- [ ] Alert on reconciler error rate > N per hour
- [ ] Alert on webhook 5xx rate > N per hour
- [ ] Dashboard: payments by status over time
- [ ] Dashboard: time-to-PAID histogram (verifyPayment vs webhook vs reconciler)
- [ ] Log retention configured per compliance requirements

### Go-live

- [ ] Run the full testing checklist (§12) in test mode
- [ ] Rotate secrets to live values
- [ ] Update `RAZORPAY_KEY_ID` to live key
- [ ] Register a separate live webhook with its own secret
- [ ] Verify a small live transaction end-to-end (refundable)
- [ ] Issue the refund to confirm refund flow works

---

## 12. Testing checklist

### Functional tests (test mode)

- [ ] **Happy path** — test card 4111 1111 1111 1111 → `payments.status = PAID`,
      resources confirmed, money visible in test dashboard
- [ ] **Failed payment** — test card 5104 0600 0000 0008 → `payments.status =
      FAILED` within seconds (via `reportSdkFailure`)
- [ ] **Retry after failure** — fail then retry with a valid card → new
      `orderId`, fresh resources, eventual PAID. Old order remains FAILED.
- [ ] **Two retries → support** — fail twice → "Contact Support" surface
      appears
- [ ] **Test UPI success** — `success@razorpay` → PAID
- [ ] **Test UPI failure** — `failure@razorpay` → FAILED
- [ ] **Mixed-amount group** — reserve two resources at different prices →
      after PAID, each resource holds its own `paidAmountMinorUnits`,
      summing to `payments.amount`

### Race and timing tests

- [ ] **Webhook + verifyPayment race** — replay webhook via curl moments
      after SDK success → exactly one terminal write
- [ ] **Slow capture simulation** — kill the app immediately after SDK
      success → reconciler resolves within 10 minutes
- [ ] **Abandoned hold** — open SDK, close without paying → reconciler
      force-fails at expiry threshold; resource released
- [ ] **Crash after order** — inject `process.exit(1)` between
      `orders.create()` and the transaction → no DB state; Razorpay order
      auto-expires
- [ ] **Webhook DB failure** — inject a transient Firestore error → webhook
      returns 500 → gateway retries → eventual success

### Security tests

- [ ] **Forged webhook** — POST with invalid signature → 401, no writes
- [ ] **Unknown orderId webhook** — POST with fake orderId → 400
- [ ] **Cross-user verifyPayment** — sign in as user B, call
      `verifyPayment` with user A's orderId → `permission-denied`
- [ ] **Cross-user payment doc read** — try to `get` another user's payment
      → denied by rules
- [ ] **List payments collection** — try `list payments` → denied by rules
- [ ] **Tampered items[]** — modify the request body to inflate count → 
      server computes the real total; the user is charged that, no
      undercharge possible
- [ ] **Replayed expired quote** — wait 11 minutes after `quotePayment`,
      then call `createPaymentOrder` → rejected with `quote_stale`
- [ ] **Price change during quote** — change a price in DB between quote
      and order → server returns mismatch; client shows confirmation sheet

### Cross-platform

- [ ] Android — on a physical device (UPI flows need the device)
- [ ] iOS — on Simulator and a physical device
- [ ] **iOS UPI Intent visibility** — on a physical iPhone with GPay/PhonePe/Paytm
      installed, open Checkout → UPI section. Verify app tiles appear **above** the
      typed-VPA field. If only the VPA field is shown, `LSApplicationQueriesSchemes`
      is misconfigured (see §11) — fail the release.
- [ ] Both platforms exercise: happy path, failed path, retry, slow capture

### Production smoke tests (post-launch)

- [ ] One live transaction of minimum amount with a personal card
- [ ] Refund the live transaction via the gateway dashboard
- [ ] Confirm a webhook for `payment.refunded` is received (if subscribed)

---

## 13. Sequence diagrams

### 13.1 Happy path

```
User    Mobile App    quotePayment  createPaymentOrder  Razorpay   verifyPayment   Webhook   payments doc   resources docs
 │        │              │              │                   │            │             │           │              │
 │  Pay   │              │              │                   │            │             │           │              │
 ├───────▶│              │              │                   │            │             │           │              │
 │        ├─────────────▶│              │                   │            │             │           │              │
 │        │              ├──read prices, compute amount──── │            │             │           │              │
 │        │◀─{amount, quoteToken}────                       │            │             │           │              │
 │        │ confirm price (if drift)                        │            │             │           │              │
 │        ├──────────────────────────▶│                     │            │             │           │              │
 │        │                            ├── verify quote ───▶│            │             │           │              │
 │        │                            ├── orders.create ──▶│            │             │           │              │
 │        │                            │◀── orderId ────────│            │             │           │              │
 │        │                            ├── TXN: holds + payments doc ──────────────────────────────▶ create        │
 │        │◀─{orderId, publicKey,…}────│                                                            │ PENDING       │
 │        │                            │                                                            │              │
 │        ├── SDK.open(orderId) ───────────────────────────▶│            │             │           │              │
 │        │◀── onPaymentSuccess(paymentId, signature) ──────│            │             │           │              │
 │        ├─────────────────────────────────────────────────────────────▶│             │           │              │
 │        │                                                              ├── HMAC ✓   │           │              │
 │        │                                                              ├── payments.fetch ──▶ Razorpay         │
 │        │                                                              │◀── captured ───      │              │
 │        │                                                              ├── TXN: cascade ──────────────────────▶│ status=PAID
 │        │                                                              │                                       │ paidAmount=…
 │        │◀── "paid" ─────────────────────────────────────────────────  │             │           │              │
 │◀── ✓ ──│                                                              │             │           │              │
 │        │                                                              │ (in parallel)
 │        │                                                              │             │ Razorpay sends webhook
 │        │                                                              │             ├──────────▶│ status===PAID
 │        │                                                              │             │           │ → no-op
```

### 13.2 SDK failure with fast-release

```
User    Mobile App    SDK   reportSdkFailure   Razorpay   payments doc   resources docs
 │        │             │         │                │            │              │
 │        │ open SDK   │         │                │            │              │
 │        ├───────────▶│         │                │            │              │
 │        │            │ (declined / cancelled)   │            │              │
 │        │◀ onPaymentError(code, desc) ─         │            │              │
 │        │             │         │                │            │              │
 │ "Try Again" UI        │         │                │            │              │
 │◀───────│             │         │                │            │              │
 │        ├────────────────────▶ │                │            │              │
 │        │                       ├── orders.fetchPayments ───▶│              │
 │        │                       │◀── [] (no capture) ────────│              │
 │        │                       ├── TXN: terminal FAILED ────────────────────▶│ → CANCELLED
 │        │                       ├── TXN: payments.status=FAILED ──────────▶│ → FAILED
 │        │◀─ "failed" ───        │                │            │              │
```

### 13.3 Crash mid-flow (Razorpay order created, DB write never happened)

```
Mobile App    createPaymentOrder    Razorpay     payments doc
   │                │                  │              │
   ├───────────────▶│                  │              │
   │                ├── orders.create ▶│              │
   │                │◀── orderId ──────│              │
   │                │                  │              │
   │                │  ✗ CRASH ✗       │              │
   │                                   │              │
   │ ⏱ ~15 min later                   │              │
   │                                   │ order        │
   │                                   │ auto-expires │
   │                                   │              │
   │   No PENDING_PAYMENT resources    │              │
   │   No payments doc ever created    │              │
   │   User retries → fresh quote → fresh order       │
```

### 13.4 Slow capture (UPI/netbanking)

```
Mobile App    verifyPayment    Razorpay    payments doc   Webhook    Reconciler
   │              │                │             │            │           │
   │             SDK fired success │             │            │           │
   ├─────────────▶│                │             │            │           │
   │              ├── payments.fetch ─▶          │            │           │
   │              │◀── authorized (not captured) │            │           │
   │              ├── bump lastPollAt ──────────▶│            │           │
   │◀─ "pending" ─│                │             │            │           │
   │              │                │             │            │           │
   │ attach DB listener            │             │            │           │
   │              │                │             │            │           │
   │              │                │ (1-3 min later: bank settles)        │
   │              │                │◀────── payment.captured ──┤           │
   │              │                ├── webhook ─────────────────▶          │
   │                                              ├── verify HMAC ✓        │
   │                                              ├── TXN PAID ─▶          │
   │              │                │             │ status=PAID │           │
   │◀── DB listener fires ────────────────────────             │           │
   │ → markPaid() → success UI     │             │            │           │
```

### 13.5 Late capture on FAILED order (manual-review path)

```
Mobile App   reportSdkFailure    Razorpay   payments doc   Webhook
   │              │                  │             │             │
   │ SDK failed (declined)           │             │             │
   ├─────────────▶│                  │             │             │
   │              ├── orders.fetchPayments ──▶     │             │
   │              │◀── [] (still no capture)       │             │
   │              ├── TXN FAILED ───────────────▶  │ status=     │
   │              │                  │             │ FAILED      │
   │              │                  │             │             │
   │              │                  │ (gateway settlement      │
   │              │                  │  produces a late capture) │
   │              │                  │             │             │
   │              │                  │◀──── payment.captured ────┤
   │              │                  ├── webhook ──────────────────▶ verify HMAC ✓
   │              │                  │             │             ├── TXN PAID
   │              │                  │             │             │   current=FAILED!
   │              │                  │             │             │
   │                                                ├ needsManualReview=true
   │                                                │ capturedPaymentId set
   │                                                │ Loud error log → ops alert
   │                                                │ Resources stay CANCELLED
   │                                                │ Support refunds via dashboard
```

---

## 14. Glossary

- **Order** — the gateway's record of an intended payment. Created server-side
  before the user pays. Identified by `orderId`.
- **Payment** — a single capture attempt against an order. Identified by
  `paymentId`. An order may have multiple payments (retries).
- **Capture** — money actually moved from the user's instrument to the
  merchant. The only point at which a payment is real.
- **PENDING_PAYMENT hold** — a soft inventory reservation associated with an
  in-flight payment. Counted as occupied for availability purposes; released
  on failure or expiry.
- **Idempotent mutator** — the single backend function that mutates payment
  status. Safe to call any number of times for the same transition; only the
  first non-terminal call has effect.
- **Quote token** — short-lived HMAC-signed evidence that the server quoted a
  specific price to a specific user for specific inputs. Required by the
  order-creation step.
- **Terminal state** — `PAID` or `FAILED` (or `NEEDS_MANUAL_REVIEW`). The
  mutator refuses to overwrite a terminal state with any other terminal
  state (other than the manual-review escape hatch).
- **Reconciler** — scheduled job that pulls Razorpay's authoritative state for
  stuck orders. The safety net for any path the other checks missed.
- **Minor units** — paise/cents/satoshis. The integer representation of
  currency that all server-side arithmetic uses.
- **Fast-release** — the `reportSdkFailure` path that lets the client tell
  the server about a failed SDK attempt instead of waiting for the
  reconciler.
- **Gateway internal retry** — a UI affordance shown by some payment SDKs
  inside the checkout overlay that lets the user retry a failed payment
  against the same `orderId` without closing the overlay. Should be
  **disabled** (see §9) so each retry creates a fresh order, eliminating
  the "late capture on FAILED order" race at the source.
- **Confirmation deadline** — the bounded UI countdown (typically 5 min)
  during `AwaitingConfirmation`. A UI-only concept; the server-side
  reconciler is the actual safety net for stuck payments.
- **UPI Intent** — the UPI flow where the customer's installed UPI app (GPay,
  PhonePe, Paytm, BHIM…) is launched directly with the payment pre-filled. The
  user confirms in their UPI app and returns. The merchant app never sees the
  VPA. Razorpay's mobile SDKs surface installed apps as tiles in the UPI
  section of the checkout overlay. On iOS this requires `LSApplicationQueriesSchemes`
  declarations in `Info.plist`; on Android no equivalent declaration is needed.
- **UPI Collect** — the older UPI flow where the customer types their VPA /
  phone number into the merchant overlay; Razorpay then sends a collect
  request to the customer's UPI app, which prompts the customer to approve.
  NPCI deprecated UPI Collect on **28 Feb 2026**; integrations must surface
  UPI Intent. The architecture itself is identical regardless of which UPI
  flow is used — only the SDK overlay's UI differs.

---

> **Document scope.** This guide describes a defensive, exactly-once payment
> integration pattern. It is intentionally opinionated on the points where
> we have seen real money-losing bugs in similar systems. Adapt the
> resource-domain specifics, but treat the four-check convergence,
> idempotent mutator, integer-paise math, order-first ordering, and
> quote-token defense as load-bearing — removing any one of them leaves an
> exploitable gap.
