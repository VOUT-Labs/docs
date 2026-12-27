---
title: ln_requestServerSession
description: Request a DApp or agent server session.
---

# ln_requestServerSession

Request a DApp or agent server session.

Final 1.4 (1.4.0) · required in lightning-server profile; optional otherwise · Specified since 1.2.0; extended in 1.4.0.

Ask the user to approve a DApp server session: a delegated session whose holder is an Ed25519 key on the project's backend instead of this page. The page never receives a credential; the backend signs each server API request with its key. Requires a user gesture and native review of the authenticated origin and its proof, the label (shown as site-supplied text), the key fingerprint, account and network, methods, optional per-asset limits, payee restriction and expiry. The user may only lower requested values. Return the actual grant, including projectAddress.

proof is the key's signature over the RWP-SERVER-KEY/1 bytes for this network, origin, accountId, clientRequestId and publicKey; a missing or invalid proof, or a key already registered, fails with -32602. Sessions requested through the injected provider record originProof browser. On Mainnet, a session that can pay (ln_payAddress, ln_sendPayment or ln_payLightningAddress) requires an origin proof other than none.

ln_getAddress, ln_getEvents, ln_getPayment and ln_getSession are always granted, with ln_getInfo, ln_revokeSession and ln_rotateServerKey. methods defaults to ln_payAddress and ln_getBalance; ln_makeInvoice, ln_getInvoice, ln_sendPayment and ln_payLightningAddress are advanced and granted only when requested. Limits are optional for a DApp. payees defaults to origin and expiry to 90 days after approval (maximum 365 days). Approval registers the project address of the origin for this account. Accepted replay returns the same session without extending or reactivating it, with the same binding, conflict and retention rules as ln_requestSession.

With the agent-payments profile, holder.kind agent identifies a delegated agent. Show its supplied name and homepage separately from the origin. Keep ln_sendPayment off until explicitly enabled. For an agent with payees any, each payable asset requires maxPerTransfer and maxNetOutflow with period day. Reject missing limits before approval with -32602 agent_limits_required and malformed holder data with -32602 invalid_holder.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted immutable intent key; at least 30-day deduplication. |
| label | string | Yes | User-visible service label; untrusted display text, not wallet identity. |
| publicKey | string | Yes | Server Ed25519 public key that will sign server API requests. |
| proof | string | Yes | Key signature over the RWP-SERVER-KEY/1 proof bytes. |
| methods | array of "ln_payAddress" / "ln_getBalance" / "ln_makeInvoice" / "ln_getInvoice" / "ln_sendPayment" / "ln_payLightningAddress" | No | Requested grantable methods. Default ln_payAddress and ln_getBalance. |
| limits | array of object | No | Optional per-asset limits: maxPerTransfer and maxNetOutflow per day, week or month. |
| payees | "origin" / "custodian" / "any" | No | Payee restriction. Default origin. |
| expiresAt | string | No | UTC expiry; default 90 days after approval, maximum 365 days. Preserve or reject. |
| allowedIps | array of string | No | Optional source address allow-list, at most 8 CIDR ranges. |
| holder | object | No | Optional in the agent-payments profile. Omission keeps DApp behavior. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

limits fields:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| limits[].asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| limits[].maxPerTransfer | string | No | Maximum debit of one payment in this asset, including fees. Pattern: ^[1-9][0-9]*$. Max length: 78. |
| limits[].maxNetOutflow | object | No | — |
| limits[].maxNetOutflow.amount | string | Yes | Maximum of payments out plus fees minus address payments received at the project address, per window. Pattern: ^[1-9][0-9]*$. Max length: 78. |
| limits[].maxNetOutflow.period | "day" / "week" / "month" | Yes | UTC calendar day, week (from Monday) or month. |

holder fields:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| holder.kind | "dapp" / "agent" | Yes | — |
| holder.name | string | No | Pattern: ^(?!\s*$)[^\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+$. Max length: 64. |
| holder.homepage | string | No | Pattern: ^https://[A-Za-z0-9.-]+(?::[0-9]{1,5})?(?:[/?#][^\s\\]*)?$. Max length: 2048. Format: uri. |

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
  "method": "ln_requestServerSession",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "label": "Example game server",
    "publicKey": "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo",
    "proof": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "methods": [
      "ln_payAddress",
      "ln_getBalance"
    ],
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
    "payees": "origin",
    "expiresAt": "2030-04-01T00:00:00Z"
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
    "revision": 1,
    "updatedAt": "2030-01-01T00:00:00Z",
    "holder": "server",
    "keyId": "k1_If4x36FUomFia_hUBG_SJxt77UtqvkWq",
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
