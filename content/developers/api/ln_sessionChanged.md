---
title: ln_sessionChanged
description: Subscribe to ln_sessionChanged.
---

# ln_sessionChanged

Complete originating session snapshot after grant, usage/reservation changes, calendar rollover, expiry or revocation. Required with the session extension. Best effort delivery; poll ln_getSession after gaps.

Final 1.4 (1.4.0) · specified since 1.1.0.

## Parameters

The event listener receives this payload:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| sessionId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| label | string | Yes | Max length: 64. |
| methods | array of "ln_sendPayment" / "ln_payLightningAddress" / "ln_makeInvoice" / "ln_getPayment" / "ln_getBalance" / "ln_payAddress" / array of "ln_payAddress" / "ln_getBalance" / "ln_makeInvoice" / "ln_getInvoice" / "ln_sendPayment" / "ln_payLightningAddress" | Yes | — |
| budgets | array of object | Yes | — |
| budgets[].asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| budgets[].amount | string | Yes | Maximum total debit per window in this asset, including fees. Pattern: ^[1-9][0-9]*$. Max length: 78. |
| budgets[].period | "daily" / "weekly" / "monthly" / "total" | Yes | UTC calendar day/week/month, or the whole session lifetime. |
| budgets[].maxPaymentAmount | string | Yes | Maximum debit per payment in this asset, including fees; must not exceed amount. Pattern: ^[1-9][0-9]*$. Max length: 78. |
| budgets[].spent | string | Yes | Settled debits charged to this window. Pattern: ^(0&#124;[1-9][0-9]*)$. Max length: 78. |
| budgets[].reserved | string | Yes | Maximum debit held for pending or unknown operations, including carried reservations. Pattern: ^(0&#124;[1-9][0-9]*)$. Max length: 78. |
| budgets[].windowStart | string | Yes | Current budget window start, clipped to session creation. Pattern: Z$. Format: date-time. |
| budgets[].windowEnd | string | Yes | Current budget window end, clipped to session expiry. Pattern: Z$. Format: date-time. |
| createdAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| expiresAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| state | "active" / "expired" / "revoked" | Yes | — |
| revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| holder | "page" / "server" / object | No | Omitted or page for page sessions. A server session returns the requested holder object, or server for a request without holder. |
| keyId | string | No | k1_ followed by the first 32 characters of unpadded base64url(SHA-256(raw 32-byte public key)). Pattern: ^k1_[A-Za-z0-9_-]{32}$. |
| payees | "origin" / "custodian" / "any" / array of string | No | Server sessions: payee restriction. Page sessions: allowed ln_payAddress payees, when restricted. |
| originProof | "browser" / "well-known" / "none" | No | How the origin was bound to the key: browser (authenticated injected request), well-known (key listed at https://{origin}/.well-known/rwp-server.json) or none. |
| limits | array of object | No | Server sessions: granted per-asset limits. Absent or empty: no limit beyond the account balance. |
| limits[].asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| limits[].maxPerTransfer | string | No | Maximum debit of one payment in this asset, including fees. Pattern: ^[1-9][0-9]*$. Max length: 78. |
| limits[].maxNetOutflow | object | No | — |
| limits[].maxNetOutflow.amount | string | Yes | Maximum of payments out plus fees minus address payments received at the project address, per window. Pattern: ^[1-9][0-9]*$. Max length: 78. |
| limits[].maxNetOutflow.period | "day" / "week" / "month" | Yes | UTC calendar day, week (from Monday) or month. |
| projectAddress | string | No | Server sessions: the project address of the session origin; stable across key rotation. |
| allowedIps | array of string | No | Optional source address allow-list for server requests; omitted allows any address. Unique items. |

## Returns

Events are notifications; no response is sent. `provider.on` returns the provider.

## Errors

Unsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.

## Example notification

```json
{
  "jsonrpc": "2.0",
  "method": "ln_sessionChanged",
  "params": {
    "sessionId": "session-1",
    "clientRequestId": "request-1",
    "accountId": "account-1",
    "network": "bitcoin:testnet4",
    "label": "Quick play",
    "methods": [
      "ln_sendPayment",
      "ln_getPayment"
    ],
    "budgets": [
      {
        "asset": "btc",
        "amount": "1000000",
        "period": "daily",
        "maxPaymentAmount": "100000",
        "spent": "0",
        "reserved": "0",
        "windowStart": "2030-01-01T00:00:00Z",
        "windowEnd": "2030-01-02T00:00:00Z"
      }
    ],
    "createdAt": "2030-01-01T00:00:00Z",
    "expiresAt": "2030-01-02T00:00:00Z",
    "state": "active",
    "revision": 1,
    "updatedAt": "2030-01-01T00:00:00Z"
  }
}
```
