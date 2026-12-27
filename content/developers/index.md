---
title: Build a wallet integration
description: Connect a web dApp to Bitcoin, RGB and Lightning wallets through the RGB Wallet Provider API.
---

# Build a wallet integration

```js
const capabilities = await provider.request({
  method: "wallet_getCapabilities"
});
```

Use the RGB Wallet Provider (RWP) API to discover wallets, request permissions and submit Bitcoin, RGB and Lightning payment intents. Payments use native review; Lightning also supports previously approved, limited sessions for pages and DApp backends, and RWP addresses let a DApp take and make payments without invoices. The interface is open to any wallet implementation. VOUT is the reference implementation.

RWP **1.4.0 · Final 1.4**. See [versions and roadmap](/developers/status).

## Start an integration

1. [Discover a wallet and create a receive invoice](/developers/quickstart) on Testnet4, then switch to Mainnet.
2. Read [RGB concepts](/developers/concepts) for on-chain assets or [Lightning overview](/developers/lightning) for BTC and RGB Lightning payments.
3. Use a guide to [receive an airdrop](/developers/guides/receive), [accept payments](/developers/guides/payments), [sign in](/developers/guides/sign-in) or [accept Lightning payments](/developers/guides/lightning-receive). To take payments and pay users with addresses, use [addresses](/developers/guides/addresses). For delegated payments, use [Lightning sessions](/developers/guides/lightning-sessions); for backend payments, use [DApp server sessions](/developers/guides/server-sessions) and the [server API](/developers/server-api).
4. [Buy or sell an HTTP resource](/developers/guides/agent-payments) with agent payments.
5. Check [security requirements](/developers/security) before handling signatures or payments.

## Use the contract

The [API reference](/developers/api) is generated from [OpenRPC 1.3 JSON](/wallet-provider/openrpc.json). You can use that document to generate types or an SDK.

Wallet implementers should follow [Implement the standard](/developers/implementing). Supporting the API does not establish RGB protocol compatibility with another wallet; test the exact invoice, contract schema and proof-delivery profile.

## License and contribute

Specification text is [CC0-1.0](/wallet-provider/LICENSE-CC0). RWP code, schemas and examples are [MIT](/wallet-provider/LICENSE-MIT). These licenses cover RWP material, not unrelated application code. Vendored schemas retain their upstream licenses.

Any wallet or dApp developer can propose a change by pull request. Include compatibility, security implications and validation evidence, and update the specification, OpenRPC, examples and changelog together.

The specification uses semver. Breaking changes require a new major; compatible optional additions use a minor; compatible corrections use a patch. Minor releases cannot add mandatory Core/RGB requirements or invalidate existing messages. Detect the supported major and individual capabilities instead of requiring an exact minor/patch version.
