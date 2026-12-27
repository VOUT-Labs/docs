---
title: Send and claim red packets
description: Split a payment in chat or by link and check when unclaimed shares return.
---
# Send and claim red packets

A red packet splits funds from your Lightning balance into shares. Each share goes to the recipient’s Lightning balance. Sending and claiming are free.

## Send a red packet

In a chat, the **+** menu has a **Red packet** shortcut. To choose between a chat and a link, start in **Explore**.

1. In **Explore**, open **Apps**.
2. Tap **Lightning red packets**.
3. Select **Choose chat** or **Share by link**.
4. Pick BTC in sats, a supported RGB asset or a Rune from the list.
5. Tap **Lucky** to switch to **Equal** if you want identical shares.
6. Enter the amount.
7. Set **Packets** to 1–100 shares.
8. Tap **Prepare red packet** or **Create link**.
9. Check the total and **Balance after sending**.
10. Use the confirmation option shown (**Confirm**, biometrics or **Hold to send**).
11. Enter your wallet passcode if prompted.

For a link, choose recipients in the sharing options. **Share link** reopens them.

## How much can I send?

Your available Lightning balance for that asset is the maximum. Each share needs at least 1 sat or one base unit of the asset.

- **Lucky** splits **Total amount** at random.
- **Equal** gives everyone the amount in **Per packet**. If you see **Total amount** instead, it must divide evenly among the shares.

## Who can claim a share?

Chat members can tap **Open** on the packet. Anyone with the shared link can tap **Open red packet** in VOUT. Each account can receive one share per packet, and senders can’t claim their own.

Once all shares are taken, claims close. If you see a wait time, retry when it ends. For a network mismatch, switch networks in **Settings** and reopen the packet.

## Collect a share reserved in a browser

1. Tap **Open** on the web page to reserve a share.
2. Tap **Collect in VOUT** or **Open in VOUT**.
3. Tap **Collect red packet** before the **Collection deadline**.

**Keep your collection link private. Someone else can use it to collect your share.**

## What happens to unclaimed amounts?

After 24 hours, shares nobody claimed or reserved return to the sender’s Lightning balance. Each reservation has its own deadline, after which the sender gets the uncollected share back.

If the chat rejects the packet, you get the full amount back. If delivery is uncertain, check the original packet before sending another.
