---
title: Accept and verify an RGB payment
description: Submit a reviewed invoice payment and verify receipt through a receiving backend.
---

# Accept and verify an RGB payment

```js
const payment = await provider.request({
  method: "rgb_sendTransfer",
  params: {
    accountId,
    clientRequestId: savedPaymentRequestId,
    invoice: request.invoice
  }
});
```

Use a RWP-compatible RGB provider with a grant for the invoice contract and `rgb_sendTransfer`/`rgb_getTransferStatus`.

## 1. Create a payment request on your server

Generate the invoice with your receiving RGB wallet or service. Store the request ID, full contract, network, exact base-unit amount, precision, beneficiary, expiry and receive-operation identity. Return the unchanged invoice to the browser.

The browser provider is not a backend API. To take payments into a project account and read them from your backend, use [addresses](/developers/guides/addresses) with a [DApp server session](/developers/guides/server-sessions).

## 2. Submit the payment

Save a request ID and the complete intent before calling `rgb_sendTransfer`. Let the wallet display the authoritative amount, contract, recipient, network and fee. Show the returned operation as pending until its evidence advances.

If the response is lost, call `rgb_getTransferStatus` using the saved request ID and original account. Do not call a fresh payment with a new key. A timeout or -32004 response does not prove that no payment occurred.

## 3. Verify receipt server-side

Before you deliver anything of value, your receiving backend must:

1. Obtain the consignment through its supported proof-delivery path.
2. Validate the RGB contract and history, beneficiary, exact amount and anchor against the saved invoice.
3. Observe the current Bitcoin anchor under your confirmation policy.
4. Record validated activation and the matching positive acknowledgement.
5. Atomically mark the request paid and record the transfer identity, so it is honored only once.

Treat a sender's transaction ID, browser event, screenshot or relay upload receipt as a hint only. Do not trust a browser-submitted `state: "settled"` as server-side evidence.

## 4. Handle interruptions

| Condition | Application behavior |
| --- | --- |
| Unknown broadcast or missing callback | Preserve the intent and inspect the same operation |
| Proof delayed | Keep the request pending; do not infer receipt from Bitcoin alone |
| Negative ACK after broadcast | Reconcile the existing transfer; do not issue an automatic replacement |
| Invoice expires during an in-flight payment | Continue reconciliation; expiry does not reverse the payment |
| Reorg | Recheck the recorded anchor and apply your reversal policy |
| Duplicate notification | Update the same request idempotently |

Use explicit states such as pending, paid and reconciliation required. A browser failure must not trigger a second payment or a second delivery.
