---
title: When a token graduates
description: Find out when trading moves to Swap and what happens to your tokens.
---
# When a token graduates

Graduation starts when the curve sells out. Trading moves to **Swap** automatically, and your tokens stay in your Lightning balance. You pay no graduation fee.

## Why did progress go backwards?

**Curve progress** tracks how much of the sale allocation has sold. Selling tokens back adds to the supply on the curve, so progress falls.

If you offer more BTC than it takes to buy the remaining tokens, the quote shows **Unused input**. That BTC stays in your Lightning balance.

## Why is trading paused?

While the token shows **Graduating**, VOUT pairs the BTC left on the curve with the 20% of tokens reserved for the pool. The pool opens at the final curve price. Its initial liquidity stays locked permanently.

If the move fails, completed trades stand and the reserves stay in place while VOUT retries. Tap **Refresh status** to check progress.

## Where can I sell after graduation?

1. Tap **My** in **Launchpad**.
2. Find the token under **Holdings**.
3. Tap **Sell in Swap**.

For a purchase, tap **Trade in Swap** on the token page. If the pool is paused, wait for trading to resume.

## Which fees change in Swap?

A 0.3% pool fee on the amount entering the pool replaces the curve trading fee. Fees earned by the locked liquidity go to VOUT.

- On a buy, 0.5% of your BTC goes to holders before the swap. The bonus pool can add [up to 3% extra tokens](/guide/launchpad/rewards).
- On a sale, 3% of your tokens go to the bonus pool before the swap. Holders share 0.5% of the BTC the pool pays out.
