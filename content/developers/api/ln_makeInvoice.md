---
title: ln_makeInvoice
description: Create a BTC or RGB Lightning payment request.
---

# ln_makeInvoice

Create a BTC or RGB Lightning payment request.

Final 1.4 (1.4.0) · required in lightning profile; optional otherwise · Specified since 1.0.0; extended in 1.1.0.

Pass either legacy amountMsat alone (BTC, exact 1.0 LightningInvoice result) or asset and amount (LightningInvoiceStatus result). Do not mix forms. BTC amounts are millisatoshis; RGB amounts use verified contract base units. Never round. Use an advertised format when selecting a decoder; unsupported assets, precision or expiry fail before effects.

Native review is required unless a granted session authorizes invoice creation. An invoice is not payment evidence. Subscribe to ln_invoicePaid; exact replay retrieves the original bytes and, in the new form, current receive status after missed events. The receiver backend must independently verify settlement.

Deduplication lasts at least 30 days and longer while unresolved.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted immutable intent key; at least 30-day deduplication. |
| amountMsat | string | No | Compatibility alias: BTC millisatoshis; mutually exclusive with asset/amount/format/sessionId. |
| memo | string | No | memo. |
| expiresAt | string | Yes | UTC expiry; preserve or reject. |
| asset | "btc" / string | No | btc or a full validated RGB Contract ID; Lightning Address payments support btc only. |
| amount | string | No | BTC millisatoshis or RGB contract base units. |
| format | string | No | Optional supported format identifier. Wallet chooses a supported format if omitted. |
| sessionId | string | No | Optional delegated authority, scoped to this origin/account/network. Omit for normal authorization. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| variant1.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| variant1.invoice | string | Yes | Complete BOLT11 BTC invoice. Wallet validates signature, network, amount and expiry. RWP 1.0 does not define RGB-over-Lightning invoices. Max length: 8192. |
| variant1.paymentHash | string | Yes | Pattern: ^[0-9a-f]{64}$. |
| variant1.amountMsat | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| variant1.expiresAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| variant2.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| variant2.kind | "bolt11" / "rgb-lightning" | Yes | — |
| variant2.format | string | Yes | Max length: 64. |
| variant2.invoice | string | Yes | Opaque amount-bearing request. Preserve exact bytes. kind and format select the decoder; on-chain contract:bc@ / contract:tb@ invoices are excluded. Max length: 8192. |
| variant2.asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| variant2.amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| variant2.expiresAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| variant2.state | "unpaid" / "paid" / "expired" | Yes | — |
| variant2.revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| variant2.updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| variant2.paymentHash | string | No | Payment hash supplied by the validated format; never infer or fabricate one from an opaque request. Pattern: ^[0-9a-f]{64}$. |
| variant2.paidAt | string | No | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |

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
  "method": "ln_makeInvoice",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "amountMsat": "100000",
    "memo": "Example payment",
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
    "invoice": "lntbEXAMPLE",
    "paymentHash": "0000000000000000000000000000000000000000000000000000000000000000",
    "amountMsat": "100000",
    "expiresAt": "2030-01-01T00:10:00Z"
  }
}
```

### RWP 1.1 invoice

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_makeInvoice",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "asset": "btc",
    "amount": "100000",
    "expiresAt": "2030-01-02T00:00:00Z"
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
    "state": "unpaid",
    "revision": 1,
    "updatedAt": "2030-01-01T00:00:00Z",
    "paymentHash": "0000000000000000000000000000000000000000000000000000000000000000"
  }
}
```
