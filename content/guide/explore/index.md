---
title: Swap assets on Lightning
description: Check the pool fee and minimum amount you’ll receive before you confirm a swap.
---
# Swap assets on Lightning

A swap spends one asset from your Lightning balance and credits another to the same account. To spend BTC from your Bitcoin wallet, [move it to Lightning](/guide/lightning/add-and-withdraw).

## Review and confirm a swap

1. Open **Trade**.
2. Tap **Switch to Lightning** if prompted.
3. Choose **Swap**.
4. Select the asset under **You pay**.
5. Select the asset under **You receive**.
6. Enter the amount to pay.
7. If several pools trade this pair, choose a rate under **Pool fee**.
8. Tap **Review swap**.
9. Check **Swap fee**, **Price impact** and **Minimum received**.
10. Tap **Confirm swap** or use the biometric option shown.
11. Enter your wallet passcode if prompted.

The pool charges 0.05%, 0.3% or 1% on the amount entering it. The fee comes out of what you pay. For a [graduated Launchpad token](/guide/launchpad/graduation), the review also shows the holder payout and any sell fee or buy bonus.

**Price impact** shows how much your trade moves the pool price. Try a smaller amount if the impact is too high.

If you see **No pool for this pair**, tap **Choose another asset**. For **Pool paused**, wait for trading to resume or [check other pools](/guide/explore/market) for the pair.

## How much can the price change?

**Minimum received** is the least you’ll accept if the price moves before the swap goes through.

1. Open **Slippage tolerance** using the settings icon before review.
2. Choose **Auto** for 0.5% or enter a percentage from 0 to 5 under **Custom**.
3. Tap **Done**.
4. Check the new minimum.

## Did the swap go through?

**Swap completed** means the asset you received is in your Lightning balance.

Quotes last 30 seconds. Tap **Refresh quote** for a new price after expiry. If the quote expires, the pool runs out of liquidity or the amount falls below your minimum, you keep the full amount and pay no fee.

**Checking transaction** means the result is still unknown. Tap **Check status** before trying another swap. **Continue saved transaction** resumes the same request.
