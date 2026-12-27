---
title: Pay and get paid with addresses
description: Users pay your project address from your page, your backend pays users' addresses, and an event stream reports every payment.
---

# Pay and get paid with addresses

```js
// In your page, after wallet_connect and wallet_signIn:
const { address: playerAddress } = await provider.request({
  method: "ln_getAddress",
  params: { accountId }
});

// The player pays a round to your project address.
const payment = await provider.request({
  method: "ln_payAddress",
  params: {
    accountId,
    clientRequestId: `bet:${roundId}`,
    address: projectAddress,
    asset: DOGE,                    // Canonical RGB contract ID
    amount: "10000000000",          // 100 DOGE at precision 8
    reference: roundId
  }
});
// payment.state is "succeeded": the funds are in your project account.
```

RWP addresses give a DApp a contract-like payment model without invoices:

- **Users pay the project address.** Your project account has one address at your origin, registered when you approve a [DApp server session](/developers/guides/server-sessions). Pages pay it with `ln_payAddress`.
- **The project pays users' addresses.** Each user has a member address at your origin. Your backend pays it with the same `ln_payAddress` over the [server API](/developers/server-api).
- **Members can pay each other.** A page can pay another member's address at your origin, such as a referral or a tip. Your backend sees it as `payment.transferred` with both member addresses.
- **Events replace polling.** Your backend reads `payment.received`, `payment.sent`, `payment.transferred`, `address.changed` and `session.changed` from `ln_getEvents`.

Address payments settle inside the wallet service: instantly, with no fee, and the response is final. Use them for game rounds, rewards, token distributions and refunds in BTC or any RGB asset the service supports. Detect `ln_getAddress` and `ln_payAddress` in `wallet_getCapabilities` and request both in `wallet_connect`, with the contract IDs you will use.

## 1. Get the user's address

`ln_getAddress` returns the user's member address for your origin:

```json
{
  "address": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
  "network": "bitcoin:testnet4",
  "role": "member",
  "state": "active"
}
```

The first call shows "Let {origin} send you payments" in the wallet. Call it from a user action, such as a "Play" button. Approval activates the address; a rejection fails 4001. Later calls return without a prompt.

When the wallet lists `address` in `connectExtensions`, request `ln_getAddress` in `wallet_connect` with `address: true` instead: the activation is part of the connection approval and the result's `address` field holds this object. See [Connect and sign in with one approval](/developers/guides/sign-in#connect-and-sign-in-with-one-approval).

If the user later deactivates the address in the wallet, `ln_getAddress` returns `state: "inactive"` without a prompt, and payouts to it fail 4300 `address_inactive` with nothing debited. Only the user can reactivate it, in the wallet. Show a message instead of retrying the prompt.

Do not trust an address that a page sends to your backend. The address is derived from the user's [`wallet_signIn`](/developers/guides/sign-in) identity, so your backend recomputes it after verifying sign-in (see [Recompute an address](#recompute-an-address)).

## 2. Take payments from your page

The page pays your project address with `ln_payAddress`. Put your own record ID in `reference`, at most 64 characters from `A-Z a-z 0-9 . _ : -`; the wallet delivers it to your backend unchanged. An optional `memo` (up to 140 UTF-8 bytes) is shown to the payer and delivered with the event.

Without a session, the wallet shows a confirmation with the amount, asset, reference and its verdict on the payee, for example "Project address of example.com". To let a player play many rounds without a prompt each time, ask once for an allowance:

```js
const allowance = await provider.request({
  method: "ln_requestSession",
  params: {
    accountId,
    clientRequestId: `allowance:${day}`,
    label: "Quick play",
    methods: ["ln_payAddress", "ln_getPayment"],
    budgets: [{ asset: DOGE, amount: dailyAmount, period: "daily", maxPaymentAmount: maxBet }],
    payees: [projectAddress],
    expiresAt
  }
});
// Pass sessionId: allowance.sessionId to ln_payAddress.
```

Let the player choose `dailyAmount`; the wallet may lower it, so use the granted budget. `payees` lists up to four addresses the allowance may pay; without it, an allowance pays only your origin's project address. A payment over the budget or to another address fails 4300 without a fallback prompt. See [Lightning sessions](/developers/guides/lightning-sessions) for budget windows.

The `ln_payAddress` result is final, but treat it as a hint in the page. Your backend confirms the payment from its event stream.

## 3. Receive payments on your backend

```json
{
  "id": "event-1042",
  "type": "payment.received",
  "at": "2030-01-01T00:00:00Z",
  "payment": {
    "operationId": "operation-7",
    "address": "tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv",
    "from": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
    "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
    "amount": "10000000000",
    "reference": "round-42",
    "memo": null
  }
}
```

Run the [event loop](/developers/guides/server-sessions#5-run-the-event-loop) and, for each `payment.received`:

1. Find the open record by `reference`. Ignore an `operationId` you already recorded; delivery is at least once.
2. Check `asset` and the exact `amount`.
3. Check `from`. It is the payer's member address when the payment came from your origin's own page and that address is active; otherwise it is `null`.
4. Record the payment and act on it, such as drawing the round result once.

A payment that matches nothing, or arrives after its round closed, stays in your project account. Refund it with `ln_payAddress` to `from`.

## 4. Pay users from your backend

```json
{
  "jsonrpc": "2.0",
  "id": "9",
  "method": "ln_payAddress",
  "params": {
    "clientRequestId": "payout:round-42",
    "address": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
    "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
    "amount": "19600000000",
    "reference": "round-42"
  }
}
```

Derive `clientRequestId` from your record, so a retry after a timeout returns the same payment instead of paying twice. The wallet service checks the address, your session's payees and limits and your balance, then debits and credits in one step.

| Result | Meaning | Action |
| --- | --- | --- |
| `state: "succeeded"` | Paid; `fee` is `"0"` | Mark the payout paid |
| 4300 `address_inactive` | The user deactivated the address | Keep the payout owed; retry after an `address.changed` event shows `active` |
| 4300 `unknown_address` | No such address on this wallet service | Check the address |
| 4300 `insufficient_funds` | Your project account is short | Fund it, then retry the same call |
| 4300 `limit` / `payee` | Session limit or payee restriction | Review the session's limits |
| 4901 | Address of another network | Use the session network |
| -32602 | Malformed address or bad checksum | Fix the address |
| -32000 or a timeout | Outcome unknown | Retry the same call, or read it with `ln_getPayment` |

Every 4300 carries `outcome: "not_submitted"`: nothing was debited.

## Address format

An RWP address is lowercase bech32m with a network prefix:

| Prefix (HRP) | Network | Length |
| --- | --- | --- |
| `vra` | Bitcoin Mainnet | 44 characters |
| `tvra` | Bitcoin Testnet4 | 45 characters |

```text
payload = 0x00 || taggedHash("RWP/address/v1", role || identity)[0..20]
address = bech32m(hrp, payload)
```

`identity` is the 32-byte x-only key that `wallet_signIn` returns for the account at your origin. `role` is one byte: `0x00` for a member, `0x01` for a project. `taggedHash` is the BIP340 tagged hash. The 21-byte payload is split into 5-bit groups with zero padding. The same seed gives the same addresses in any conforming wallet; addresses at different origins cannot be linked.

### Recompute an address

```js
import { createHash } from "node:crypto";

const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const sha256 = data => createHash("sha256").update(data).digest();
const taggedHash = (tag, data) => { const t = sha256(tag); return sha256(Buffer.concat([t, t, data])); };

function polymod(values) {
  const G = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
  let chk = 1;
  for (const v of values) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i++) if ((top >>> i) & 1) chk ^= G[i];
  }
  return chk >>> 0;
}

export function rwpAddress(network, role, identityHex) {
  const hrp = { "bitcoin:mainnet": "vra", "bitcoin:testnet4": "tvra" }[network];
  const roleByte = { member: 0, project: 1 }[role];
  const hash = taggedHash("RWP/address/v1", Buffer.concat([Buffer.from([roleByte]), Buffer.from(identityHex, "hex")]));
  const payload = Buffer.concat([Buffer.from([0]), hash.subarray(0, 20)]);
  const data = [];
  let acc = 0, bits = 0;
  for (const byte of payload) {
    acc = (acc << 8) | byte; bits += 8;
    while (bits >= 5) { bits -= 5; data.push((acc >>> bits) & 31); }
    acc &= (1 << bits) - 1;
  }
  if (bits) data.push((acc << (5 - bits)) & 31);
  const expanded = [...hrp].map(c => c.charCodeAt(0) >> 5).concat(0, [...hrp].map(c => c.charCodeAt(0) & 31));
  const mod = polymod(expanded.concat(data, [0, 0, 0, 0, 0, 0])) ^ 0x2bc830a3;
  const checksum = Array.from({ length: 6 }, (_, i) => (mod >>> (5 * (5 - i))) & 31);
  return hrp + "1" + data.concat(checksum).map(v => CHARSET[v]).join("");
}
```

Compare the recomputed address with the one the page reports, and store it with the user. Validate any address you receive the other way round: decode it with a bech32m library, then require your network's prefix, a 21-byte payload and version byte `0x00`.

### Test vectors

These use the [`wallet_signIn` identity vectors](/developers/guides/sign-in#test-vectors) (seed `abandon` ×11 `about`). The full set, including an activation signature and invalid encodings, is in [rwp-address-vectors.json](/wallet-provider/rwp-address-vectors.json).

| Identity | Role | Address |
| --- | --- | --- |
| Testnet4, account 0, `https://example.com` | member | `tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak` |
| Testnet4, account 0, `https://example.com` | project | `tvra1qq3fc8kpls4kt67ffgxmrp6tsczwztw9fyvq889w` |
| Mainnet, account 0, `https://example.com` | member | `vra1qrlh54ud8fdd60r82kxrfd0672rlsx0wxq3j6vy9` |
| Mainnet, account 0, `https://example.com` | project | `vra1qzyjsd60yy6z6sjnf5rtghtwfx3dx6nc85phs4tj` |
| Testnet4, account 1, `https://example.com` | member | `tvra1qrcntndpaqxtlmymtu2qezykdndgkk4cc5faf3nv` |
| Testnet4, account 1, `https://example.com` | project | `tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv` |
| Testnet4, account 0, `https://app.example.com` | member | `tvra1qz6p0afx87m49se0nqq6n0tkj8gaqt6tws9uvnd0` |
| Testnet4, account 0, `https://app.example.com` | project | `tvra1qq24dvsjuake7s548sm75zw542dzkr6q2qhwlcn4` |

## Payment links

Show your project address as a link or QR code so a user can pay from any conforming wallet:

```text
rwp:tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv?asset=contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M&amount=10000000000&reference=round-42
```

See [payment requests and links](/developers/payment-links#rwp-address-links).

## Privacy and trust

- A member address is a persistent pseudonym for one user at your origin, like the sign-in identity. It reveals no Bitcoin address or balance.
- `from` is disclosed only for payments made from your own origin's page with an active address. A payment made any other way arrives with `from: null`.
- In 1.2 an address works within the wallet service that registered it; `unknown_address` means the payee is not known to the payer's wallet service.
- The wallet registers an address by signing `RWP-ADDRESS/1`, the network, your origin and the address with the identity key. You never handle that signature; the [specification](/developers/implementing#9-serve-address-payments) defines it for wallet implementers.
