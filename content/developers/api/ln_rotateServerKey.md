---
title: ln_rotateServerKey
description: Replace the key of a server session.
---

# ln_rotateServerKey

Replace the key of a server session.

Final 1.4 (1.4.0) · required in lightning-server profile; server API only · Specified since 1.2.0.

Server API only. Replace the Ed25519 key of the session bound to the signing key; the request is signed by the current key. proof is the new key's signature over the RWP-SERVER-KEY/1 bytes with the session network, origin and accountId, this clientRequestId and the new publicKey. A key already registered fails with -32602. On success the old key stops authenticating immediately. The session keeps its ID, limits, usage, expiry and project address; the result carries the new keyId. The wallet records the rotation in the audit log and notifies the user. A revoked or expired session cannot rotate (4100).

Exact replay of the same clientRequestId and publicKey, signed by the new key, returns the same session. After a lost response, retry signed by the new key; 4100 with reason unknown_key means the rotation did not happen, so retry signed by the current key.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted immutable intent key; at least 30-day deduplication. |
| publicKey | string | Yes | New Ed25519 public key. |
| proof | string | Yes | New key signature over the RWP-SERVER-KEY/1 proof bytes. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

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
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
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
  "method": "ln_rotateServerKey",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "rotate-1",
    "publicKey": "PUAXw-hDiVqStwqnTRt-vJyYLM8uxJaMwM1V8Sr0Zgw",
    "proof": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "sessionId": "session-2",
    "clientRequestId": "request-1",
    "accountId": "account-1",
    "network": "bitcoin:testnet4",
    "label": "Example game server",
    "methods": [
      "ln_payAddress",
      "ln_getBalance"
    ],
    "budgets": [],
    "createdAt": "2030-01-01T00:00:00Z",
    "expiresAt": "2030-04-01T00:00:00Z",
    "state": "active",
    "revision": 2,
    "updatedAt": "2030-02-01T00:00:00Z",
    "holder": "server",
    "keyId": "k1_OfcT0KZEJT8EUpQhufUbmwiXnQgpWVnE",
    "payees": "origin",
    "originProof": "browser",
    "limits": [
      {
        "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
        "maxPerTransfer": "100000000000",
        "maxNetOutflow": {
          "amount": "1000000000000",
          "period": "day"
        }
      }
    ],
    "projectAddress": "tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv"
  }
}
```
