---
title: Plan an RWP integration
description: Select capabilities, permissions and settlement evidence for your application.
---

# Plan an RWP integration

```js
const capabilities = await provider.request({
  method: "wallet_getCapabilities"
});
```

Check the API major version, profiles and methods before requesting a connection. Use the [quickstart](/developers/quickstart) to discover a provider and connect from a user action.

## 1. Select a payment flow

| Task | Methods | Guide |
| --- | --- | --- |
| Receive an on-chain RGB asset | `rgb_createInvoice`, `rgb_getTransferStatus` | [Receive an asset](/developers/guides/receive) |
| Send an on-chain RGB asset | `rgb_sendTransfer`, `rgb_getTransferStatus` | [Accept and verify payments](/developers/guides/payments) |
| Receive Lightning | `ln_makeInvoice` and `ln_invoicePaid` | [Accept a Lightning payment](/developers/guides/lightning-receive) |
| Send Lightning | `ln_sendPayment` or `ln_payLightningAddress`, then `ln_getPayment` | [Pay with Lightning](/developers/guides/lightning) |
| Sign in | `wallet_signIn`, or `btc_signMessage` to prove an address | [Sign in with a wallet](/developers/guides/sign-in) |
| Take payments and pay users by address | `ln_getAddress`, `ln_payAddress`; `ln_getEvents` on your backend | [Pay and get paid with addresses](/developers/guides/addresses) |
| Act from your backend | `ln_requestServerSession`, then the server API | [Run your DApp backend](/developers/guides/server-sessions) |

For RGB, check the exact contract, protocol version, invoice format and proof transport. A shared ticker does not establish compatibility. For Lightning, inspect supported assets, formats, custody and payment limits through `ln_getInfo`.

## 2. Request narrow permissions

Request only the methods and Contract IDs your task needs. Inspect the returned grant; the wallet may approve a subset. Network selection belongs to the wallet.

Request balance access separately. If your application needs repeated payments without individual prompts, request a [bounded Lightning session](/developers/guides/lightning-sessions) and check its granted budgets, caps and expiry.

## 3. Define completion and recovery

Save each immutable intent and `clientRequestId` before submission. Recover the same operation after a timeout or reconnect; an unknown outcome must not create a second payment.

Define the recipient, network, asset, exact amount and invoice identity your backend will verify. Browser events trigger reconciliation; they do not prove receipt to your server. For RGB, verify consignment and settlement evidence. For Lightning, query your receiving node or service through an authenticated integration.
