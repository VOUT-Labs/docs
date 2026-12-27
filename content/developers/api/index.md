---
title: RGB Wallet Provider API reference
description: RWP 1.4 method, event and error contracts generated from OpenRPC 1.3.
---

# RGB Wallet Provider API reference

RGB Wallet Provider (RWP) 1.4.0 — Final 1.4. See [versions and roadmap](/developers/status).

Use [openrpc.json](/wallet-provider/openrpc.json) for complete JSON Schemas and code generation. This reference is generated from that source. Specification text: CC0-1.0; code, schemas and examples: MIT. See [licensing and contributing](/developers#license-and-contribute).

| Method | Conformance |
| --- | --- |
| [wallet_getCapabilities](/developers/api/wallet_getCapabilities) | required — core |
| [wallet_connect](/developers/api/wallet_connect) | required — core |
| [wallet_getAccounts](/developers/api/wallet_getAccounts) | required — core |
| [wallet_disconnect](/developers/api/wallet_disconnect) | required — core |
| [wallet_getNetwork](/developers/api/wallet_getNetwork) | required — core |
| [wallet_signIn](/developers/api/wallet_signIn) | optional — core |
| [btc_sendTransfer](/developers/api/btc_sendTransfer) | optional — bitcoin |
| [btc_signMessage](/developers/api/btc_signMessage) | optional — bitcoin |
| [rgb_createInvoice](/developers/api/rgb_createInvoice) | required — rgb |
| [rgb_sendTransfer](/developers/api/rgb_sendTransfer) | required — rgb |
| [rgb_getTransferStatus](/developers/api/rgb_getTransferStatus) | required — rgb |
| [rgb_getAssets](/developers/api/rgb_getAssets) | required — rgb |
| [rgb_watchAsset](/developers/api/rgb_watchAsset) | optional — rgb |
| [ln_sendPayment](/developers/api/ln_sendPayment) | required in lightning profile; optional otherwise |
| [ln_makeInvoice](/developers/api/ln_makeInvoice) | required in lightning profile; optional otherwise |
| [ln_getInfo](/developers/api/ln_getInfo) | required in lightning profile; optional otherwise |
| [ln_payLightningAddress](/developers/api/ln_payLightningAddress) | required in lightning profile; optional otherwise |
| [ln_getPayment](/developers/api/ln_getPayment) | required in lightning profile; optional otherwise |
| [ln_getInvoice](/developers/api/ln_getInvoice) | required in lightning-server profile; optional otherwise |
| [ln_getBalance](/developers/api/ln_getBalance) | optional — lightning |
| [ln_requestSession](/developers/api/ln_requestSession) | required when session extension is offered; optional otherwise |
| [ln_getSession](/developers/api/ln_getSession) | required when session extension is offered; optional otherwise |
| [ln_revokeSession](/developers/api/ln_revokeSession) | required when session extension is offered; optional otherwise |
| [ln_requestServerSession](/developers/api/ln_requestServerSession) | required in lightning-server profile; optional otherwise |
| [ln_rotateServerKey](/developers/api/ln_rotateServerKey) | required in lightning-server profile; server API only |
| [ln_getAddress](/developers/api/ln_getAddress) | required in lightning-server profile; optional otherwise |
| [ln_payAddress](/developers/api/ln_payAddress) | required in lightning-server profile; optional otherwise |
| [ln_createDistribution](/developers/api/ln_createDistribution) | optional, injected provider only |
| [ln_getEvents](/developers/api/ln_getEvents) | required in lightning-server profile; server API only |
| [ln_findReceived](/developers/api/ln_findReceived) | required in agent-payments profile; server API only |

Required core methods apply to every provider. Required RGB methods apply to the full RGB profile. The lightning profile requires its five methods and two payment/invoice events. The optional session extension requires all three session methods and its event. The lightning-server profile requires the lightning profile, the session extension, ln_requestServerSession, ln_getInvoice, ln_getAddress, ln_payAddress and the signed [server API](/developers/server-api), including ln_rotateServerKey and ln_getEvents. The [agent-payments profile](/developers/guides/agent-payments) also requires agent sessions, RWP-PAY/1 and ln_findReceived. wallet_signIn and balance access stay optional. Detect optional methods individually.

See [events and errors](/developers/api/events).

- [accountsChanged](/developers/api/accountsChanged)
- [networkChanged](/developers/api/networkChanged)
- [disconnect](/developers/api/disconnect)
- [rgb_transferStatusChanged](/developers/api/rgb_transferStatusChanged)
- [ln_paymentChanged](/developers/api/ln_paymentChanged)
- [ln_invoicePaid](/developers/api/ln_invoicePaid)
- [ln_sessionChanged](/developers/api/ln_sessionChanged)
