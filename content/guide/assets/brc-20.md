---
title: Send BRC-20
description: Choose between a new BRC-20 transfer and an existing transfer inscription, and check the Bitcoin fees.
---
# Send BRC-20

Open the BRC-20 ticker under **Tokens** to see how much you can send. **Held** includes tokens already set aside in transfer inscriptions.

| Balance | What you can send |
| --- | --- |
| **Custom amount** | Any amount up to the available balance. VOUT creates a transfer inscription for it. |
| **Fixed transfers** | An existing transfer inscription. Its entire amount goes to one recipient. |

If all your tokens are in fixed transfers, **Send** on the token page is unavailable. If you received tokens recently, wait for VOUT to finish checking the balance.

## Send a custom amount

1. Select the BRC-20 token in your [asset list](/guide/assets).
2. Tap **Send**.
3. If **Confirm token type** appears, choose **BRC-20**.
4. Tap **Continue · BRC-20** if prompted.
5. Paste the recipient’s Taproot or SegWit address for this network.
6. Enter the **Amount**.
7. Choose a rate under **Network fee**.
8. Tap **Review transfer**.
9. Check the ticker, amount and **Recipient address**.
10. Check **Sent with the tokens** and **Network fee**.
11. Press **Hold to approve transfer** until the approval prompt opens.
12. Tap **Verify and continue**.
13. Approve the request on your device.

## Why does one transfer need three transactions?

VOUT funds the inscription, writes the transfer amount at your asset address, then sends the inscription to the recipient. One approval covers all three Bitcoin transactions.

Your Bitcoin wallet pays the combined **Network fee** and supplies the 546 sats that go to the recipient with the tokens. If your BTC is still being checked, wait before trying again.

## Send an existing transfer inscription

**Fixed transfers can include other tokens. VOUT can’t verify each item’s ticker or amount for you.**

1. Open **Fixed transfers** under **Tokens**.
2. Select a transfer inscription.
3. Match its **Inscription ID** under **Technical details** against your records.
4. If the token and amount match, [send the inscription](/guide/assets/inscriptions).

This takes one Bitcoin transaction. The recipient gets all the tokens and sats on that inscription.

## What if the transfer stops?

While the status is **Sending**, check **Activity** before starting another transfer. **Not sent** means the tokens remain in your wallet.

If you see **Send needs attention**, part of the transfer may already have gone through. Fees on confirmed transactions stay paid. Open **Help & support** before trying again.
