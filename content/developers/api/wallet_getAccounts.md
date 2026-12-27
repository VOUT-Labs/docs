---
title: wallet_getAccounts
description: Read the current granted accounts.
---

# wallet_getAccounts

Read the current granted accounts.

Final 1.4 (1.4.0) · required — core · Specified since 1.0.0.

Prompt-free. Returns [] before connection or after revocation. Account IDs are opaque and scoped to origin, wallet and network; an address is returned only if explicitly approved. Does not reveal all wallet accounts.

## Parameters

None. Omit `params` or pass `{}`.

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| [].id | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| [].network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| [].bitcoinAddress | string | No | Max length: 256. |

## Errors

| Code | Meaning |
| --- | --- |
| 4200 | Method or feature unsupported |
| 4900 | Transport disconnected; outcome may be unknown |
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
  "method": "wallet_getAccounts",
  "params": {}
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": [
    {
      "id": "account-1",
      "network": "bitcoin:testnet4"
    }
  ]
}
```
