---
title: Groups that require an asset
description: Check which balance counts when a group requires you to hold an RGB asset or a Rune.
---
# Groups that require an asset

Joining costs nothing. VOUT checks your balance without locking or transferring your assets.

## Which balance counts?

The invitation shows the network, asset and minimum. VOUT checks your available Lightning balance before checking your wallet.

| Group rule | What qualifies |
| --- | --- |
| Lightning balance required | Hold the full minimum in your Lightning balance. All Rune requirements work this way. |
| **Ledger or wallet** | For RGB, either your Lightning balance or your settled wallet balance must meet the full minimum. |

You can’t combine balances to reach the minimum. Pending transfers don’t count.

## What does the group learn?

A successful Lightning check confirms that you meet the minimum without sharing your total. If your Lightning balance falls short and the group accepts wallet verification, your wallet shares the settled amount of that RGB asset with the group.

## Join a Launchpad community

1. Open the token in [Launchpad](/guide/launchpad).
2. Tap **Join community** beside the member count.
3. If the invitation opens, check the requirement before joining.

A new community starts with a minimum of one whole token. Admins can change it.

## Why can’t I join?

- If the network differs, switch to the one on the invitation and reopen it.
- If your Lightning balance is short, [add the asset](/guide/lightning/add-and-withdraw) and wait for it to arrive.
- If the group requires approval, an admin still needs to accept your request.

## Set a minimum for new members

Owners and admins can change the rule without rechecking existing members.

1. Open **Group management** from **Group info**.
2. Under **Asset requirement**, choose an **Asset**.
3. Enter the **Minimum**.
4. For RGB, choose the **Verification** method.
5. Tap **Set asset requirement**.

To revise the rule, tap **Change**. To drop it, choose **Remove** and then **Confirm removal**.
