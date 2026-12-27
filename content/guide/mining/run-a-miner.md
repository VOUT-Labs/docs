---
title: Run a miner and bind it to VOUT
description: Build the miner, scan its binding code in VOUT and start the node on your computer.
---
# Run a miner and bind it to VOUT

Build the miner from source on your computer. Use VOUT on your phone to bind it.

## Set up the miner

1. Run `cargo build -p vout-miner --offline` from the source checkout.
2. Set `MINER_DATA_DIR` to a separate data directory for this node.
3. Run the `vout-miner init` command from the miner README with settings for your wallet’s current network.
4. Save the node ID it prints.
5. Run `vout-miner bind --data-dir "$MINER_DATA_DIR"`.

Leave the terminal open. The QR code expires in 10 minutes.

## Bind the miner on your phone

1. Open **Scan** in VOUT.
2. Scan the QR code.
3. Compare **Miner node** with the node ID from setup.
4. Check **Network** and **Code expires in**.
5. Tap **Bind miner**.
6. Save your seat number when you see **Miner bound**.
7. Tap **Done**.

Wait for the miner to pick up its seat automatically.

## Start mining

1. Run `vout-miner register --data-dir "$MINER_DATA_DIR"`.
2. Run `vout-miner run --data-dir "$MINER_DATA_DIR"`.

Keep the miner running so it can check in each epoch. You can close VOUT.

## Why didn’t the miner bind?

| Message excerpt | What to do |
| --- | --- |
| This bind code is invalid or has expired. | Run `vout-miner bind` again for a fresh code. |
| This miner is on a different network from this wallet. | Switch the wallet network, then scan again. |
| This wallet already has a miner bound. | Use the miner bound to this account. |
| This phone has already been used to bind a miner. | Use the existing miner. Each phone can bind once. |
| This miner is already bound to a wallet. | Open the wallet you used to bind this node. |
| This phone could not be verified, so the miner was not bound. | Retry device verification with a fresh code. |
| Sign in to your VOUT account | Sign in, then scan the code again. |
| Miner binding is not available on this network | Use a network that supports binding on both devices. |
| Network trouble kept the miner from being bound. | Check your connection and scan the code again. |
| The miner could not be bound. | Scan a new code on the miner. |
