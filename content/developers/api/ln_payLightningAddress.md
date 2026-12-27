---
title: ln_payLightningAddress
description: Pay a Lightning Address.
---

# ln_payLightningAddress

Pay a Lightning Address.

Final 1.4 (1.4.0) · required in lightning profile; optional otherwise · Specified since 1.1.0.

Resolve name@domain using LUD-16 and LNURL-pay in the wallet. This version supports BTC only: amount is exact millisatoshis. Validate HTTPS, endpoint policy, bounds, comment allowance, metadata hash, BOLT11 amount, expiry and wallet network. Show the canonical payee domain, amount, fees and custody in native review unless a valid session authorizes the payment.

Do not reinterpret a Bitcoin address or @username as a Lightning Address. Bind the resolved invoice to the durable operation before submission; replay must never resolve and pay a new invoice. Limit failure 4300 has outcome not_submitted. Recovery uses ln_getPayment.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted immutable intent key; at least 30-day deduplication. |
| address | string | Yes | LUD-16 name@domain; no scheme, credentials, path or port. |
| asset | "btc" | Yes | btc or a full validated RGB Contract ID; Lightning Address payments support btc only. |
| amount | string | Yes | Exact positive amount: millisatoshis for BTC, contract base units for RGB. |
| comment | string | No | Must fit the receiver-advertised comment allowance; reject rather than truncate. |
| sessionId | string | No | Optional delegated authority, scoped to this origin/account/network. Omit for normal authorization. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| state | "pending" / "succeeded" / "failed" / "unknown" | Yes | — |
| revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| paymentHash | string | No | Payment hash supplied by the validated format; never infer or fabricate one from an opaque request. Pattern: ^[0-9a-f]{64}$. |
| preimage | string | No | BTC only, present only after succeeded. Pattern: ^[0-9a-f]{64}$. |
| sessionId | string | No | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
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
| -32005 | Request limit exceeded |
| -32000 | Wallet error; outcome may be unknown |
| -32002 | Request already pending or wallet busy |
| 4300 | Payment refused before submission; see data.reason |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_payLightningAddress",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "address": "alice@example.com",
    "asset": "btc",
    "amount": "100000"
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
    "asset": "btc",
    "amount": "100000",
    "state": "pending",
    "revision": 1,
    "updatedAt": "2030-01-01T00:00:00Z"
  }
}
```
