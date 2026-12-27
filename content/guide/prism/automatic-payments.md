---
title: Set a payment allowance
description: Choose who PRISM can pay from your Lightning balance and how much it can spend in 24 hours.
---
# Set a payment allowance

An allowance lets PRISM pay approved recipients from your Lightning balance without asking each time. Setting a limit doesn’t move or reserve funds.

## Set up automatic payments

1. In PRISM, open **More**.
2. Choose **Settings**.
3. Tap **Automatic payments** under **Payments & usage**.
4. Tap **Set up payments**.
5. Under **Recipient**, enter 1–20 distinct VOUT usernames or RWP addresses, separated by commas.
6. Use **Add asset** to include up to three supported RGB assets or Runes alongside BTC.
7. Set **Per payment** for each asset.
8. Set **Rolling 24-hour limit** at or above the per-payment amount.
9. Set **Valid for** to 1–30 days.
10. Tap **Review allowance**.
11. Check the network, recipients, limits and expiry.
12. Tap **Save allowance**.
13. Confirm with your wallet passcode or biometrics.

Enter BTC limits in sats. **Max** shows the highest BTC limits for this network. Each account has a separate allowance on each network.

## When can a message send money?

**A direct instruction can pay immediately.** Suppose you’ve approved @alice and 100 sats fits both limits. Typing “send 100 sats to @alice” and tapping **Send** can complete the payment without another prompt.

Include the username, amount and asset in one message. A quote or search result can’t authorize payment.

If the recipient or amount falls outside your allowance, review the draft before approving. If your Lightning balance is short, the automatic payment fails without a debit.

## When can I spend again?

Each payment frees up its share of the limit after 24 hours. Check **Available · rolling 24h** for each asset. [Scheduled payments](/guide/prism/scheduled-payments) and automatic [question pack purchases](/guide/prism/questions) share those limits.

The recipient gets the full amount with no transfer fee. If you’re unsure whether a payment went through, look for **PRISM automatic payment** in **Lightning activity** before trying again.

## Change or stop payments

Use **Edit allowance** to change the limits. Cancel any schedules that conflict with the new terms.

Choose **Revoke and stop schedules** and confirm to stop future payments immediately. Revoking the allowance or letting it expire leaves completed payments intact.
