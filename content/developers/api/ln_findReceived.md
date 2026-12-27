---
title: ln_findReceived
description: Look up a received payment by reference.
---

# ln_findReceived

Look up a received payment by reference.

Final 1.4 (1.4.0) · required in agent-payments profile; server API only · Specified since 1.4.0.

Signed server API only. The signing session selects the receiving account, origin and network. Return the settled payment for this reference received within the last 30 days, or null for an unknown or older reference. A supplied accountId must match the signing session. Before delivering a paid resource, compare the operation ID, asset and exact amount with the request and consume the reference once.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | No | The session account, when supplied. |
| reference | string | Yes | The receiving service's unique reference. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| variant1.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| variant1.amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| variant1.receivedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| variant1.payerAddress | string / null | Yes | — |
| variant2 | null | Yes | — |

## Errors

| Code | Meaning |
| --- | --- |
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
| -32602 | Invalid request parameters |
| -32005 | Request limit exceeded |
| -32000 | Wallet error; outcome may be unknown |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Receipt for an API call

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_findReceived",
  "params": {
    "reference": "report:42"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "operationId": "payment-42",
    "asset": "btc",
    "amount": "1000000",
    "receivedAt": "2029-12-31T23:59:00Z",
    "payerAddress": null
  }
}
```
