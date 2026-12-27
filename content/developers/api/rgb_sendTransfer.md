---
title: rgb_sendTransfer
description: Review and pay an RGB invoice.
---

# rgb_sendTransfer

Review and pay an RGB invoice.

Final 1.4 (1.4.0) · required — rgb · Specified since 1.0.0.

Wallet parses and validates the complete invoice, granted contract, actual amount, precision, beneficiary, expiry, network, fees and supported consignment delivery. An open-amount invoice requires the user to set an exact amount in native review. Persist operation and request binding before any irreversible effect. Return its status when durable acceptance is known; do not wait for settlement. Durable request bindings are retained for at least 30 days from first acceptance and longer while unresolved; accepted replay returns the same operation. RGB v0.12 invoices use contract:bc@ for Mainnet and contract:tb@ with wallet-owned Testnet4 validation. Preserve every byte and reject cross-network requests with 4901; neither a prefix substitution nor page-selected network is allowed.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted unique intent key; reuse only for the same operation. |
| invoice | string | Yes | Complete invoice, unchanged. |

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
| 4001 | User rejected the request |
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
| 4900 | Transport disconnected; outcome may be unknown |
| 4901 | Request does not match the wallet network |
| -32602 | Invalid request parameters |
| -32002 | Request already pending or wallet busy |
| -32005 | Request limit exceeded |
| -32000 | Wallet error; outcome may be unknown |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Testnet4 RGB v0.12 shape

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "rgb_sendTransfer",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "invoice": "contract:tb@qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw/100@at:5WIb5EMY-RCLbO3Wq-hGdddRP4-IeCQzP1y-S5H_UKzd-ViYmlA/?expiry=2030-01-01T00:10:00+00:00&vout-network=testnet4&vout-min-confirmations=1"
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

### Mainnet RGB v0.12 shape

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "rgb_sendTransfer",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "invoice": "contract:bc@qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw/100@at:5WIb5EMY-RCLbO3Wq-hGdddRP4-IeCQzP1y-S5H_UKzd-ViYmlA/?expiry=2030-01-01T00:10:00+00:00&vout-network=mainnet&vout-min-confirmations=1"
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
    "network": "bitcoin:mainnet",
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
