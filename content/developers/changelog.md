---
title: RGB Wallet Provider changelog
description: Track changes to the RGB Wallet Provider specification.
---

# RGB Wallet Provider changelog

## 1.4.0 · Agent payments · 2026-12-14

- The optional `agent-payments` profile adds [RWP-PAY/1](/developers/guides/agent-payments). An HTTP 402 challenge states the address, asset, price, reference and expiry. A paid retry includes the reference and operation ID.
- `ln_requestServerSession` accepts an optional `holder`. An agent requesting unrestricted payees must have per-transfer and daily net outflow limits for each payable asset. Existing DApp grants keep their semantics.
- Receiving services can look up a settled payment by reference within 30 days through the signed server API method [ln_findReceived](/developers/api/ln_findReceived).

## 1.3.1 — 2026-11-11

- Added the `payment.transferred` event to `ln_getEvents`: an address payment from one member address of an origin to another, made from that origin's own page, is delivered to the origin's projects with both member addresses (`from`, `address`), asset, amount, reference and memo. A DApp can verify a payment between its users, such as a referral transfer, without relaying it through its project address. Payments to the project address, server payouts and payments from another origin's page are unchanged. Event consumers must ignore unknown types. The provider methods and `wallet_getCapabilities` are unchanged.

## 1.3.0 — Final 1.3 — 2026-11-08

- Added one-step connect: optional `wallet_connect` parameters `signIn: { challenge }` (requires `wallet_signIn` in `permissions.methods`) and `address: true` (requires `ln_getAddress`). One native review covers the connection, the identity sign-in and the first address activation; approval returns the `wallet_signIn` and `ln_getAddress` results as `signIn` and `address` in the `Connection`, rejection performs none. A part whose method is not granted is skipped.
- Added `connectExtensions` to `Capabilities`, listing the `wallet_connect` extensions a wallet accepts. Requests without the new parameters are unchanged.

## 1.2.0 — Final 1.2 — 2026-10-24

- Added optional `wallet_signIn`: a BIP340 identity derived per exact origin, account and network at `m/1381453873'/coin'/account'/o0'..o3'`, the `RWP/sign-in/v1` tagged message digest, the `IdentitySignature` result with `format: "bip340-rwp-v1"` and derivation and signature test vectors.
- Added RWP addresses: bech32m `vra` (Mainnet) and `tvra` (Testnet4) addresses derived from the sign-in identity with a member or project role, an HRP registry, the `RWP-ADDRESS/1` activation signature, the `rwp:` payment URI and address vectors. `ln_getAddress` returns the member address on a page and the project address on the server API; `ln_payAddress` pays an address exactly once with a final `AddressPayment`. `ln_getPayment` also reads address payments.
- Added the `lightning-server` profile with DApp server sessions: `ln_requestServerSession` approves a session held by an Ed25519 key on the DApp backend and registers the project address; `ln_rotateServerKey` replaces that key; `ln_getEvents` returns the project's event stream (`payment.received`, `payment.sent`, `address.changed`, `session.changed`). The signed server API (`RWP1-Ed25519` over network, host, path, keyId, timestamp, nonce and body hash) is final, with discovery, per-key service rate limits, optional per-asset `limits`, `payees` (`origin`, `custodian`, `any`), lifecycle rules and published vectors.
- Added `ln_payAddress` and optional `payees` to `ln_requestSession` allowances.
- Added `ln_getInvoice` for prompt-free receive status of origin-created invoices, and optional `expectedAsset`, `expectedAmount` and `maxFee` on `ln_sendPayment`.
- Extended `LightningInfo` with `serverSessions.endpoint` and `LightningSession` with `holder`, `keyId`, `payees`, `originProof`, `limits`, `projectAddress` and `allowedIps`. Defined `ErrorData.reason` values for authentication, budget, limit, payee, address, funds and cursor failures; 4300 now covers every refusal before submission.
- Marked the remote-session transport final. Mobile deep-link and desktop QR transports keep security requirements without a wire format.

## 1.1.1 — RGB v0.12 format correction — 2026-10-20

- Corrected `RgbInvoice` to the opaque `contract:bc@…` / `contract:tb@…` wire format; require exact byte preservation and wallet-owned Mainnet/Testnet4 validation, with 4901 on mismatch.
- Replaced placeholder Contract IDs with canonical `contract:` BAID64 and applied that same schema to Lightning RGB assets. Discovery wildcards remain distinct from permissions and payment assets.
- Named the on-chain format capability `rgb-v0.12`; it is separate from Lightning `vln1`.
- Updated examples without adding or removing methods. Method introduction versions remain unchanged.

## 1.1.0 — Final 1.1 — 2026-10-20

- Added the Lightning conformance profile, asset/format discovery, Lightning Address payments, durable payment status and origin-scoped invoice events.
- Extended invoice creation and payment to supported RGB Lightning formats while preserving RWP 1.0 BTC request/result forms.
- Added optional Lightning balance access with separate explicit permission.
- Defined optional RWP-native delegated sessions: method allow-lists, per-asset budgets, per-payment caps, expiry, revocation and audit logs.
- Scheduled mobile, QR and custodial remote-session wire protocols for 1.2. Their security requirements are specified in 1.1.

## 1.0.0 — Final 1.0 — 2026-10-20

- Finalized the name RGB Wallet Provider (RWP), Core/RGB conformance tiers and fourteen methods.
- Licensed specification text under CC0-1.0 and code, schemas and examples under MIT.
- Defined public pull-request governance and semver, with breaking changes restricted to new majors.
- Added complete structured Bitcoin sign-in fields, exact optional-field serialization and server verification steps.
- Required BIP-322 simple for native SegWit/Taproot, with `smp` encoding; excluded legacy/P2SH addresses and other signature formats.
- Required durable request-to-operation bindings for at least 30 days from acceptance and longer while unresolved.
- Scheduled mobile deep-link and desktop QR wire profiles for 1.1; 1.0 contains security requirements only.
