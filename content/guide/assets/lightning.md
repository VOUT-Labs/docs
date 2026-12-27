---
title: Runes and inscriptions on Lightning
description: Check where deposits arrive, pay a VOUT username and see what happens if a withdrawal fails.
---
# Runes and inscriptions on Lightning

You can send Runes and inscriptions from your Lightning balance to another VOUT user for free. The recipient gets the full amount in their Lightning balance.

## Send to a VOUT username

1. In **Wallet**, switch to **Lightning**.
2. Open the Rune or inscription.
3. Tap **Send**.
4. Enter the recipient’s @username.
5. Tap **Enter amount**.
6. Enter the Rune amount or 1 for the whole inscription.
7. Check the recipient, asset and amount.
8. Tap **Review transfer** if prompted.
9. Tap the payment button showing the amount.

If your balance is short, nothing moves. If the result is unclear, check **Lightning activity** before paying again.

## What happens when I add an asset?

In **Add from wallet**, the **Runes and inscriptions** list shows holdings at your [asset address](/guide/assets). The destination is your own Lightning deposit address. BRC-20 transfer inscriptions don’t appear in this list.

Your Bitcoin wallet pays the **Network fee** shown on review. The asset arrives in your Lightning balance after the Bitcoin transaction has enough confirmations and VOUT identifies the asset. If the network rejects the transaction, the asset stays in your Bitcoin wallet.

The sats sent with the asset don’t increase your Lightning BTC balance. Sending plain BTC to this deposit address won’t credit it either.

## What happens if a withdrawal fails?

**Move to wallet** shows the network fee in BTC. An invalid destination stops the withdrawal before VOUT takes the asset or fee.

While a withdrawal is pending, VOUT holds the asset and fee from your Lightning balances. If the withdrawal is refused before signing, both return to those balances. Check **Lightning activity** for **Returned to Lightning balance** before trying again.
