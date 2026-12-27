---
title: Run your DApp backend with a server session
description: Provision an Ed25519 server key, get native approval for a DApp server session, receive your project address, pay users and read events.
---

# Run your DApp backend with a server session

```js
const session = await provider.request({
  method: "ln_requestServerSession",
  params: {
    accountId,
    clientRequestId: savedSessionRequestId,
    label: "Dice game",
    publicKey,          // From your backend; the private key never leaves it.
    proof,              // Your backend's signature over the key proof bytes.
    methods: ["ln_payAddress", "ln_getBalance"],
    limits: [{
      asset: DOGE,
      maxPerTransfer: "100000000000",                               // 1,000 DOGE
      maxNetOutflow: { amount: "1000000000000", period: "day" }     // 10,000 DOGE
    }],
    payees: "origin",
    expiresAt
  }
});
// Send session.sessionId, session.keyId and session.projectAddress to your backend.
```

A DApp server session lets your backend act for your project account while the phone is closed. The project owner approves it once in the wallet. Your backend then signs each call to the [server API](/developers/server-api) with its own Ed25519 key. The page never holds a payment credential.

Approval also registers your **project address**, the `tvra1…` (Testnet4) or `vra1…` (Mainnet) address of your project account at your origin. Users pay it from your page; your backend pays users' addresses and reads an event stream. See [Pay and get paid with addresses](/developers/guides/addresses) for the model.

Detect the `lightning-server` profile in `wallet_getCapabilities` and read `serverSessions.endpoint` from `ln_getInfo` before offering this flow.

## 1. Create the server key

Generate an Ed25519 key pair on the backend that will sign requests, and store the private key where only that process can read it, such as a file with mode 0600 or a key manager. Derive the public values:

| Value | Rule |
| --- | --- |
| `publicKey` | Unpadded base64url of the 32-byte RFC 8032 public key |
| `keyId` | `k1_` + first 32 characters of unpadded base64url(SHA-256(public key)) |
| Fingerprint | First 8 bytes of SHA-256(public key) as uppercase hex in groups of four, such as `21FE-31DF-A154-A261` |

Print the fingerprint in your admin tools. The wallet shows the same value during approval, so the project owner can confirm that the key belongs to your backend.

## 2. Sign the key proof

The proof shows that the requesting backend holds the key and binds it to one network, origin and request. Sign these lines with the private key, joined by LF with no trailing LF:

```text
RWP-SERVER-KEY/1
{network}
{origin}
{accountId}
{clientRequestId}
{publicKey}
```

`origin` is your DApp's exact HTTPS origin, such as `https://example.com`. Encode the 64-byte signature as unpadded base64url. Use a new `clientRequestId` for each provisioning attempt and keep it with the key.

## 3. Get approval

### From your admin page

1. Open your admin page in the wallet's browser with the project account and connect from a user action.
2. Ask your backend for `publicKey` and a `proof` that uses the granted `accountId` and a new `clientRequestId`.
3. Call `ln_requestServerSession` from a button handler. The wallet takes your origin from the authenticated page and records `originProof: "browser"`.
4. Send the returned `sessionId`, `keyId`, `projectAddress` and limits to your backend. The result contains no secret.

### From a link or QR code

Use this path when your backend has no admin page, for example from a command-line tool.

1. Build the provisioning payload: a JSON object with `version` (`1`), `network`, `origin`, `clientRequestId`, `label`, `publicKey`, `proof`, `requestExpiresAt` and any of `methods`, `limits`, `payees`, `expiresAt` and `allowedIps`. The owner picks the account in the wallet, so the `accountId` line of the proof is empty.
2. Set `requestExpiresAt` no more than 15 minutes ahead and keep the decoded payload under 16 KiB.
3. Encode the UTF-8 JSON as unpadded base64url and show it as a link or QR code in the wallet's scheme. VOUT uses `vout://rwp/server-session?p={payload}`.
4. After approval, call `ln_getSession` on the server API with empty params to read the session bound to your key, and `ln_getAddress` with empty params to read your project address.

Publish your key so the wallet service can prove your origin for link provisioning:

```json
{
  "version": 1,
  "keys": [
    { "network": "bitcoin:testnet4", "publicKey": "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo" }
  ]
}
```

Serve it at `https://{origin}/.well-known/rwp-server.json` over HTTPS without redirects. When it lists the requested network and key, the session records `originProof: "well-known"`; otherwise `none`. On Mainnet, a session that can pay requires `browser` or `well-known`. On Testnet4 the wallet warns about an unproven origin.

## 4. Choose methods and limits

The owner reviews the origin and its proof, your label (marked as site-supplied text), the key fingerprint, network and account, the project address, permissions, limits, payee restriction and expiry, then approves with device authentication. The owner can only lower what you request. Check the returned session before you rely on it.

| Methods | Grant |
| --- | --- |
| `ln_getAddress`, `ln_getEvents`, `ln_getPayment`, `ln_getSession`, plus `ln_getInfo`, `ln_revokeSession`, `ln_rotateServerKey` | Always |
| `ln_payAddress`, `ln_getBalance` | Requested by default when you omit `methods` |
| `ln_makeInvoice`, `ln_getInvoice`, `ln_sendPayment`, `ln_payLightningAddress` | Advanced: only when you list them |

No budget is required. Add `limits` to cap what a stolen key could move:

| Limit | Meaning |
| --- | --- |
| `maxPerTransfer` | Largest single payment in the asset, fees included |
| `maxNetOutflow` | `{amount, period}`: payments out plus fees minus address payments received at your project address, per UTC `day`, `week` or `month` |

A game that pays out roughly what it takes in has a small net outflow even at high volume, so `maxNetOutflow` bounds a loss without throttling normal play. An asset without a limit is bounded only by the project account's balance. A payment over a limit fails with 4300 `limit` and nothing is debited.

| Setting | Default | Options |
| --- | --- | --- |
| `payees` | `origin`: pay member addresses of your origin only | `custodian`: any address or invoice of this wallet service on the same network; `any`: any valid payee |
| `expiresAt` | 90 days after approval | Up to 365 days |
| `allowedIps` | Any source address | Up to 8 CIDR ranges |

Keep `payees: "origin"` when you pay your own users, such as winnings, rewards or token distributions; a stolen key then cannot pay anyone else. Paying invoices or Lightning Addresses with the advanced methods needs `custodian` or `any`.

## 5. Run the event loop

Sign every call as described in the [server API reference](/developers/server-api). A backend needs one loop:

```js
let cursor = await db.loadCursor();             // undefined on first start
for (;;) {
  const { events, cursor: next } = await callServer({
    endpoint, network, keyId, privateKeyPkcs8, id: crypto.randomUUID(),
    method: "ln_getEvents", params: cursor ? { cursor, waitMs: 25000 } : { waitMs: 25000 }
  }).then(r => r.result);
  for (const event of events) await handle(event); // Idempotent by event.id
  await db.saveCursor(next);
  cursor = next;
}
```

| Event | Typical handling |
| --- | --- |
| `payment.received` | Match `reference` to an open round or claim; check `asset`, `amount` and `from`; record it once by `operationId` |
| `payment.sent` | Mark the payout with this `clientRequestId` as paid |
| `payment.transferred` | One of your members paid another member on your site, such as a referral transfer; check `from`, `address`, `asset` and `amount`; record it once by `operationId` |
| `address.changed` | Retry payouts owed to an address that became `active` |
| `session.changed` | Re-read the session with `ln_getSession`; stop payouts if it was revoked |

To pay a user, call `ln_payAddress` with a `clientRequestId` derived from your record, such as `payout:{roundId}`. The response is final: `state: "succeeded"` with `fee: "0"`, or an error with `outcome: "not_submitted"`. A retry with the same `clientRequestId` returns the same payment.

Handle errors by `data.reason`. If you cannot match a received payment, or it arrives after the round closed, refund it to `from` when present.

## 6. Manage the lifecycle

| Action | Who | Effect |
| --- | --- | --- |
| Revoke | Owner in the wallet (one session or all sessions of your origin), or your backend with `ln_revokeSession` | New effects stop at the next request |
| Extend | Owner in the wallet, before expiry or up to 30 days after | Same key, new review of limits and expiry |
| Rotate | Your backend with `ln_rotateServerKey`, signed by the current key | New key; same session, limits, usage and project address |
| Recover | Your backend, for 30 days after revocation or expiry | Read-only: `ln_getInfo`, `ln_getSession`, `ln_getAddress`, `ln_getEvents`, `ln_getPayment`, `ln_getInvoice` |
| Close | Owner closes the wallet account | Requests fail with 4100 `account_closed` |

Your project address accepts payments while the project has an active server session at your origin. Without one, payments to it fail 4300 `address_inactive` before anything is debited, so users never pay a backend that cannot see the payment.

The wallet lists server sessions with their fingerprint, project address, limit usage, last use and source address, and an audit log of every request. It notifies the owner about a request from a new address, a key rotation and net outflow reaching 80% and 100% of a limit.

Rotate the key on a schedule and whenever it may be exposed. Sign the rotation proof with the new key, using the session's network, origin and `accountId` and a new `clientRequestId`. If the rotation response is lost, retry signed by the new key; `unknown_key` means the rotation did not happen.

> **Warning:** Anyone with the private key can act within the session's limits and payees until the owner revokes it or you rotate the key. Set limits that match your payouts, keep `payees: "origin"` unless you need more, and set `allowedIps` when your servers have fixed addresses.
