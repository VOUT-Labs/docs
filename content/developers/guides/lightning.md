---
title: Pay with Lightning
description: Pay BTC invoices, supported RGB Lightning requests or Lightning Addresses and recover payment status.
---

# Pay with Lightning

```js
const payment = await provider.request({
  method: "ln_sendPayment",
  params: {
    accountId,
    clientRequestId: savedRequestId,
    kind: "bolt11",
    invoice
  }
});
```

Connect with the required method permissions and inspect [Lightning capabilities](/developers/lightning). These namespaced methods are specified in RWP 1.2.0.

## 1. Save the payment intent

Persist the request ID, exact parameters, selected provider, account and network before submission. Use an application-owned durable store. Reuse the ID only for the same intent. The wallet retains request-to-operation bindings for at least 30 days from acceptance, and longer while unresolved.

For BOLT11, use an unchanged, amount-bearing BTC invoice. Omitting `kind` preserves the RWP 1.0 BTC request form. An amountless invoice is unsupported; do not supply an amount by modifying its bytes.

When you know what the request should pay, add `expectedAsset`, `expectedAmount` and optionally `maxFee` (BTC in millisatoshis) next to `kind`. The wallet rejects a request whose decoded asset or amount differs, or whose fee could exceed `maxFee`, with -32602 and `outcome: "not_submitted"` before any effect.

## 2. Select the payment destination

### Pay an RGB Lightning request

```js
const payment = await provider.request({
  method: "ln_sendPayment",
  params: {
    accountId,
    clientRequestId: savedRequestId,
    kind: "rgb-lightning",
    format: supportedFormat,
    invoice: rgbLightningRequest
  }
});
```

Set `supportedFormat` to the exact format advertised by the wallet through `ln_getInfo`. Treat the complete request as opaque. The wallet validates its asset, amount, network, recipient and expiry. A `vln1…` request is wallet-specific; support must be advertised explicitly.

### Pay a Lightning Address

```js
const payment = await provider.request({
  method: "ln_payLightningAddress",
  params: {
    accountId,
    clientRequestId: savedRequestId,
    address: "name@example.com",
    asset: "btc",
    amount: "100000",
    comment: "Round 42"
  }
});
```

RWP 1.1 Lightning Address payments use BTC millisatoshis. The wallet resolves the address, validates the payment request and shows the payee domain in native review. Address support does not imply RGB payment support. The wallet rejects unsupported amounts or comments instead of truncating them silently.

## 3. Review and track payment

Without a delegated session, the user reviews the origin, account, network, recipient or address domain, asset, amount, fees and custody model in native UI. A [granted Lightning session](/developers/guides/lightning-sessions) can replace this review within its approved limits.

Subscribe to `ln_paymentChanged` and match account, network and operation ID. Apply only newer revisions. Query the durable snapshot after a missed event or reconnect:

```js
const status = await provider.request({
  method: "ln_getPayment",
  params: { accountId, operationId: payment.operationId }
});
```

| State | Action |
| --- | --- |
| `pending` | Keep the operation visible and wait or query again |
| `succeeded` | Show wallet payment completion; the receiver still verifies its own receipt |
| `failed` | Display the recorded failure; do not infer that a different request is safe without the wallet's evidence |
| `unknown` | Recover this operation; do not start another payment |

## 4. Recover a lost response

```js
const status = await provider.request({
  method: "ln_getPayment",
  params: { accountId, clientRequestId: savedRequestId }
});
```

Pass exactly one of `operationId` or `clientRequestId`. You can replay the original call with its exact saved parameters to recover its accepted result. A timeout, disconnect or `-32004` lookup error does not establish non-payment. Keep the original key and reconcile through the wallet before submitting another payment.
