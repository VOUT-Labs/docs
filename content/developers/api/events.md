---
title: Events and errors
description: Subscribe to provider events and handle RPC errors.
---

# Events and errors

```js
provider.on("rgb_transferStatusChanged", onStatus);
// On cleanup:
provider.removeListener("rgb_transferStatusChanged", onStatus);
```

Subscribe before submitting a request. Poll after reconnecting; events can be missed.

## accountsChanged

Full current granted account list; [] on revocation. No ungranted address data.

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| [].id | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| [].network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| [].bitcoinAddress | string | No | Max length: 256. |

## networkChanged

Wallet-selected new network. Clear old grants and account data before notifying; require a fresh connect. Never reuse a permission across networks.

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| result | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |

## disconnect

Connection or permissions ended; pending monetary effects remain owned by the wallet.

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| code | integer | Yes | — |
| message | string | Yes | Max length: 512. |

## rgb_transferStatusChanged

Full status snapshot for this origin and granted account/contract only. Optional delivery is lossy; RGB-profile wallets must implement this event and the polling method. Revisions increase per operation, not per connection; poll after reconnect.

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| direction | "send" / "receive" | Yes | — |
| state | "pending" / "settled" / "failed" / "unknown" | Yes | — |
| stage | "pending" / "signed" / "broadcast" / "consignment_delivered" / "recipient_acknowledged" / "confirmed" | Yes | — |
| milestones | object | Yes | Independent current evidence, not a total order. False means not currently established. Reorgs can clear confirmed; unknown evidence must not be promoted to true. |
| milestones.signed | boolean | Yes | — |
| milestones.broadcast | boolean | Yes | — |
| milestones.consignmentDelivered | boolean | Yes | — |
| milestones.recipientAcknowledged | boolean | Yes | — |
| milestones.confirmed | boolean | Yes | — |
| confirmations | integer | Yes | Minimum: 0. |
| requiredConfirmations | integer | Yes | Minimum: 1. |
| revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| txid | string | No | Pattern: ^[0-9a-f]{64}$. |
| reason | string | No | Max length: 128. |

## ln_paymentChanged

Complete outgoing payment snapshot for this origin/account/network only. Required in the lightning profile. Ignore older revisions and poll ln_getPayment after gaps. Current method and asset grants are required; revocation stops delivery.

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

## ln_invoicePaid

Paid receive snapshot for an invoice this origin created through ln_makeInvoice, including legacy requests. Required in the lightning profile. No other origins invoices. Events may repeat or be missed; deduplicate operation/revision and independently verify on the receiver backend. Replay the new invoice request to recover receive status.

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

## ln_sessionChanged

Complete originating session snapshot after grant, usage/reservation changes, calendar rollover, expiry or revocation. Required with the session extension. Best effort delivery; poll ln_getSession after gaps.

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

## RPC error object

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| code | 4001 / 4100 / 4200 / 4900 / 4901 / -32602 / -32002 / -32005 / -32000 / -32004 / 4300 | Yes | — |
| message | string | Yes | Max length: 512. |
| data | object | No | — |
| data.reason | string | No | Machine-readable refinement of code. Defined values: 4100 unknown_key, bad_signature, stale_timestamp, nonce_reused, revoked, expired, ip_not_allowed, account_closed; 4300 budget, limit, payee, unknown_address, address_inactive, insufficient_funds; -32602 cursor_expired, invalid_holder, agent_limits_required. Handle unknown values by code; never parse message text. Max length: 128. |
| data.operationId | string | No | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| data.clientRequestId | string | No | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| data.outcome | "not_submitted" / "unknown" | No | — |
| data.retryAfterMs | integer | No | Minimum: 0. |

## Error codes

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
| -32004 | Operation not found in this permission scope |
| 4300 | Payment refused before submission; see data.reason |

Use `code` and `data.outcome`, not message text. `not_submitted` requires durable evidence that no irreversible effect occurred. Otherwise treat the outcome as `unknown`. Missing/inaccessible operation errors do not prove non-payment.

JSON-RPC framing errors (-32700, -32600, -32601, -32603) apply at a wire decoder. Injected unsupported methods use 4200.
