---
title: Send an inscription
description: Check the inscription ID, see how many sats travel with it and find out why a send may be blocked.
---
# Send an inscription

An Ordinals inscription moves as one item. The recipient gets the inscription and all the sats shown under **Sent with it**. Your Bitcoin wallet pays the network fee separately.

## Choose the inscription

1. Open **NFT** in your Bitcoin wallet’s [asset list](/guide/assets).
2. Select the item.
3. Open **Technical details**.
4. Check the **Inscription number** and **Inscription ID**.

If you can’t find the item, tap **Show more**. For an inscription carrying a [BRC-20 transfer](/guide/assets/brc-20), look under **Fixed transfers** instead.

## Send it to another wallet

1. Close **Technical details**.
2. Tap **Send**.
3. Paste the recipient’s Taproot or SegWit address for this network.
4. Choose a rate under **Network fee**.
5. Tap **Review transfer**.
6. Check **Recipient address**, **Sent with it** and **Network fee**.
7. Press **Hold to approve transfer** until the approval prompt opens.
8. Tap **Verify and continue**.
9. Approve the request on your device.

## Why can’t I send it?

- **Unconfirmed** means the transaction needs to confirm before you can send the item.
- If the same Bitcoin output carries another inscription or a Rune, VOUT blocks the send. Both assets would travel together.
- VOUT pays the fee with BTC that carries no inscriptions or Runes. For newly received BTC, wait for confirmation and the asset check.

## What if the transfer stalls?

**Sending** means the result is pending. Check **Activity** before sending again. If you see **Send needs attention**, open **Help & support**.

With **Not sent**, the network rejected the transaction. The inscription and its sats stay in your wallet, and you pay no network fee.
