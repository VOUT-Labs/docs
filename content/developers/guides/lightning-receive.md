---
title: Accept a Lightning payment
description: Create a Lightning invoice, observe payment and verify settlement through your receiving backend.
---

# Accept a Lightning payment

```js
const receive = await provider.request({
  method: "ln_makeInvoice",
  params: {
    accountId,
    clientRequestId: savedInvoiceRequestId,
    asset: "btc",
    amount: "100000",
    memo: "Round 42",
    expiresAt
  }
});
```

This flow is specified in RWP 1.2.0. Connect with permission for `ln_getInfo` and `ln_makeInvoice`, then check the wallet's assets and invoice formats. For RGB, request the exact contract permission and use the Contract ID as `asset`.

## 1. Bind the invoice to your record

Store your record, the expected receiver, network, asset, exact amount, expiry and `clientRequestId` before creation. BTC amounts use millisatoshis; RGB amounts use integer base units. The wallet must preserve the requested amount and expiry or reject them.

Check the returned invoice against the saved record before displaying it. Save its `operationId` and share its complete invoice string unchanged. Creating an invoice does not establish payment.

The legacy RWP 1.0 form uses `amountMsat` without `asset` or `amount` and remains BTC-only. Use one form per request. If creation loses its response, replay the exact request with the same key to recover the original invoice; do not create a second invoice automatically.

## 2. Observe payment

```js
function onInvoicePaid(event) {
  if (event.accountId !== accountId ||
      event.network !== network ||
      event.operationId !== receive.operationId) return;
  // Refresh the record from your own backend; this event is not proof for it.
  refreshFromBackend(recordId);
}
provider.on("ln_invoicePaid", onInvoicePaid);
// On teardown: provider.removeListener("ln_invoicePaid", onInvoicePaid);
```

Register the listener before sharing the invoice. The wallet emits this event only for invoices created through `ln_makeInvoice` by your origin. It does not expose another origin's invoices or general account receipts. Deduplicate repeated notifications.

Events can be missed while the page is closed. Read the current receive state with `ln_getInvoice` by `operationId` or the original `clientRequestId`, or replay the exact new-form `ln_makeInvoice` request, and reconcile through your receiving backend after reconnecting. `ln_getPayment` tracks outgoing payments; do not use it to prove invoice receipt.

## 3. Verify receipt on your backend

1. Load the saved record and expected invoice from server-owned storage.
2. Query your receiving node or custodial service through its authenticated API. Validate the exact receiver, network, asset, amount and invoice identity.
3. Require its settled receipt evidence. A browser event, payer result or displayed balance is insufficient.
4. Record settlement and its effect atomically using a unique invoice/record binding. Repeated notifications must not apply it twice.

With a [DApp server session](/developers/guides/server-sessions), your backend creates the invoice itself and reads the wallet service's own receive record with `ln_getInvoice` through the signed [server API](/developers/server-api). Otherwise, configure an independent authenticated integration with the receiving wallet, node or service. Do not expose server credentials to the page or treat arbitrary browser-submitted invoice data as a server-owned record. To take payments into your project without invoices, use [addresses](/developers/guides/addresses).
