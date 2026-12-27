---
title: Implement the wallet provider standard
description: Add discovery, scoped permissions, reviewed intents and durable RGB status to a wallet implementation.
---

# Implement the wallet provider standard

Implement RWP 1.3.0 against [OpenRPC](/wallet-provider/openrpc.json). VOUT is the reference implementation.

## 1. Select a conformance profile

| Profile | Required methods and events |
| --- | --- |
| Core | All five `wallet_*` methods; accountsChanged, networkChanged, disconnect |
| RGB | Core plus rgb_createInvoice, rgb_sendTransfer, rgb_getTransferStatus, rgb_getAssets and rgb_transferStatusChanged |
| Lightning | Core plus ln_getInfo, ln_sendPayment, ln_makeInvoice, ln_payLightningAddress, ln_getPayment, ln_paymentChanged and ln_invoicePaid |
| Lightning sessions | Optional complete group: ln_requestSession, ln_getSession, ln_revokeSession and ln_sessionChanged |
| Lightning server | Lightning and Lightning sessions plus ln_requestServerSession, ln_getInvoice, ln_getAddress, ln_payAddress, `ln_getInfo.serverSessions` and the signed [server API](/developers/server-api) with ln_rotateServerKey and ln_getEvents |
| Optional methods | wallet_signIn, each BTC method, rgb_watchAsset, ln_getInvoice and ln_getBalance; the `signIn` and `address` wallet_connect extensions, listed in `connectExtensions`; the RWP 1.0 Lightning methods can still be implemented independently without advertising the Lightning profile |

Return only implemented capabilities. Use `specVersion: "1.3.0"` and `apiMajor: 1`. RGB providers must report exact protocol versions, contract schemas, invoice formats and proof transports. Lightning providers must report supported assets, request formats, per-payment limits, custody and Lightning Address support through `ln_getInfo`, without balances. A `lightning-server` provider also returns `serverSessions.endpoint` and lists ln_requestServerSession, ln_getAddress and ln_payAddress, but not the server-only ln_rotateServerKey and ln_getEvents, in its injected capabilities. Do not infer cross-wallet compatibility from method names.

## 2. Announce an injected provider

```js
const info = Object.freeze({
  uuid: crypto.randomUUID(),
  name: "Example Wallet",
  icon: "data:image/png;base64,...", // Replace with a bounded valid image.
  rdns: "org.example.wallet"
});
const detail = Object.freeze({ info, provider });
const announce = () => window.dispatchEvent(
  new CustomEvent("rgbwallet:announceProvider", { detail })
);
window.addEventListener("rgbwallet:requestProvider", announce);
announce();
```

Use a new UUID for each document/provider instance and reuse it for announcements in that document. Expose `request`, `on` and `removeListener`; do not require a brand-specific global. Bound names to 64 characters and icon data to 64 KiB.

The native host must authenticate the top-level HTTPS origin and document independently of request JSON. Reject iframes, stale documents and page-supplied authorization. Freeze public metadata; it is not an authorization boundary.

## 3. Validate messages and grants

Use JSON-RPC 2.0 envelopes for wire requests and unwrap results/errors in the injected provider. Accept named parameters only. Reject batches, caller notifications, extra fields and reused session request IDs. IDs must match `[A-Za-z0-9._:-]{1,128}`.

Enforce a UTF-8 request cap of at most 16 KiB, at most 10 pending calls, bounded listeners and a 256 KiB response cap in the native boundary. Advertise lower request/pending limits. Do not truncate invoices or return partial asset lists.

Before connection, allow only capabilities, empty account reads and disconnection. On connect, review origin, accounts, requested methods and contract IDs. Return the actual grant, shared identically by every returned account. Do not union different account permissions. If you list `signIn` or `address` in `connectExtensions`, fold the sign-in review and the first address activation into this one review: one approval grants the connection and returns the `wallet_signIn` and `ln_getAddress` results in `signIn` and `address`; rejection performs none of them. Keep grants scoped to origin/account/network; use session consent unless the user explicitly chooses persistence.

`rgb_getAssets` exposes granted metadata only. Account addresses require explicit disclosure approval. Expose Lightning balances only through `ln_getBalance` with its separate explicit permission, including when delegated to a session. Keep general inventory, unrelated history, xpubs and consignments outside this API.

## 4. Review and bind each effect

Use native UI for new grants, invoice creation, asset import, signing and payments. Idempotent revocation, reads and replay of accepted operations need no fresh effect review. Delegated Lightning calls may skip individual review only within a natively approved session grant.

Before signing, bind the trusted review to the current scope and exact destination, contract, amount, expiry and fee. Keep network selection in the wallet. Protect retained RGB allocations during BTC input selection. Do not expose raw PSBT signing or weaken the signer for a dApp.

For invoice/payment/session-creation calls, atomically bind origin, account, network and `clientRequestId` to the immutable intent and durable operation before effects. Conflicting reuse fails -32602; accepted replay returns the same operation. After checking scope and matching the key/intent, return accepted replays before applying new-request expiry checks. Keep complete request-to-operation bindings for at least 30 days (2,592,000 seconds) from first durable acceptance and longer while unresolved. Revocation, restart and network changes do not shorten retention. Retain replay-rejection tombstones afterward so expiry never creates a new payment.

## 5. Expose recoverable status

RGB send/receive and Lightning send records must remain queryable by operation ID or original request ID under the original grant. Return -32004 for both missing and inaccessible operations. Do not use that error as proof of non-payment.

Track signed, broadcast, consignment-delivered, receiver-ACK and confirmed evidence independently. Proof delivery may precede broadcast. Increment a durable revision whenever evidence changes, including a reorg downgrade. Emit full snapshots only to the authorized scope and support polling after missed events.

For RGB, declare settled only after validated activation, matching positive ACK and current confirmation policy. Keep ambiguous outcomes unresolved. Never rebuild a payment automatically after an unknown broadcast or callback failure.

For Lightning, expose `pending`, `succeeded`, `failed` or `unknown` through `ln_getPayment` and `ln_paymentChanged`. Emit `ln_invoicePaid` and return `ln_getInvoice` snapshots only to the origin that created that invoice; a session reads only its own invoices. When `ln_sendPayment` carries `expectedAsset`, `expectedAmount` or `maxFee`, compare them with the decoded request and the fee before effects and fail with -32602 and `not_submitted` on a mismatch. Do not expose unrelated receipts or infer success from submission.

## 6. Enforce delegated Lightning sessions

Implement the complete optional session method/event group. Native approval binds the origin, account, network, allowed methods, exact asset budgets, per-payment caps, expiry and label. Granted limits must not exceed the request. Give each session separate credentials, enforce rate limits and provide immediate revocation and a user-visible audit log.

Atomically reserve budget before effects. Count every debit, including fees; a fee in another asset needs its own budget. Pending and unknown outcomes retain reservations. Daily, weekly and monthly windows start at 00:00 UTC on the day, Monday and first of the month respectively. Total budgets run from grant to expiry; unused amounts do not roll over.

Sessions may also allow `ln_payAddress`. Without `payees` they may pay only the project address of the session origin; with `payees` (at most four addresses) only those. Show each payee with your service's verdict in the review.

Reject exceeded session limits and disallowed payees with `4300`, reason `budget` or `payee`, and `outcome: "not_submitted"`; do not silently fall back to native payment review. Require explicit balance approval for `ln_getBalance`. Never spend an RGB asset absent from the exact granted budget. Revocation blocks new effects immediately and preserves accepted operations for recovery.

## 7. Derive sign-in identities

`wallet_signIn` signs with a key derived for the exact authenticated origin. Use hardened BIP32 from the wallet seed:

```text
m / 1381453873' / coin' / account' / o0' / o1' / o2' / o3'
```

`1381453873` is ASCII `RWP1`; `coin` is 0 for Mainnet and 1 for Testnet4; `account` is the wallet account index. Compute `taggedHash(tag, m) = SHA256(SHA256(tag) || SHA256(tag) || m)`. Take the first 16 bytes of `taggedHash("RWP/identity/v1", ASCII origin)` as four big-endian unsigned 32-bit integers and mask each with `0x7fffffff` to get `o0`..`o3`. The identity is the BIP340 x-only public key. Serialize the origin as `https://`, the lowercase host and a port only when it is not 443.

Sign `taggedHash("RWP/sign-in/v1", UTF-8 message)` with BIP340 and fresh 32-byte auxiliary randomness. Return lowercase hex `identity` and `signature` with `format: "bip340-rwp-v1"`. Build the message as for `btc_signMessage`, with the first line `{domain} wants you to sign in with your RWP identity:` followed by the identity.

Take the origin only from the native host. Require `domain` to equal its authority and `uri` to be same-origin; reject iframes and stale documents. Show native review on the first sign-in for an origin. Automatic sign-in is an explicit per-origin user setting, off by default, allowed only under a current gesture-gated grant on an unlocked wallet, with one pending request per document and at most 10 automatic sign-ins per origin per minute. `wallet_disconnect` clears it. Check your derivation against the vectors in [Sign in with a wallet](/developers/guides/sign-in#test-vectors). A wallet without a BIP32 seed may derive identities from another wallet secret; those identities are not portable to other wallets.

## 8. Serve DApp server sessions

A wallet whose Lightning authority runs on a service can offer `lightning-server`. `ln_requestServerSession` creates a session whose holder is an Ed25519 key on the DApp backend; the service then authenticates signed requests at its endpoint and acts for the project account.

1. Verify `proof` over the `RWP-SERVER-KEY/1` bytes before review. Record `originProof`: `browser` for injected requests; for link provisioning, `well-known` only when `https://{origin}/.well-known/rwp-server.json` lists the network and key. Fetch that file over HTTPS without redirects or credentials, with size and time bounds, and only from public addresses.
2. Require origin proof other than `none` for Mainnet sessions that can pay. Warn on Testnet4.
3. Show the origin and proof, the label as site-supplied text, the key fingerprint, account and network, the project address, permissions, limits, payee restriction and expiry. Require device authentication. Allow the user only to lower values; expiry at most 365 days (default 90).
4. Always grant `ln_getAddress`, `ln_getEvents`, `ln_getPayment` and `ln_getSession` (with `ln_getInfo`, `ln_revokeSession`, `ln_rotateServerKey`). Default `methods` to `ln_payAddress` and `ln_getBalance`; grant `ln_makeInvoice`, `ln_getInvoice`, `ln_sendPayment` and `ln_payLightningAddress` only when requested. Default `payees` to `origin`.
5. On approval, register the project address (role `project`) of the account at the origin with an activation signature, and return it as `projectAddress`. Keep it across key rotation.
6. Store only the public key and keyId (unique per network). Admit each request by strict header parsing, ±120 seconds on `ts`, signature verification over bytes built from your own network, host and path, and atomic single-use nonce storage for at least 600 seconds. Treat the session account as the request's `accountId`.
7. Inside the same atomic transaction as the debit, re-read the key, revocation, expiry and account state, then check the method, assets, `maxPerTransfer`, `maxNetOutflow` (payments out plus fees minus address payments received at the project address, per UTC day, week or month), `payees` and balance.
8. Rate-limit per key: 6,000 requests per minute by default, at most 60,000; a long-poll `ln_getEvents` counts once. Report both in discovery. Return -32005 with `retryAfterMs`.
9. Return `data.reason` values from the [server API errors](/developers/server-api#errors). Log every request in the user-visible audit log with its source address.
10. Support revocation from the wallet and through `ln_revokeSession`, extension by the user up to 30 days after expiry with the same key, `ln_rotateServerKey`, 30 days of read-only recovery after revocation or expiry, and closure when the user closes the account. Notify the user about new source addresses, key rotation and net outflow at 80% and 100% of a limit.

Publish the exact behavior through the discovery `GET` on the endpoint and test against [rwp-server-vectors.json](/wallet-provider/rwp-server-vectors.json).

## 9. Serve address payments

RWP addresses let pages pay a project and backends pay users within one wallet service. Implement them with the `lightning-server` profile.

1. Derive addresses as `bech32m(hrp, 0x00 || taggedHash("RWP/address/v1", role || identity)[0..20])`, with the `wallet_signIn` identity of the account at the origin, role `0x00` (member) or `0x01` (project), and HRP `vra` (Mainnet) or `tvra` (Testnet4). Check against [rwp-address-vectors.json](/wallet-provider/rwp-address-vectors.json).
2. Register an address with your service by signing, with the identity key and BIP340, `taggedHash("RWP/address/v1-activation", message)` over these LF-joined lines with no trailing LF: `RWP-ADDRESS/1`, the network, the origin and the address. The service recomputes the address from identity and role, verifies the signature and binds it to the account, origin and network. The page never sends this request.
3. `ln_getAddress` on the injected provider: on the first call for an origin, show "Let {origin} send you payments" and activate on approval (4001 on rejection). Later calls are silent. After the user deactivates the address, return it with `state: "inactive"` without a prompt. `wallet_disconnect` does not deactivate. Over the server API, return the project address.
4. `ln_payAddress`: decode and refuse before any debit, with `outcome: "not_submitted"`: 4901 for another network's HRP; -32602 for a malformed address, bad checksum, bad padding or version; 4300 `unknown_address`, `address_inactive`, `insufficient_funds`, `budget`, `limit` or `payee`. Show native review with your service's payee verdict unless a page allowance covers the payment.
5. Write the request binding, debit, credit and event rows in one atomic transaction, so each `(origin, accountId, network, clientRequestId)` pays once. Return the final `AddressPayment` (`state: "succeeded"`, `fee: "0"`); make it readable through `ln_getPayment`.
6. `ln_getEvents`: one ordered stream per project account, origin and network, shared by its server sessions. Emit `payment.received` and `payment.sent` for address payments, `address.changed` for member address activation and deactivation at the origin, and `session.changed` for session changes. Set `from` to the payer's member address only when the payment came from that origin's own page and that address is active. Retain 30 days; fail an older cursor with -32602 `cursor_expired`. Support `waitMs` up to 25,000 and `limit` up to 500.
7. Accept `rwp:{address}?asset=&amount=&reference=` links and QR codes only into native review; reject duplicate parameters.

## 10. Revoke scope safely

On account/network changes, revoke old grants before emitting new data. Emit `accountsChanged([])`, then `networkChanged` where applicable, then `disconnect`. Require reconnection. Preserve submitted operations within their original network and account.

For an explicitly disconnected origin, stop events and new requests. Revocation does not cancel signatures or broadcasts that may already exist.

## 11. Define remote transport profiles separately

| Transport | Required authenticated envelope |
| --- | --- |
| Mobile round trip | Version, session, origin, request ID/digest, single-use nonce, expiry, exact callback and RPC payload |
| Desktop QR session | Version, session, verified origin, peer identities, direction, sequence, message ID, expiry and RPC payload |
| DApp server session | `RWP1-Ed25519` signature over network, host, path, keyId, timestamp, nonce and body hash; see the [server API](/developers/server-api) |

A mobile callback must be signed by an authenticated session key or authenticated/encrypted under a nonce-bound session. Echoing a public nonce is insufficient. Verify exact same-origin HTTPS callbacks, reject redirects and consume each response once.

QR sessions require reviewed authenticated key exchange, forward secrecy, AEAD, directional keys, unique nonces, replay protection and ciphertext-only relay delivery. TLS to a relay is not end-to-end encryption. Authenticate the originating site independently; a URL field in a QR cannot establish it.

DApp server sessions are fully specified in [section 8](#8-serve-dapp-server-sessions). For mobile and QR transports RWP defines security requirements only: no URI or key encoding, cipher suite, canonical signing bytes, origin proof or relay protocol. Advertise only `injected` in `transports`. There is no wallet-specific relay dependency.

## 12. Validate conformance

Test these observable boundaries using disposable data:

1. Discovery before/after page load, several wallets, repeated announcements and hostile metadata.
2. Grant denial/subsets, navigation, account/network switches and ungranted-contract reads.
3. Exact amounts, unsupported invoices, wrong networks, expiry and review tampering.
4. Concurrent duplicates and process death before/after signing, broadcast and callback delivery.
5. Lost responses recovered by the same request key; replay with changed intent rejected.
6. Proof-before-broadcast, missing/negative ACK, missed events and reorg downgrades.
7. Sign-in byte reconstruction, domain mismatch, nonce replay and unsupported scripts.
8. Concurrent session budget reservations, period boundaries, unknown outcomes, fee accounting, expiry and immediate revocation.
9. Balance permission denial, unsupported RGB request formats, Lightning Address domain review and origin-filtered invoice events.
10. Sign-in identity vectors, exact-origin rejection (`www`, port, iframe, stale document), automatic sign-in limits and nonce replay.
11. Server-session signature vectors, stale timestamps, nonce reuse, wrong host or network, unknown and rotated keys, `allowedIps`, payee restriction, per-key rate limits, concurrent limit races, revocation during a request, recovery reads and account closure.
12. `ln_sendPayment` expected asset, amount and fee mismatches rejected before effects.
13. Address vectors, including invalid encodings; activation signature verification; `unknown_address`, `address_inactive`, `insufficient_funds`, `limit` and `payee` refusals with nothing debited; exact-once `ln_payAddress` under concurrent replay; `from` disclosure only for same-origin page payments.
14. Event stream order, at-least-once delivery, one event per settled address payment, cursor expiry, long-poll timeout and events written atomically with ledger entries.

Validate Mainnet and Testnet4 separately if both are supported. Schema checks establish shape consistency, not runtime interoperability or payment safety.
