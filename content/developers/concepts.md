---
title: Work with RGB payment data
description: Use contract IDs, exact base units, invoices and independent transfer evidence in a web integration.
---

# Work with RGB payment data

## Identify an asset

Use the full canonical `contract:` Contract ID and wallet-validated precision. RGB v0.12 uses grouped BAID64, for example `contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw`. A ticker, `rgb:` placeholder or wrapped service asset ID is not a Contract ID. The wallet must decode and validate it. Names and tickers are display metadata. `rgb_getAssets` returns metadata only for contracts the user granted; it does not expose balances or inventory.

```js
const baseUnits = 125n;
const precision = 2;
const digits = baseUnits.toString().padStart(precision + 1, "0");
const display = precision === 0 ? digits :
  `${digits.slice(0, -precision)}.${digits.slice(-precision)}`; // "1.25"
```

Send `"125"` as the amount, not `1.25`. Do not convert payable amounts through JavaScript `Number`. The wallet checks the contract's supported range and rejects unsupported values.

## Preserve the invoice

An RGB v0.12 invoice is an opaque `contract:bc@…` (Mainnet) or `contract:tb@…` (test-chain form) string created by the receiving wallet. Discover support through `rgb.invoiceFormats: ["rgb-v0.12"]`. Keep every byte unchanged, including its beneficiary, expiry and proof transport: do not trim, substitute prefixes or decode/re-encode it. A prefix check does not validate an invoice. The wallet must establish Testnet4 from its trusted network and supported invoice profile because `tb` alone cannot distinguish other test chains. Cross-network requests fail with 4901 before effects. A Bitcoin address alone cannot receive RGB.

A fixed-price payment needs a fixed-amount invoice. Omitting the amount requests an open-amount invoice only if the wallet's RGB implementation supports it. Expiry prevents new approval of an unpaid request; it does not cancel an existing transfer.

## Track independent evidence

| Evidence | Meaning |
| --- | --- |
| Signed | Authorized transfer artifacts are durably stored |
| Broadcast | The exact Bitcoin anchor was accepted or observed |
| Consignment delivered | The proof transport accepted the package |
| Recipient acknowledged | The receiver's matching positive ACK is recorded |
| Confirmed | The current anchor meets the wallet's confirmation policy |

These facts can arrive in a different order. Proof delivery can precede broadcast, and acknowledgement can follow confirmation. Use the complete status snapshot instead of treating `stage` as a percentage.

RGB uses client-side validation: the receiver checks the consignment, contract history, beneficiary, amount and anchor before activating the asset. A relay receipt or transaction ID is insufficient.

## Recover the same operation

Save `clientRequestId` and the immutable intent before a payment or invoice request. The wallet assigns a durable `operationId` and retains its request binding for at least 30 days from acceptance, and longer while unresolved. Expiry after that period must not allow an old key to create a new effect. Reuse the original key only to recover that intent; never generate a new key because a payment timed out.

A higher status `revision` replaces the previous snapshot. After a reorg, confirmations can decrease and a settled operation can become unresolved. An inaccessible operation is not proof of non-payment.

## Keep scopes separate

The wallet owns network selection. Mainnet and Testnet4 grants, account IDs and operations are isolated. An address prefix cannot distinguish Testnet4 from every other Bitcoin test network.

`wallet_getCapabilities` describes the active network. RWP 1.2 methods and the `lightning-server` profile are available on Mainnet and Testnet4 wherever the wallet advertises them, and a wallet can advertise a different set on each network. Detect them on the network you use, read capabilities again after `networkChanged` and on page load, and treat 4200 as "not offered here" rather than as a failed request.

Connection grants access to specific methods and contracts for an origin and account. On-chain RGB state changes require native wallet review. Delegated sessions, for a page or a DApp backend, have their own explicit approval and limits. A `wallet_signIn` identity is derived per origin, so different sites cannot link a user through it. Discovery and capability detection grant no access to funds or holdings.
