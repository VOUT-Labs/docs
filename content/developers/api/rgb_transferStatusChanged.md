---
title: rgb_transferStatusChanged
description: Subscribe to rgb_transferStatusChanged.
---

# rgb_transferStatusChanged

Full status snapshot for this origin and granted account/contract only. Optional delivery is lossy; RGB-profile wallets must implement this event and the polling method. Revisions increase per operation, not per connection; poll after reconnect.

Final 1.4 (1.4.0) · specified since 1.0.0.

## Parameters

The event listener receives this payload:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| direction | "send" / "receive" | Yes | — |
| state | "pending" / "settled" / "failed" / "unknown" | Yes | — |
| stage | "pending" / "signed" / "broadcast" / "consignment_delivered" / "recipient_acknowledged" / "confirmed" | Yes | — |
| milestones | object | Yes | Independent current evidence, not a total order. False means not currently established. Reorgs can clear confirmed; unknown evidence must not be promoted to true. |
| milestones.signed | boolean | Yes | — |
| milestones.broadcast | boolean | Yes | — |
| milestones.consignmentDelivered | boolean | Yes | — |
| milestones.recipientAcknowledged | boolean | Yes | — |
| milestones.confirmed | boolean | Yes | — |
| confirmations | integer | Yes | Minimum: 0. |
| requiredConfirmations | integer | Yes | Minimum: 1. |
| revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| txid | string | No | Pattern: ^[0-9a-f]{64}$. |
| reason | string | No | Max length: 128. |

## Returns

Events are notifications; no response is sent. `provider.on` returns the provider.

## Errors

Unsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.

## Example notification

```js
provider.on("rgb_transferStatusChanged", payload => {
  // Handle this origin-scoped snapshot.
});
```
