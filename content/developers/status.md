---
title: Versions and roadmap
description: Select an RWP specification version and check compatibility between releases.
---

# Versions and roadmap

## Select a released version

| Version | Date | Specification changes |
| --- | --- | --- |
| 1.0.0 | 2026-10-20 | Core and RGB profiles, Bitcoin sign-in, optional BTC Lightning methods and durable request deduplication |
| 1.1.0 | 2026-10-20 | Lightning profile, RGB Lightning requests, Lightning Address payments, payment events, optional balances and delegated sessions |
| 1.1.1 | 2026-10-20 | RGB v0.12 invoice-format and canonical Contract ID corrections; no added or removed methods |
| 1.2.0 | 2026-10-24 | Per-site sign-in identity, RWP address payments, DApp server sessions with a signed server API and event stream, invoice status reads and bound payment checks |
| 1.3.0 | 2026-11-08 | One-step connect: sign-in and the member address in the `wallet_connect` review, advertised by `connectExtensions` |
| 1.3.1 | 2026-11-11 | Member transfers in the project event stream |
| 1.4.0 | 2026-12-14 | Optional agent payments, HTTP 402 challenges and receipt lookup |

Use the [API reference](/developers/api) and [OpenRPC schemas](/wallet-provider/openrpc.json) for version 1.4.0. Each method lists its conformance requirement and introduction version. See the [changelog](/developers/changelog) for details.

## Preserve compatibility

Check `apiMajor` and individual capabilities instead of requiring an exact `specVersion`. Core and RGB conformance requirements remain unchanged across these releases.

`ln_sendPayment` without `kind` keeps the RWP 1.0 BTC request and result format. `ln_makeInvoice` with `amountMsat` remains BTC-only. Detect the `lightning` profile and new methods before using 1.1 features.

Version 1.1.1 uses opaque `contract:bc@…` / `contract:tb@…` RGB v0.12 invoices and canonical `contract:` BAID64 Contract IDs. Preserve invoice bytes and let the wallet validate the network. The correction changes neither request field layouts nor method introduction versions.

Version 1.2.0 adds only optional methods, fields and profiles. Detect `wallet_signIn`, `ln_getInvoice`, `ln_getAddress`, `ln_payAddress` and the `lightning-server` profile individually. They apply to Mainnet and Testnet4 alike; capabilities describe the wallet's active network, so detect them on that network. New `ln_sendPayment` fields require `kind`, so 1.0 requests are unchanged. Session snapshots can carry new server-session fields; ignore fields you do not use. `ln_getPayment` can return an `AddressPayment`. On the server API the key implies the account, so requests omit `accountId`.

Version 1.3.0 adds only optional `wallet_connect` parameters, optional `Connection` fields and `connectExtensions`. Send `signIn` or `address` only when `connectExtensions` lists it; earlier wallets reject the parameters with -32602. Without them, `wallet_connect` is unchanged.

Version 1.4.0 adds the optional [agent-payments profile](/developers/guides/agent-payments). Detect it on the current network before requesting an agent session. The receiving service checks server discovery for `ln_findReceived`.

## Transports

| Transport | Status in 1.4.0 |
| --- | --- |
| Injected provider | Final wire contract |
| DApp server API | Final wire contract: [server API](/developers/server-api) |
| Mobile deep link, desktop QR | Security requirements only; no wire format |

## Plan for extensions

| Area | Scope |
| --- | --- |
| Remote transports | Mobile deep-link and desktop QR wire formats |
| Offers | Structured swap offers with exact asset quantities, payment terms and native review |

Structured swap offers have no method contract yet. Generic raw PSBT signing remains excluded from v1.

Specification versions follow semver. Breaking changes require a new major version; compatible additions use a minor version, and corrections use a patch version.
