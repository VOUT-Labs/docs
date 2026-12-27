---
title: ln_getBalance
description: Read explicitly granted Lightning balances.
---

# ln_getBalance

Read explicitly granted Lightning balances.

Final 1.4 (1.4.0) · optional — lightning · Specified since 1.1.0.

Optional even in the lightning profile. Requires separate explicit balance consent, including when granted in a session. Return only requested, granted assets for this account/network; never enumerate other assets. BTC uses millisatoshis; RGB uses verified contract units. A session may query only its budgeted assets.

Amounts are a wallet snapshot, not proof that a counterparty received funds.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| assets | array of "btc" / string | Yes | Exact assets to read; every RGB contract requires an existing grant. |
| sessionId | string | No | Optional delegated authority, scoped to this origin/account/network. Omit for normal authorization. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| balances | array of object | Yes | — |
| balances[].asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| balances[].available | string | Yes | Exact unsigned integer base units. No floats, sign, exponent or leading zeroes. Schema length is a wire bound; the wallet must enforce the supported contract range. Pattern: ^(0&#124;[1-9][0-9]*)$. Max length: 78. |
| balances[].reserved | string | Yes | Exact unsigned integer base units. No floats, sign, exponent or leading zeroes. Schema length is a wire bound; the wallet must enforce the supported contract range. Pattern: ^(0&#124;[1-9][0-9]*)$. Max length: 78. |
| balances[].precision | integer | Yes | BTC: 11 decimal places per BTC (millisatoshis); RGB: verified contract precision. Minimum: 0. Maximum: 255. |
| updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |

## Errors

| Code | Meaning |
| --- | --- |
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
| 4900 | Transport disconnected; outcome may be unknown |
| 4901 | Request does not match the wallet network |
| -32602 | Invalid request parameters |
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
  "method": "ln_getBalance",
  "params": {
    "accountId": "account-1",
    "assets": [
      "btc"
    ]
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "accountId": "account-1",
    "network": "bitcoin:testnet4",
    "balances": [
      {
        "asset": "btc",
        "available": "1000000",
        "reserved": "100000",
        "precision": 11
      }
    ],
    "updatedAt": "2030-01-01T00:00:00Z"
  }
}
```
