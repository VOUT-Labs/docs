---
title: rgb_watchAsset
description: Ask the wallet to import and watch a contract.
---

# rgb_watchAsset

Ask the wallet to import and watch a contract.

Final 1.4 (1.4.0) · optional — rgb · Specified since 1.0.0.

Native review must show the full contract ID and validated metadata. The wallet retrieves and validates contract data through its own supported mechanism. A ticker or website metadata cannot establish identity. Returns the verified asset only after the user approves import and disclosure for this origin; adds that contract to the grant. Does not imply funds or issuance.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| contractId | string | Yes | Full validated RGB contract ID. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| contractId | string | Yes | Canonical RGB v0.12 Contract ID: contract: followed by grouped BAID64 (8-7-7-7-7-7; alphabet A-Z, a-z, 0-9, _ and ~). The wallet MUST decode it and require canonical re-encoding to match; schema shape alone is insufficient. Never a ticker, rgb: placeholder, invoice or wrapped asset ID. Pattern: ^contract:[A-Za-z0-9_~]{8}(?:-[A-Za-z0-9_~]{7}){5}$. Max length: 192. |
| precision | integer | Yes | Minimum: 0. Maximum: 255. |
| name | string | No | Max length: 128. |
| ticker | string | No | Max length: 32. |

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
  "method": "rgb_watchAsset",
  "params": {
    "accountId": "account-1",
    "contractId": "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "contractId": "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw",
    "precision": 2
  }
}
```
