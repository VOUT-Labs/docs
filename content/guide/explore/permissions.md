---
title: Manage a DApp’s wallet access
description: Choose what a website can see, stop incoming payments or revoke a spending allowance.
---
# Manage a DApp’s wallet access

Connecting a website doesn’t let it spend your Lightning balance. You [approve each payment](/guide/explore/dapp-payments) unless you grant a separate spending allowance.

## Connect a website

1. Request a wallet connection on the website.
2. Check the site address and wallet account.
3. Open **Details**.
4. Check **Requested by the site**.
5. If the site asks to see your balance, review **Allow Lightning balance access**.
6. If it asks for a Bitcoin address, review **Share this Bitcoin address**.
7. Tap **Connect** or **Reject**.

Signing in with an identity unique to the site keeps your Bitcoin address private.

## Stop payments from a site

Each site you allow to pay you gets a different address for the same Lightning account. The address lets the site send you funds. It gives the site no spending rights.

1. Open **Settings**.
2. Tap **Lightning sessions**.
3. Choose **Addresses**.
4. Tap **Stop receiving from this site** under the site’s name.

While the address is **Stopped**, payments to it fail. The site still owes you any unpaid amount. Tap **Receive from this site again** to accept payments.

## Approve a spending limit

1. On **Quick-pay allowance**, check the site and any **Allowed recipients**.
2. Check **Limit** for each asset and period.
3. Check **Per payment** and **Expires**.
4. Tap **Approve** to allow payments within those limits or **Reject** to decline.

Approving an allowance moves no money. The site can then pay from your Lightning balance within those limits without asking each time. Fees count toward the limit.

**Reserved** covers pending payments, while **Spent** shows completed charges. A failed payment releases its reservation.

## Disconnect a website

1. Open the website’s three-dot menu.
2. Tap **Disconnect wallet**.
3. Tap **Revoke**.

## Revoke a spending allowance

1. Open **Settings**.
2. Tap **Lightning sessions**.
3. Tap **Details** for the site’s session.
4. Tap **View activity** to check its payments.
5. Tap **Revoke**.
6. Tap **Revoke** again to confirm.

Expiry or revocation stops new payments under that session. Payments already submitted can still settle.
