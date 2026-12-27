---
title: Schedule a payment
description: Set up a repeating Lightning payment, check a skipped payment or cancel a schedule.
---
# Schedule a payment

Scheduled payments run even when your phone is off. Each payment comes from your Lightning balance when it’s due. [Set a payment allowance](/guide/prism/automatic-payments) for the recipient and asset before creating a schedule.

## Create a schedule

1. In PRISM, open **More**.
2. Choose **Settings**.
3. Tap **Scheduled payments**.
4. Tap **New schedule**.
5. Choose an approved **Recipient**.
6. Select the **Asset** if you have a choice.
7. Enter the **Payment amount** for each transfer.
8. Choose **Daily**, **Weekly** or **Monthly**.
9. For weekly payments, pick a weekday. For monthly payments, pick a day from 1 to 28.
10. Set **Time** in the time zone shown.
11. Pick an **End date** on or before the day your allowance expires.
12. Tap **Review schedule**.
13. Check the recipient, amount and payment dates.
14. Tap **Save schedule**.
15. Confirm with your wallet passcode or biometrics.

You can also type “every Monday send 5000 sats to @bob” in PRISM. This opens a draft schedule for you to review and save.

For a Rune, choose a VOUT username. RWP addresses can receive BTC or supported RGB assets.

## Why was a payment skipped?

If your Lightning balance or remaining allowance can’t cover a payment, PRISM skips it. **Last payment skipped** means no money moved. Check the date under **Next payment** before [adding funds](/guide/lightning/add-and-withdraw).

Successful payments credit the recipient in full, with no fee. Check **Lightning activity** for the payment record.

## Stop one schedule

1. Open **Scheduled payments**.
2. Tap **Cancel schedule** on the payment you want to stop.
3. Confirm the cancellation.

Other schedules keep running. All schedules stop when the allowance expires or you revoke it. Canceling doesn’t return past payments.
