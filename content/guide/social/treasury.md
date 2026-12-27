---
title: Use a group treasury
description: Deposit funds, choose signers and check when a group payment can go through.
---
# Use a group treasury

VOUT holds the group’s funds in a separate Lightning account. Members can deposit funds and signers decide how to spend them.

## Create a treasury

The group owner can create one treasury per network.

1. Open **Treasury** from **Group info**.
2. Enter the usernames of 1–7 group members, including yourself.
3. Set **Approvals needed** between 1 and the number of signers.
4. Tap **Create treasury**.
5. Confirm with your wallet passcode or biometrics.

## Deposit funds

1. Tap **+** in the group chat.
2. Choose **Treasury**.
3. Select **Deposit**.
4. Pick sats, a supported RGB asset or a Rune from the list.
5. Enter the amount.
6. Tap **Deposit**.
7. Confirm the deposit.

The full amount moves from your Lightning balance to the treasury without a fee. Getting your deposit back requires an approved transfer to you.

## Propose a payment

1. In **Treasury**, select **Transfer** or **Red packet**.
2. For a transfer, enter the **Recipient username**.
3. Choose the asset.
4. Enter the **Total amount**.
5. For a packet, choose **Lucky** or **Equal**.
6. For a packet, enter 1–100 shares.
7. Tap **Propose and approve**.
8. Confirm the proposal.

Your proposal counts as your approval. **If one approval is enough, confirming the proposal spends the funds immediately.**

## When does money move?

The treasury pays as soon as enough signers approve, with no transfer fee. Each signer can vote once. Choose **Approve** or **Reject** on the proposal card and confirm with your passcode or biometrics.

- A transfer credits the recipient’s Lightning balance.
- A [red packet](/guide/social/red-packets) goes to the group. The proposer can’t claim a share. Unclaimed funds return to the treasury after 24 hours.

Up to 10 proposals can stay open. A proposal expires after 72 hours or closes early if too many signers reject it. Neither outcome spends funds.

Open proposals don’t reserve funds. If the balance is short when the vote passes, nothing moves. Fund the treasury before proposing again.

If the result is unclear, tap **Refresh treasury** before trying again.

## What if a signer leaves?

Leaving the group preserves signing rights. Current signers can change the list or threshold through **Approval policy**. New signers must be group members.

Removing a signer drops their votes on open proposals. Lowering the threshold can immediately execute a pending payment.
