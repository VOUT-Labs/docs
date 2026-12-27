---
title: ln_getInfo
description: Read Lightning capabilities and limits.
---

# ln_getInfo

Read Lightning capabilities and limits.

Final 1.4 (1.4.0) · required in lightning profile; optional otherwise · Specified since 1.1.0; extended in 1.2.0.

Requires connection and its own method grant. Returns supported assets, conservative per-payment bounds, custody model, request formats and feature support; never balances or holdings. any-supported-rgb means wallet-supported contracts, not arbitrary assets or permission to spend them. A lightning-profile wallet reports lightningAddress true. sessions true requires the complete optional session extension. serverSessions is present when the wallet offers DApp server sessions on this network.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| custody | "custodial" / "self-custodial" | Yes | — |
| supportedAssets | array of "btc" / string / "any-supported-rgb" | Yes | Unique items. |
| limits | array of object | Yes | — |
| limits[].asset | "btc" / string / "any-supported-rgb" | Yes | btc, an RGB contract ID, or any-supported-rgb for a conservative default ceiling; not a permission. |
| limits[].minAmount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| limits[].maxAmount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| invoiceFormats | array of undefined | Yes | Unique items. |
| invoiceFormats[].kind | "bolt11" / "rgb-lightning" | Yes | — |
| invoiceFormats[].format | string | Yes | bolt11 or a wallet-specific RGB request format identifier, such as vln1. Max length: 64. |
| lightningAddress | boolean | Yes | — |
| sessions | boolean | Yes | — |
| serverSessions | object | No | Present only when the wallet offers DApp server sessions (lightning-server profile) on this network. |
| serverSessions.endpoint | string | Yes | HTTPS server API endpoint for this network. Its authority is the host in signed request bytes. Pattern: ^https://[^\s/?#@]+/v1/rwp/server$. Max length: 2048. Format: uri. |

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
  "method": "ln_getInfo",
  "params": {
    "accountId": "account-1"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "network": "bitcoin:testnet4",
    "custody": "custodial",
    "supportedAssets": [
      "btc",
      "any-supported-rgb"
    ],
    "limits": [
      {
        "asset": "btc",
        "minAmount": "1",
        "maxAmount": "1000000000"
      },
      {
        "asset": "any-supported-rgb",
        "minAmount": "1",
        "maxAmount": "1000000"
      }
    ],
    "invoiceFormats": [
      {
        "kind": "bolt11",
        "format": "bolt11"
      },
      {
        "kind": "rgb-lightning",
        "format": "vln1"
      }
    ],
    "lightningAddress": true,
    "sessions": true
  }
}
```

### Lightning server wallet

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_getInfo",
  "params": {
    "accountId": "account-1"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "network": "bitcoin:testnet4",
    "custody": "custodial",
    "supportedAssets": [
      "btc",
      "any-supported-rgb"
    ],
    "limits": [
      {
        "asset": "btc",
        "minAmount": "1",
        "maxAmount": "1000000000"
      },
      {
        "asset": "any-supported-rgb",
        "minAmount": "1",
        "maxAmount": "1000000"
      }
    ],
    "invoiceFormats": [
      {
        "kind": "bolt11",
        "format": "bolt11"
      },
      {
        "kind": "rgb-lightning",
        "format": "vln1"
      }
    ],
    "lightningAddress": true,
    "sessions": true,
    "serverSessions": {
      "endpoint": "https://ln.example.com/v1/rwp/server"
    }
  }
}
```
