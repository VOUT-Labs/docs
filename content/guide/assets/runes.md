---
title: Send Runes
description: Check a Rune by ID, send part of your balance and see where the remaining Runes go.
---
# Send Runes

You can send part or all of a Rune balance from your [asset address](/guide/assets). The recipient gets the amount you enter. Any Runes left on the coins you spent return to your asset address.

## Send to a Bitcoin address

1. Open **Tokens** in your Bitcoin wallet’s asset list.
2. Select the Rune.
3. Check **Rune ID** under **Technical details**.
4. Close **Technical details**.
5. Tap **Send**.
6. If **Confirm token type** appears, choose the matching Rune.
7. Tap **Continue · Runes** if prompted.
8. Paste a Taproot or SegWit address on the same network.
9. Enter the **Amount**.
10. Choose a rate under **Network fee**.
11. Tap **Review transfer**.
12. Check the amount, address and **Network fee**.
13. Press **Hold to approve transfer** until the approval prompt opens.
14. Tap **Verify and continue**.
15. Approve the request on your device.

## Where do the 546 sats go?

The 546 sats under **Sent with the Runes** go to the recipient with the tokens. Your Bitcoin wallet pays the network fee separately. VOUT shows the fee in sats before you approve.

## Why can’t I send the full balance?

VOUT skips coins that also carry inscriptions. Newly received Runes may appear in **Held** before VOUT finishes checking which coins it can send.

If the amount is too high, try a smaller amount or wait for the checks to finish. If you need BTC for the fee, add it to your Bitcoin wallet.

## Did the transfer go through?

Check **Activity** while the status is **Sending**. If the network rejects the transaction, **Not sent** means the Runes stay in your wallet and no fee is paid. For **Send needs attention**, open **Help & support**.

See also [Runes on Lightning](/guide/assets/lightning) and [private Rune channels](/guide/assets/rune-channels).
