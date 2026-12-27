---
title: ln_invoicePaid
description: Subscribe to ln_invoicePaid.
---

# ln_invoicePaid

Paid receive snapshot for an invoice this origin created through ln_makeInvoice, including legacy requests. Required in the lightning profile. No other origins invoices. Events may repeat or be missed; deduplicate operation/revision and independently verify on the receiver backend. Replay the new invoice request to recover receive status.

Final 1.4 (1.4.0) · specified since 1.1.0.

## Parameters

The event listener receives this payload:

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
| state | "paid" | Yes | — |
| revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| paymentHash | string | No | Payment hash supplied by the validated format; never infer or fabricate one from an opaque request. Pattern: ^[0-9a-f]{64}$. |
| paidAt | string | No | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |

## Returns

Events are notifications; no response is sent. `provider.on` returns the provider.

## Errors

Unsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.

## Example notification

```json
{
  "jsonrpc": "2.0",
  "method": "ln_invoicePaid",
  "params": {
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
