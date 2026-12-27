---
title: Pay a DApp request
description: Check who gets a Lightning payment, which fee applies and when to wait before trying again.
---
# Pay a DApp request

The DApp asking for payment and the recipient can be different. Check **Recipient** to see if you’re paying the project, a user on the site or another project.

## Review a payment

1. Start the payment on the website.
2. Check the amount and asset in VOUT.
3. Check **Recipient** and the address under **To** if shown.
4. Review **Fee** or **Max fee**.
5. Tap **Confirm payment** or use the biometric option shown.
6. Enter your wallet passcode if prompted.

The payment comes from your Lightning balance. If the balance is short, [add funds](/guide/lightning/add-and-withdraw) before trying again.

## Which fee do I pay?

| Request | What you pay |
| --- | --- |
| A VOUT address under **To** | The amount shown. Transfers between these addresses have no fee. |
| A Lightning invoice | The amount plus a routing fee. The fee can’t exceed **Max fee**. |

Check **Expires** on an invoice. If it expires before you pay, your balance stays unchanged. Request a new invoice on the website.

## Should I try again?

**Payment not completed** means no funds were sent. You can try again on the site.

**Payment submitted** or **Outcome not confirmed** means the payment may still go through. Check your Lightning activity before paying again.
