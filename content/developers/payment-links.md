---
title: Handle payment requests and links
description: Match payment requests to RWP methods and preserve their exact contents.
---

# Handle payment requests and links

A payment request describes an intent. Opening, copying or displaying it does not approve a transfer. Submit it to the appropriate method and let the wallet validate its destination, asset, amount and network.

## Select the method

| Request | RWP method | Required checks |
| --- | --- | --- |
| Bitcoin address and amount | `btc_sendTransfer` | Network, destination, satoshi amount and fee |
| RGB receive invoice | `rgb_sendTransfer` | Contract ID, exact base-unit amount, network, expiry and supported proof transport |
| BTC BOLT11 invoice | `ln_sendPayment` with `kind: "bolt11"` | Network, recipient, millisatoshi amount, expiry and fee |
| RGB Lightning request | `ln_sendPayment` with `kind: "rgb-lightning"` | Advertised format, contract, base-unit amount, network and expiry |
| Lightning Address | `ln_payLightningAddress` | Resolved payee domain, BTC amount and fee |
| RWP address or `rwp:` link | `ln_payAddress` | Address prefix for the network, checksum, payee verdict, asset and exact amount |

A QR code only carries the request. An RWP address (`vra1…`, `tvra1…`) is neither a Bitcoin address nor a Lightning invoice. Its appearance does not determine the payment system. A Bitcoin address alone cannot receive RGB, and selecting an RGB asset does not turn a BTC Lightning invoice into an RGB request.

## RWP address links

An [RWP address](/developers/guides/addresses) can be shared as a URI or QR code:

```text
rwp:{address}?asset={asset}&amount={amount}&reference={reference}
```

| Parameter | Value |
| --- | --- |
| `asset` | `btc` or a canonical RGB Contract ID |
| `amount` | Exact base units: millisatoshis for `btc`, contract base units for RGB |
| `reference` | Up to 64 characters from `A-Z a-z 0-9 . _ : -`, delivered to the payee |

All parameters are optional and appear at most once; wallets reject duplicates and ignore unknown parameters. A QR code may use the uppercase form of the address; the wallet lowercases it before use. Opening the link shows the wallet's native confirmation with the service's verdict on the payee, such as "Project address of example.com". The link never authorizes a payment by itself. Inside your own page, call `ln_payAddress` directly instead.

## Preserve invoice bytes

Use a complete invoice from the receiving wallet. Do not trim it, replace prefixes, decode and re-encode it, or substitute a ticker for a Contract ID. See [RGB concepts](/developers/concepts) and [Lightning capabilities](/developers/lightning) for the format boundaries.

Save the request and its `clientRequestId` before submission. Replay the exact accepted request to recover a lost response. If an amount changes or an unpaid invoice expires, resolve any existing payment before creating a replacement. Creating a new invoice does not cancel a previous payment.

## Share requests safely

Keep live invoices within the intended payment participants. Avoid analytics, logs and public URLs. Browser history, clipboard contents and screenshots can expose a shared request.

Validate a returned request against your saved record before displaying it. A link, QR code or browser callback is not settlement evidence; [verify receipt through your backend](/developers/guides/payments).

RWP defines no wire format for mobile deep-link or desktop QR requests. Use the injected provider for page requests and the [server API](/developers/server-api) for DApp backends; see [versions and roadmap](/developers/status).
