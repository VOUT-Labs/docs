---
title: Native RGB channels
description: How VOUT's node moves RGB state into a channel, updates commitments and returns allocations to Bitcoin outputs.
---

# Native RGB channels

An RGB channel assigns an RGB asset to a Lightning funding output and carries the asset's allocations through successive channel commitments. The Bitcoin transaction enforces who can spend the output. RGB validation establishes which asset state that spend carries.

The Lightning node constructs channel transactions and handles changes to channel state. The RGB runtime computes the asset transitions and the commitments those transactions must contain.

A native RGB channel updates state held by two Lightning nodes. A transfer between VOUT accounts changes the custodial ledger without opening a channel.

## Funding the channel

The opening node starts with an RGB allocation in its on-chain wallet. It builds a funding transaction that moves the selected channel amount onto the channel's 2-of-2 output and preserves the remainder as change or untouched allocations.

BTC pays for channel capacity and transaction fees. The funding builder can add plain BTC inputs when the asset's own output contains too few sats. It excludes outputs carrying unrelated RGB contracts from that top-up: spending such an output would move another asset as part of the channel open.

The funding consignment gives the accepting node the proof needed to learn and validate the contract, precision and amount. A URL carried in the opening context tells it where to fetch that consignment. Both nodes must establish the same asset binding before they can sign compatible commitments.

Funding has explicit safeguards because a failure after broadcast can leave assets locked in a channel that never finished opening. The node checks the proposed allocation selection, compares the built transaction with that plan, and requires a successful fetch of the published consignment before releasing funding. Core reviews the funding transaction before signing.

## Updating the asset balance

A channel binding records the contract, its precision and the total asset amount. Each commitment distributes that total among the channel's outputs, including pending HTLCs. The allocations must conserve the channel amount.

The RGB runtime constructs each candidate transition in a temporary copy of state. It computes the RGB commitment without promoting that candidate into the canonical wallet. Most channel states will be replaced without reaching Bitcoin, so treating every candidate as an on-chain transition would corrupt the wallet's view.

Before a commitment or cooperative-close signature is released, the runtime must retain an exact record of the transaction and its RGB allocation. The signer checks that durable record. The node can still construct a plain Bitcoin transaction without an RGB anchor, so the signer must reject a missing or mismatched record.

Both peers need identical commitment bytes. A difference in asset allocation, output ordering or deterministic blinding changes the anchor and therefore the transaction being signed.

## Payments need BTC as well as RGB

An RGB HTLC carries an asset amount alongside a BTC amount. Channel reserve, dust and HTLC limits therefore constrain RGB payments too. A node can hold sufficient RGB while lacking enough BTC in the required direction to send it.

VOUT Lightning uses its own `vln1` request format for RGB transfers between accounts. A route for BTC BOLT11 invoices cannot forward those RGB requests.

For two nodes to exchange RGB payments, they must agree on the precise allocation, blinding, and output-encoding rules.

Channel type matters during recovery, especially for which outputs an HTLC signature commits to. [Settlement and recovery](/guide/lightning/settlement-and-recovery) explains the supported paths and the case where a counterparty can destroy an in-flight RGB allocation by spending its seal without a valid transition.
