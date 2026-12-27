---
title: btc_sendTransfer
description: Review and send an on-chain BTC transfer.
---

# btc_sendTransfer

Review and send an on-chain BTC transfer.

Final 1.4 (1.4.0) · optional — bitcoin · Specified since 1.0.0.

Wallet validates address, exact satoshis, selected inputs, change and fee, and protects any RGB allocations on spent inputs. Native review and fresh authorization precede signing. Durable clientRequestId deduplicates retries; result is not settlement proof. Durable request bindings are retained for at least 30 days from first acceptance and longer while unresolved; accepted replay returns the same operation.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted unique intent key; reuse only for the same operation. |
| address | string | Yes | Approved Bitcoin address; the wallet checks ownership or destination as appropriate. |
| amountSats | string | Yes | Exact positive integer satoshis. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| state | "pending" / "broadcast" / "confirmed" / "unknown" | Yes | — |
| txid | string | No | Pattern: ^[0-9a-f]{64}$. |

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

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "btc_sendTransfer",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "address": "tb1qEXAMPLE",
    "amountSats": "1000"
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
    "network": "bitcoin:testnet4",
    "state": "pending"
  }
}
```
