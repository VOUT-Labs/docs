---
title: "Pay without a prompt: Lightning sessions"
description: Request a bounded allowance for Lightning and address payments, track budget usage and revoke a delegated session.
---

# Pay without a prompt: Lightning sessions

```js
const session = await provider.request({
  method: "ln_requestSession",
  params: {
    accountId,
    clientRequestId: savedSessionRequestId,
    label: "Quick play",
    methods: ["ln_sendPayment", "ln_getPayment"],
    budgets: [{
      asset: "btc",
      amount: "1000000",
      period: "daily",
      maxPaymentAmount: "100000"
    }],
    expiresAt
  }
});
```

Delegated sessions are an optional extension specified in RWP 1.1. Detect `ln_requestSession`, `ln_getSession`, `ln_revokeSession` and `ln_sessionChanged` before offering this flow. Request only the methods and assets your task needs.

## 1. Review the granted limits

The user approves session creation in native UI. The wallet may grant fewer methods, smaller limits or an earlier expiry. Check the returned grant before enabling payments.

| Limit | Meaning |
| --- | --- |
| Methods | Only `ln_sendPayment`, `ln_payLightningAddress`, `ln_payAddress`, `ln_makeInvoice`, `ln_getPayment`, `ln_getBalance` can be delegated |
| `payees` | Up to four RWP addresses `ln_payAddress` may pay; without it, only your origin's project address |
| Asset budget | Exact asset and maximum total debit, including fees, in its integer units |
| `maxPaymentAmount` | Maximum debit for one payment in that asset |
| `daily` | Calendar day starting at 00:00 UTC |
| `weekly` | Calendar week starting Monday at 00:00 UTC |
| `monthly` | Calendar month starting on the first day at 00:00 UTC |
| `total` | Entire session lifetime, starting at grant |
| Expiry | Time after which the session cannot authorize new effects |

Unused budget does not roll over. Pending or unknown payments retain reservations across window boundaries and reduce the new window’s availability; settlement charges the window in which the outcome is established. RGB spending requires the exact Contract ID in the granted budget; a BTC budget grants no RGB authority. Fees charged in another asset require a budget for that asset.

`ln_getBalance` requires its own explicit approval even when requested as a session method. A session cannot authorize arbitrary signing, change networks or create another session.

## 2. Pay within the session

```js
const payment = await provider.request({
  method: "ln_sendPayment",
  params: {
    accountId,
    clientRequestId: savedPaymentRequestId,
    sessionId: session.sessionId,
    kind: "bolt11",
    invoice
  }
});
```

The wallet checks the origin, account, network, allowed method, asset, budget, per-payment cap, payee, expiry and revocation before effects. Calls within the grant skip per-payment review. Keep the same request key and exact parameters when recovering an accepted call.

Error `4300` means a session limit prevented submission; `data.reason` is `budget` or `payee`. The wallet does not silently fall back to a normal approval prompt. If the wallet reports `outcome: "not_submitted"`, you may offer a separate user action to request normal native review. Do not remove `sessionId` or rotate request IDs automatically to bypass a limit.

### Allow address payments

An allowance can also cover [address payments](/developers/guides/addresses), such as paying game rounds in an RGB asset to your project address:

```js
const allowance = await provider.request({
  method: "ln_requestSession",
  params: {
    accountId,
    clientRequestId: savedSessionRequestId,
    label: "Quick play",
    methods: ["ln_payAddress", "ln_getPayment"],
    budgets: [{ asset: DOGE, amount: playerChosenDailyAmount, period: "daily", maxPaymentAmount: maxBet }],
    payees: [projectAddress],
    expiresAt
  }
});

await provider.request({
  method: "ln_payAddress",
  params: {
    accountId,
    clientRequestId: `bet:${roundId}`,
    sessionId: allowance.sessionId,
    address: projectAddress,
    asset: DOGE,
    amount: bet,
    reference: roundId
  }
});
```

Let the player choose the daily amount instead of proposing a silent default. The review shows each payee with the wallet service's verdict, such as "Project address of example.com". Address payments settle at once, so `spent` increases without a reservation.

## 3. Track and revoke a session

```js
const current = await provider.request({
  method: "ln_getSession",
  params: { accountId, sessionId: session.sessionId }
});

await provider.request({
  method: "ln_revokeSession",
  params: { accountId, sessionId: session.sessionId }
});
```

Use the returned state, revision and budget `spent`/`reserved` values to display remaining authority. Subscribe to `ln_sessionChanged` and refresh after reconnecting. Match account, network and session ID; ignore older revisions.

The user can list and immediately revoke sessions in the wallet and inspect a per-session audit log. Revocation stops new effects. It does not undo submitted payments or erase their recovery records.

## Act from your backend

A page session acts only while your page is connected. To pay users, read payments and react to events from your backend while the phone is closed, approve a [DApp server session](/developers/guides/server-sessions) for your project account with `ln_requestServerSession`. Your backend signs each [server API](/developers/server-api) request with its own Ed25519 key, within the session's limits and payees.
