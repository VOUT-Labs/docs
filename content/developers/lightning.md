---
title: Lightning overview
description: Detect Lightning support, distinguish custody models and use exact BTC or RGB amounts through RWP.
---

# Use Lightning capabilities

```js
const capabilities = await provider.request({ method: "wallet_getCapabilities" });
if (!capabilities.profiles.includes("lightning")) {
  throw new Error("This wallet does not implement the Lightning profile");
}
// After connecting with permission for ln_getInfo:
const info = await provider.request({
  method: "ln_getInfo",
  params: { accountId }
});
```

Lightning is an RWP conformance profile. Use `ln_getInfo` to inspect supported assets, invoice formats, payment limits, custody model and Lightning Address support. It returns no balance. Detect individual methods when integrating a wallet that implements only optional Lightning methods from RWP 1.0.

## Select an asset and request format

| Asset | Amount unit | Payment request |
| --- | --- | --- |
| `btc` | Millisatoshis; `"100000"` equals 100 satoshis | BOLT11 |
| RGB Contract ID | Integer base units at the validated asset precision | An explicitly supported RGB Lightning request format |

Pass amounts as decimal integer strings. Do not convert amounts through JavaScript `Number` or infer an RGB asset from its ticker. `ln_makeInvoice` accepts `asset` and `amount`; its RWP 1.0 `amountMsat` form remains supported for BTC. Do not combine the two forms.

RGB Lightning requests are opaque strings. The `vln1…` request is a wallet-specific format, not a universal RGB invoice format. Discover format support through `ln_getInfo`; do not rewrite the request or send it as BOLT11. An on-chain `contract:bc@…` / `contract:tb@…` invoice belongs to `rgb_sendTransfer`.

## Check custody

| Model | Payment authority | Receipt evidence |
| --- | --- | --- |
| Custodial | A service controls Lightning funds and records the user's balance | The receiving service's authenticated settlement record |
| Self-custodial | The user controls the payment keys or node | The receiving wallet or node's authenticated settlement record |

The wallet declares its model and displays it in native review. A common RWP method name does not make these custody models equivalent. RGB Lightning support also does not establish native RGB channel interoperability.

## Select a workflow

1. [Accept a payment](/developers/guides/lightning-receive): create an invoice, receive an event and verify receipt on your backend.
2. [Pay with Lightning](/developers/guides/lightning): submit BOLT11, a supported RGB request or a BTC Lightning Address payment; recover the durable outcome.
3. [Use a delegated session](/developers/guides/lightning-sessions): obtain native approval for a bounded set of payments without a prompt for each one.
4. [Pay and get paid with addresses](/developers/guides/addresses): users pay your project address; your backend pays users' addresses and reads an event stream.
5. [Run your DApp backend](/developers/guides/server-sessions): let your backend act for your project account within approved limits through the signed [server API](/developers/server-api).

## Check conformance

| Capability | Requirement |
| --- | --- |
| `ln_getInfo`, `ln_sendPayment`, `ln_makeInvoice`, `ln_payLightningAddress`, `ln_getPayment` | Required when the wallet advertises `lightning` |
| `ln_paymentChanged`, `ln_invoicePaid` | Required events for `lightning` |
| `ln_getBalance` | Optional; separate explicit balance permission |
| `ln_requestSession`, `ln_getSession`, `ln_revokeSession`, `ln_sessionChanged` | Optional session extension; implement the complete group |
| `ln_getInvoice` | Optional; required for `lightning-server` |
| `ln_requestServerSession`, `ln_getAddress`, `ln_payAddress`, `ln_rotateServerKey`, `ln_getEvents`, server API | Required when the wallet advertises `lightning-server`, together with the session extension |

`ln_getInfo` returns `serverSessions.endpoint` when the wallet offers DApp server sessions on the current network.
