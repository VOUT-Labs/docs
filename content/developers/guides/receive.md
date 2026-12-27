---
title: Receive an RGB asset or airdrop
description: Create a scoped receive request and distribute assets without treating invoices as proof of identity or receipt.
---

# Receive an RGB asset or airdrop

```js
const receive = await provider.request({
  method: "rgb_createInvoice",
  params: {
    accountId,
    clientRequestId: savedRequestId,
    contractId,
    amount: "100",
    expiresAt
  }
});
```

This flow requires a RWP-compatible RGB provider. Complete [connection and network checks](/developers/quickstart) first.

## Create the request

1. Obtain the full Contract ID and validated precision from your distribution configuration and wallet.
2. Request `rgb_createInvoice` and `rgb_getTransferStatus` permissions for that contract. If import is needed, detect and request `rgb_watchAsset` separately.
3. Save a new request ID, account, network and immutable invoice parameters before calling the wallet.
4. Let the user review the receiving contract, exact amount and expiry in the wallet.
5. Send the returned invoice to the distributor over your authenticated application channel.

Do not derive an invoice from a Bitcoin address or build one by concatenating a ticker and amount. If the first response is lost, query status by the saved request ID. To retrieve the original invoice bytes, replay `rgb_createInvoice` with the exact saved parameters and key.

## Distribute the asset

The distributor validates the invoice's network, contract, amount, expiry and supported proof transport. It stores one durable distribution record per eligible claim before payment and tracks the same wallet operation through completion.

An invoice is a payment destination, not proof of a unique person or entitlement. Enforce claim eligibility and duplicate prevention on the distributor's server. A device hash, provider UUID or wallet name is not an authenticated identity.

## Confirm receipt

Read the receive operation through `rgb_getTransferStatus` and subscribe to `rgb_transferStatusChanged`. Keep the operation when proof delivery or acknowledgement is delayed. Creating another invoice does not revoke the previous invoice or cancel a distribution already in progress.

For distribution accounting, use the distributor's own wallet records and matching receiver evidence. Do not mark delivery complete solely because the browser returns an operation ID.
