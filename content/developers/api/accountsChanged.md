---
title: accountsChanged
description: Subscribe to accountsChanged.
---

# accountsChanged

Full current granted account list; [] on revocation. No ungranted address data.

Final 1.4 (1.4.0) · specified since 1.0.0.

## Parameters

The event listener receives this payload:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| [].id | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| [].network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| [].bitcoinAddress | string | No | Max length: 256. |

## Returns

Events are notifications; no response is sent. `provider.on` returns the provider.

## Errors

Unsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.

## Example notification

```js
provider.on("accountsChanged", payload => {
  // Handle this origin-scoped snapshot.
});
```
