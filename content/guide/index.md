---
title: Welcome to VOUT
description: VOUT is a mobile wallet for RGB v0.12 with on-chain Bitcoin and RGB transfers and a separate Lightning balance.
---

# Welcome to VOUT

VOUT is a mobile wallet for RGB v0.12. Your phone validates the assets you receive and keeps their proofs. You can hold Bitcoin, issue and receive RGB assets, check what you own, and send a payment from the same app.

VOUT operates the Lightning node, the account service and the app flows that connect them. A VOUT Lightning balance can hold RGB assets as well as BTC, so you can move them between VOUT users in seconds and without a fee. That balance is held by VOUT, separately from the keys on your phone.

A token in a directory does not count toward your wallet balance, and a Bitcoin transaction alone does not tell an RGB recipient everything they need to know.

## What sets VOUT apart

- RGB v0.12 assets move between VOUT wallets on chain. With VOUT Lightning, you can deposit funds, transfer them to another user, pay an external BTC Lightning invoice and withdraw funds on chain.
- The Rust wallet core that validates RGB transfers runs on your device. The app shows the exact contract, precision and state of every asset it holds.
- **Lightning built by VOUT.** The node, the account ledger and the deposit and withdrawal paths are VOUT's own work. BTC pays any standard Lightning invoice; RGB assets move between VOUT accounts inside the same service.
- In [native RGB channels](/guide/lightning/rgb-channels), each commitment transaction binds the channel’s RGB allocations to its Bitcoin outputs.

## Why a wallet built around RGB?

Bitcoin records which transaction outputs have been spent. RGB uses those outputs to anchor ownership changes while the wallets involved hold and validate the asset data. That gives the wallet more work than displaying a balance supplied by a third party.

An RGB wallet must check the asset contract, validate transfer proofs, follow the relevant Bitcoin transaction, and preserve enough state for recovery. VOUT puts that work inside a Rust wallet core. The app presents the result as balances, receive requests, reviews, and activity. It also keeps pending funds distinct from funds that are available to spend.

For the user, the consequence is practical: protect both your recovery material and an encrypted wallet backup. Your recovery phrase restores keys. RGB needs its contracts and transfer history too. [Back up and restore](/guide/guides/backups) explains what to save before your balance becomes important.

## Choose where to begin

If you are installing VOUT for the first time, start with [Get VOUT](/guide/guides/install), then [Your first wallet](/guide/guides/first-wallet). The [send and receive guide](/guide/guides/send-and-receive) covers ordinary Bitcoin payments and RGB receive requests.

If you know Bitcoin but are new to RGB, read [RGB on Bitcoin](/guide/rgb/overview). Follow it with [asset identity and precision](/guide/rgb/assets) and [how a transfer settles](/guide/rgb/transfer-lifecycle). These explain why an asset name is insufficient, why the recipient creates a request, and why a visible transaction may still be pending.

For Lightning, begin with [Two balances in one app](/guide/lightning/overview). The following chapters explain the service ledger, the Lightning node, and how assets move through [RGB payment channels](/guide/lightning/rgb-channels).

Builders can start with the [integration guide](/developers/integration). It explains where state belongs and what a payment request does, without assuming that an internal wallet interface is a public API.

## What you are trusting

Your device controls the keys for the on-chain wallet. RGB proofs must pass local validation before they can support a spendable balance. Network services supply information and deliver data, so availability still depends on more than your phone.

With VOUT Lightning, VOUT holds the service balance and operates the node. A balance transfer between two VOUT users can settle inside that service. It does not necessarily travel through a Lightning channel, and you do not manage a channel on the phone.
