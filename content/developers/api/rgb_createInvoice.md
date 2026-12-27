---
title: rgb_createInvoice
description: Create a durable receive invoice.
---

# rgb_createInvoice

Create a durable receive invoice.

Final 1.4 (1.4.0) · required — rgb · Specified since 1.0.0.

Requires the contract grant, method permission and native review. Wallet validates contract metadata and creates an RGB URI and a durable receive operation. Omitted amount requests an open-amount invoice only if the RGB profile supports it; otherwise 4200. Expiry is required, must be in the future, and must be preserved exactly or rejected. Creation never proves receipt. Durable request bindings are retained for at least 30 days from first acceptance and longer while unresolved; accepted replay returns the same operation. RGB v0.12 invoices use contract:bc@ for Mainnet and contract:tb@ with wallet-owned Testnet4 validation. Preserve every byte and reject cross-network requests with 4901; neither a prefix substitution nor page-selected network is allowed.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted unique intent key; reuse only for the same operation. |
| contractId | string | Yes | Full validated RGB contract ID. |
| amount | string | No | Exact positive integer RGB base units; omit only for a supported open-amount invoice. |
| expiresAt | string | Yes | Requested expiry; wallet must preserve it or reject. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| invoice | string | Yes | Opaque complete RGB v0.12 invoice, preserved byte-for-byte. contract:bc@ is Mainnet; contract:tb@ is the test-chain form and requires wallet-owned Testnet4 validation (the prefix alone does not distinguish other test chains). Reject cross-network requests with 4901 before effects. Do not trim, normalize, decode/re-encode or replace its prefix. The wallet validates the full contract, beneficiary, amount, expiry and transport; this schema checks only the wire shape. Pattern: ^contract:(bc&#124;tb)@[^\s\u0000-\u001f\u007f]+$. Max length: 8192. |
| asset | object | Yes | — |
| asset.contractId | string | Yes | Canonical RGB v0.12 Contract ID: contract: followed by grouped BAID64 (8-7-7-7-7-7; alphabet A-Z, a-z, 0-9, _ and ~). The wallet MUST decode it and require canonical re-encoding to match; schema shape alone is insufficient. Never a ticker, rgb: placeholder, invoice or wrapped asset ID. Pattern: ^contract:[A-Za-z0-9_~]{8}(?:-[A-Za-z0-9_~]{7}){5}$. Max length: 192. |
| asset.precision | integer | Yes | Minimum: 0. Maximum: 255. |
| asset.name | string | No | Max length: 128. |
| asset.ticker | string | No | Max length: 32. |
| amount | string | No | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| expiresAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |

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
  "method": "rgb_createInvoice",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "contractId": "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw",
    "amount": "100",
    "expiresAt": "2030-01-01T00:10:00Z"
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
    "invoice": "contract:tb@qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw/100@at:5WIb5EMY-RCLbO3Wq-hGdddRP4-IeCQzP1y-S5H_UKzd-ViYmlA/?expiry=2030-01-01T00:10:00+00:00&vout-network=testnet4&vout-min-confirmations=1",
    "asset": {
      "contractId": "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw",
      "precision": 2
    },
    "amount": "100",
    "expiresAt": "2030-01-01T00:10:00Z"
  }
}
```

### Mainnet RGB v0.12 shape

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "rgb_createInvoice",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "contractId": "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw",
    "amount": "100",
    "expiresAt": "2030-01-01T00:10:00Z"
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
    "network": "bitcoin:mainnet",
    "invoice": "contract:bc@qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw/100@at:5WIb5EMY-RCLbO3Wq-hGdddRP4-IeCQzP1y-S5H_UKzd-ViYmlA/?expiry=2030-01-01T00:10:00+00:00&vout-network=mainnet&vout-min-confirmations=1",
    "asset": {
      "contractId": "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw",
      "precision": 2
    },
    "amount": "100",
    "expiresAt": "2030-01-01T00:10:00Z"
  }
}
```
