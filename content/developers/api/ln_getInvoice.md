---
title: ln_getInvoice
description: Read the receive status of a Lightning invoice.
---

# ln_getInvoice

Read the receive status of a Lightning invoice.

Final 1.4 (1.4.0) · required in lightning-server profile; optional otherwise · Specified since 1.2.0.

Read the current status of an invoice created through ln_makeInvoice by the same origin, account and network. Select exactly one operationId or original clientRequestId. Prompt-free and read-only; requires the current method grant and, for RGB, the contract grant. A session reads only invoices it created. Missing and inaccessible invoices both return -32004; neither proves non-payment. Invoices created in the legacy amountMsat form are returned as LightningInvoiceStatus with kind bolt11.

Over the server API the result is the receiving service's own authenticated record for the DApp server. A result read in a browser remains untrusted input to your backend. Poll with backoff and ignore older revisions.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| operationId | string | No | Invoice operation identifier; mutually exclusive with clientRequestId. |
| clientRequestId | string | No | Persisted immutable intent key; at least 30-day deduplication. |
| sessionId | string | No | Optional delegated authority, scoped to this origin/account/network. Omit for normal authorization. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| kind | "bolt11" / "rgb-lightning" | Yes | — |
| format | string | Yes | Max length: 64. |
| invoice | string | Yes | Opaque amount-bearing request. Preserve exact bytes. kind and format select the decoder; on-chain contract:bc@ / contract:tb@ invoices are excluded. Max length: 8192. |
| asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| expiresAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| state | "unpaid" / "paid" / "expired" | Yes | — |
| revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| paymentHash | string | No | Payment hash supplied by the validated format; never infer or fabricate one from an opaque request. Pattern: ^[0-9a-f]{64}$. |
| paidAt | string | No | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |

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
| -32004 | Operation not found in this permission scope |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_getInvoice",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1"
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
    "clientRequestId": "request-1",
    "operationId": "invoice-1",
    "network": "bitcoin:testnet4",
    "kind": "bolt11",
    "format": "bolt11",
    "invoice": "lntbEXAMPLE",
    "asset": "btc",
    "amount": "100000",
    "expiresAt": "2030-01-02T00:00:00Z",
    "state": "paid",
    "revision": 2,
    "updatedAt": "2030-01-01T00:01:00Z",
    "paymentHash": "0000000000000000000000000000000000000000000000000000000000000000",
    "paidAt": "2030-01-01T00:01:00Z"
  }
}
```
