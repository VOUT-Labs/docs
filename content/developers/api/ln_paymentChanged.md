---
title: ln_paymentChanged
description: Subscribe to ln_paymentChanged.
---

# ln_paymentChanged

Complete outgoing payment snapshot for this origin/account/network only. Required in the lightning profile. Ignore older revisions and poll ln_getPayment after gaps. Current method and asset grants are required; revocation stops delivery.

Final 1.4 (1.4.0) · specified since 1.1.0.

## Parameters

The event listener receives this payload:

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

## Returns

Events are notifications; no response is sent. `provider.on` returns the provider.

## Errors

Unsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.

## Example notification

```json
{
  "jsonrpc": "2.0",
  "method": "ln_paymentChanged",
  "params": {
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
