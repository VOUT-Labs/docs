---
title: rgb_getTransferStatus
description: Recover the current RGB operation status.
---

# rgb_getTransferStatus

Recover the current RGB operation status.

Final 1.4 (1.4.0) · required — rgb · Specified since 1.0.0.

Prompt-free under an active grant. Exactly one selector is required: operationId or original clientRequestId. Lookup is restricted to the same origin, account and network. Missing and inaccessible records both return -32004; neither proves non-payment. A higher revision replaces the previous snapshot, including a reorg downgrade. Retain durable operations across restart. Durable request bindings are retained for at least 30 days from first acceptance and longer while unresolved; accepted replay returns the same operation.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| operationId | string | No | Durable wallet operation ID. |
| clientRequestId | string | No | Persisted unique intent key; reuse only for the same operation. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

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

## Errors

| Code | Meaning |
| --- | --- |
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
| 4900 | Transport disconnected; outcome may be unknown |
| 4901 | Request does not match the wallet network |
| -32602 | Invalid request parameters |
| -32002 | Request already pending or wallet busy |
| -32005 | Request limit exceeded |
| -32000 | Wallet error; outcome may be unknown |
| -32004 | Operation not found in this permission scope |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "rgb_getTransferStatus",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "operationId": "operation-1",
    "clientRequestId": "request-1",
    "accountId": "account-1",
    "network": "bitcoin:testnet4",
    "direction": "send",
    "state": "pending",
    "stage": "signed",
    "milestones": {
      "signed": true,
      "broadcast": false,
      "consignmentDelivered": false,
      "recipientAcknowledged": false,
      "confirmed": false
    },
    "confirmations": 0,
    "requiredConfirmations": 1,
    "revision": 1,
    "updatedAt": "2030-01-01T00:00:00Z"
  }
}
```
