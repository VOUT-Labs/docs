---
title: Back up and restore
description: Back up RGB assets automatically, save an encrypted backup file, and understand the limits of each recovery method.
---

# Back up and restore

An RGB wallet needs its asset data as well as its keys. The Bitcoin blockchain does not hold RGB contracts or transfer proofs, so a recovery phrase alone cannot rebuild them. Automatic asset backup keeps that data for each account. An encrypted backup file is an optional second copy.

Keep the current app and its data until you have tested the recovery method you intend to rely on.

## Automatic asset backup

VOUT encrypts the account's wallet and RGB asset data on the phone and uploads the encrypted copy after each change. The key is derived from your recovery phrase, so only that phrase opens the backup. The VOUT service stores data it cannot read and cannot link to your addresses.

Anyone with your recovery phrase can also read the backup. Protect the phrase as you protect your funds.

### Turn it on

A new wallet turns it on right after you confirm the recovery phrase. For an existing wallet:

1. Open **Settings**. The **Asset backup** row shows **Off**.
2. Choose **Turn on**. If you have not confirmed your recovery phrase yet, VOUT asks you to pick the word for each position first.
3. Choose **Turn on automatic backup** and authenticate.

### Status

**Settings → Asset backup** and **Backup & recovery** show one status line:

- **Backed up · Restorable · HH:MM**: the latest backup is stored, and VOUT has checked that it restores this account.
- **Backed up · HH:MM**: stored; the restore check has not run on this copy yet.
- **Backing up**: recent changes are uploading.
- **Not backed up**: changes have waited more than a day. Open VOUT while online so it can upload.
- **Backup can't be restored. Backing up again**: the restore check failed, and VOUT uploads a fresh copy.
- **Restored on another device**: this phone no longer updates the backup.

Once a day, VOUT downloads the latest backup and checks it the way a restore would, without changing the wallet.

### Restore with the recovery phrase

On the new phone, import the wallet with its recovery phrase and any passphrase used with it. VOUT finds the asset backup and shows **Restoring your assets** until the RGB assets are back. The old phone then shows **Restored on another device**.

If VOUT shows **No asset backup found.**, this account has no backup on this network. Use a backup file if you saved one.

### Limits

- VOUT pauses the backup while a transfer is in progress. If the phone is lost before a send settles, the restore brings back the state from before that send.
- Restore uses the latest backup. Deleting the account deletes its backup.
- Fractal accounts hold no RGB or other off-chain data, so the confirmed recovery phrase is their whole backup. VOUT shows no asset backup for them.

## What each backup covers

| Recovery material | What it preserves | What else you need |
| --- | --- | --- |
| BIP39 recovery phrase | Keys for accounts derived from that phrase | Any BIP39 passphrase, original address type, account indices, and the asset backup or a backup file for RGB state |
| Automatic asset backup | The account's Bitcoin data and RGB assets, updated after each change | The recovery phrase or imported private key, on the matching network |
| WIF private key | One Bitcoin private key | Its original address type; it does not cover an HD wallet's other addresses |
| Encrypted VOUT backup | The selected account's keys, Bitcoin data, RGB proofs where supported, and eligible saved requests | The backup password and a compatible restore flow on the matching network |

Neither the asset backup nor the encrypted file is a copy of every account on the phone. They do not include both networks or Chat, and they do not turn your custodial Lightning balance into locally recoverable funds; that balance depends on the VOUT service.

Some early VOUT wallets have a different recovery format. If the app says the wallet requires a full backup, preserve that archive rather than assuming a standard phrase import will recover it.

## Export an encrypted backup

1. Select the account and network you want to save.
2. Open **Settings → Face ID & passcode → Encrypted wallet backup**. This leads to **Backup & recovery**.
3. Choose **Encrypted wallet backup** again to open the export screen. Check the selected account shown at the top.
4. Enter and confirm a separate password with at least 12 characters. The six-digit wallet passcode is not enough. VOUT does not store the backup password or recover it for you.
5. Choose **Create and share backup**, authenticate, and save the file outside the phone.

Keep the password separately from the file. If file sharing was interrupted, use **Share encrypted backup** to save the archive that was created. A file left only inside VOUT will not help if the phone or its app data is lost.

If export is blocked by an unfinished operation or an RGB repair warning, preserve the app data and resolve that condition. Do not delete the wallet to make the warning disappear.

## Check the file you saved

Under **Check an exported backup**, choose **Choose backup file**, enter the password for that file, and select **Check backup file**.

A successful check means the file passed local integrity and wallet-data checks. It does not synchronize with the network, activate a wallet, or prove a complete restore will succeed. It leaves the current wallet in place.

## Restore on another device

Keep the old device offline before restoring an RGB wallet. Do not continue using two copies of the same RGB state.

On the destination device, choose the VOUT backup import flow, select the file, enter its password, and confirm **The old wallet device is offline**. Choose **Restore wallet** and wait for validation and activation to finish.

The backup must match the selected network. Restore does not merge with or overwrite an existing account of the same identity. If VOUT reports an invalid archive, unresolved payment, or failed validation, keep the file and the original device data and [contact support](/guide/guides/troubleshooting).

After a successful restore, check the account, Bitcoin balance, RGB assets, and transfer records. Complete a small transfer you control before treating the recovery test as finished. Keep the backup afterwards.
