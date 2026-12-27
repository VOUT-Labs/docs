---
title: ln_requestSession
description: Request a bounded Lightning session.
---

# ln_requestSession

Request a bounded Lightning session.

Final 1.4 (1.4.0) · required when session extension is offered; optional otherwise · Specified since 1.1.0; extended in 1.2.0.

Optional extension: implementing this method requires ln_getSession, ln_revokeSession and ln_sessionChanged. Always require native review of origin, account/network, label, method allow-list, explicit assets, budgets, caps and expiry. Grant only a subset, lower amounts/caps or earlier expiry; never broader authority. Return actual limits.

A separate explicit balance decision is required for ln_getBalance. One budget per asset; no wildcard assets. Sending, including ln_payAddress, requires at least one budget. Read/invoice-only sessions may have none. maxPaymentAmount must not exceed amount. Daily/weekly/monthly use UTC calendar windows; total uses session lifetime.

Accepted replay returns the same session without extending or reactivating it; retain bindings at least 30 days. Uses the same atomic origin/account/network/clientRequestId binding, conflict rejection and tombstones as payments. Retain active sessions and their binding through expiry/revocation and all unresolved operations, even beyond 30 days.

A session may also allow ln_payAddress. payees lists up to four RWP addresses it may pay; without payees it may pay only the project address of the session origin. The review shows each payee with the wallet service's verdict, such as the project address of the origin.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted immutable intent key; at least 30-day deduplication. |
| label | string | Yes | User-visible session label; untrusted display text, not wallet identity. |
| methods | array of "ln_sendPayment" / "ln_payLightningAddress" / "ln_makeInvoice" / "ln_getPayment" / "ln_getBalance" / "ln_payAddress" | Yes | Requested delegated methods; the wallet returns the actual allowed subset. |
| budgets | array of object | Yes | One explicit budget per asset. No duplicates or wildcard assets; send sessions require at least one. |
| expiresAt | string | Yes | UTC expiry; preserve or reject. |
| payees | array of string | No | Addresses ln_payAddress may pay; default only the origin's project address. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

budgets fields:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| budgets[].asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| budgets[].amount | string | Yes | Maximum total debit per window in this asset, including fees. Pattern: ^[1-9][0-9]*$. Max length: 78. |
| budgets[].period | "daily" / "weekly" / "monthly" / "total" | Yes | UTC calendar day/week/month, or the whole session lifetime. |
| budgets[].maxPaymentAmount | string | Yes | Maximum debit per payment in this asset, including fees; must not exceed amount. Pattern: ^[1-9][0-9]*$. Max length: 78. |

## Returns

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

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_requestSession",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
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
        "maxPaymentAmount": "100000"
      }
    ],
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

### Quick-play allowance

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_requestSession",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "allowance-1",
    "label": "Quick play",
    "methods": [
      "ln_payAddress",
      "ln_getPayment"
    ],
    "budgets": [
      {
        "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
        "amount": "100000000000",
        "period": "daily",
        "maxPaymentAmount": "10000000000"
      }
    ],
    "expiresAt": "2030-01-02T00:00:00Z",
    "payees": [
      "tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv"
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
    "sessionId": "session-3",
    "clientRequestId": "allowance-1",
    "accountId": "account-1",
    "network": "bitcoin:testnet4",
    "label": "Quick play",
    "methods": [
      "ln_payAddress",
      "ln_getPayment"
    ],
    "budgets": [
      {
        "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
        "amount": "100000000000",
        "period": "daily",
        "maxPaymentAmount": "10000000000",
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
    "updatedAt": "2030-01-01T00:00:00Z",
    "payees": [
      "tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv"
    ]
  }
}
```
