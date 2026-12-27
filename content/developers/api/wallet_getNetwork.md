---
title: wallet_getNetwork
description: Read the wallet-selected network.
---

# wallet_getNetwork

Read the wallet-selected network.

Final 1.4 (1.4.0) · required — core · Specified since 1.0.0.

Requires connection. No method accepts a network selector or switches the wallet network. Return 4901 for an invoice or address incompatible with the current wallet context.

## Parameters

None. Omit `params` or pass `{}`.

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| result | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |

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

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "wallet_getNetwork",
  "params": {}
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": "bitcoin:testnet4"
}
```
