---
title: How mining rewards work
description: See how your seat earns TOKEN, when rewards mature and how to check the calculation.
---
# How mining rewards work

Your share of each block’s TOKEN reward depends on your seat’s weight in each pool. The node pool requires no funds.

## How much does each pool release?

The maximum starts at 450 TOKEN per block and halves every 210,000 blocks. After six halvings it stays at 7.03125 TOKEN until the mining reserve runs out.

| Pool | Share of the maximum | What counts |
| --- | --- | --- |
| Node | 40% | Work done by active nodes |
| RGB | 40% | TOKEN in eligible channels |
| BTC | 20% | BTC in eligible channels |

Pools release less below their participation targets. At 5,000 eligible seats, halfway to the 10,000-seat target, the node pool releases half its share. The rest stays in reserve.

## How does my seat earn a share?

Each pool splits 85% among seats by weight. One seat wins the other 15% for that block. More weight increases your chance of winning.

In the public mining explorer, open a block to see **Stable shares** and **Lucky winner** for each pool.

## What changes my node weight?

An epoch is a period of 144 blocks by default. Your node must check in each epoch. How consistently it stays online and which tier it reaches determine its weight.

| Tier | Multiplier | What your node does |
| --- | --- | --- |
| Basic | 1× | Checks in |
| Storage | 2× | Stays online and keeps RGB proofs available |
| Service | 4× | Also relays data and watches channels for other users |

Storage and Service require at least 90% on each required task over the past 7 epochs.

Each miner you invite directly adds 10% to your node weight in epochs when they reach Basic or higher. The bonus caps at 100% and applies to the node pool.

## When do rewards mature?

Rewards move from **Immature** to **Matured** after 7 epochs’ worth of blocks. That’s 1,008 blocks at the default length.

## Check your seat

1. Open **Seats** in the public mining explorer.
2. Enter your **Seat number**.
3. Select **Go**.
4. Check **Immature** and **Matured** under **Balances**.

## Check the calculation yourself

`verify` needs the `--settler` option, given to `vout-miner init` when you [set up your miner](/guide/mining/run-a-miner).

1. Run `vout-miner verify --data-dir "$MINER_DATA_DIR"`.
2. Find your seat in the report.
3. Check the seat’s `agrees` value.

`true` means both recalculated amounts match the published figures. For `false`, compare the two sets of amounts at the reported block height.
