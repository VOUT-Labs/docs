---
title: networkChanged
description: Subscribe to networkChanged.
---

# networkChanged

Wallet-selected new network. Clear old grants and account data before notifying; require a fresh connect. Never reuse a permission across networks.

Final 1.4 (1.4.0) · specified since 1.0.0.

## Parameters

The event listener receives this payload:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| result | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |

## Returns

Events are notifications; no response is sent. `provider.on` returns the provider.

## Errors

Unsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.

## Example notification

```js
provider.on("networkChanged", payload => {
  // Handle this origin-scoped snapshot.
});
```
