---
title: Server API reference
description: Sign DApp backend requests to the RWP server-session endpoint, read the event stream, handle errors and test against published vectors.
---

# Server API reference

```http
POST /v1/rwp/server HTTP/1.1
Host: ln.example.com
Content-Type: application/json
Authorization: RWP1-Ed25519 key="k1_If4x36FUomFia_hUBG_SJxt77UtqvkWq", ts="1893456000", nonce="AAECAwQFBgcICQoLDA0ODw", sig="…"

{"jsonrpc":"2.0","id":"1","method":"ln_payAddress","params":{"clientRequestId":"payout:round-42","address":"tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak","asset":"contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M","amount":"19600000000","reference":"round-42"}}
```

A DApp backend calls this API with an approved [server session](/developers/guides/server-sessions). Each request carries one JSON-RPC 2.0 call and an Ed25519 signature over the network, host, path, key, time, nonce and body hash. The wallet service enforces the session's methods, limits, payee restriction and expiry before any effect. The example above pays a game win of 196 RGB DOGE to a player's [address](/developers/guides/addresses).

## Endpoint

Read the endpoint from `ln_getInfo` in the wallet that approved the session:

```json
{ "serverSessions": { "endpoint": "https://ln.example.com/v1/rwp/server" } }
```

Each network has its own endpoint, keys and sessions. Store the endpoint with the session; do not derive it from a page or from user input.

`GET` on the endpoint returns public discovery data without authentication:

```json
{
  "specVersion": "1.2.0",
  "network": "bitcoin:testnet4",
  "methods": ["ln_getInfo", "ln_getSession", "ln_revokeSession", "ln_rotateServerKey", "ln_getAddress", "ln_getEvents", "ln_getPayment", "ln_payAddress", "ln_getBalance", "ln_makeInvoice", "ln_getInvoice", "ln_sendPayment", "ln_payLightningAddress"],
  "keyTypes": ["ed25519"],
  "clockSkewSeconds": 120,
  "maxBodyBytes": 16384,
  "ratePerMinute": 6000,
  "maxRatePerMinute": 60000
}
```

Check `network` and `specVersion` before you sign requests. `methods` lists what the endpoint implements; your session can call only the subset it was granted.

## Authorization header

```text
Authorization: RWP1-Ed25519 key="{keyId}", ts="{ts}", nonce="{nonce}", sig="{sig}"
```

| Parameter | Value |
| --- | --- |
| `key` | `keyId`: `k1_` followed by the first 32 characters of unpadded base64url(SHA-256(32-byte public key)) |
| `ts` | Current Unix time in seconds, as a decimal string |
| `nonce` | 16 fresh random bytes, unpadded base64url (22 characters) |
| `sig` | Pure Ed25519 (RFC 8032) signature over the canonical bytes, unpadded base64url (86 characters) |

Send the four parameters in this order, quoted, each exactly once. The service rejects a missing, duplicate, reordered or unknown parameter.

## Canonical signed bytes

```text
RWP-SERVER-REQUEST/1
{network}
POST
{host}
{path}
{keyId}
{ts}
{nonce}
{bodySha256}
```

| Line | Value |
| --- | --- |
| `network` | `bitcoin:mainnet` or `bitcoin:testnet4`, the session network |
| `host` | Endpoint authority in lowercase, with the port only when it is not 443 |
| `path` | Endpoint path, `/v1/rwp/server` |
| `bodySha256` | Lowercase hex SHA-256 of the exact body bytes you send |

Encode as UTF-8, join lines with LF and add no trailing LF. Hash the bytes you transmit; serialize the body once and sign that serialization. The service rebuilds these bytes from its own network, host and path, so a request signed for another network or service fails.

```js
import { createHash, createPrivateKey, randomBytes, sign } from "node:crypto";

const b64url = bytes => Buffer.from(bytes).toString("base64url");

export async function callServer({ endpoint, network, keyId, privateKeyPkcs8, method, params, id }) {
  const url = new URL(endpoint);
  const body = JSON.stringify({ jsonrpc: "2.0", id, method, params });
  const ts = String(Math.floor(Date.now() / 1000));
  const nonce = b64url(randomBytes(16));
  const bodySha256 = createHash("sha256").update(body, "utf8").digest("hex");
  const canonical = ["RWP-SERVER-REQUEST/1", network, "POST", url.host.toLowerCase(),
    url.pathname, keyId, ts, nonce, bodySha256].join("\n");
  const key = createPrivateKey({ key: privateKeyPkcs8, format: "der", type: "pkcs8" });
  const sig = b64url(sign(null, Buffer.from(canonical, "utf8"), key));
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `RWP1-Ed25519 key="${keyId}", ts="${ts}", nonce="${nonce}", sig="${sig}"`
    },
    body,
    redirect: "error"
  });
  return response.json(); // A JSON-RPC 2.0 response object.
}
```

`url.host` omits the default port, matching the `host` rule. Keep the private key in a file readable only by the server process, or in a key manager. Never send it to a browser.

## Time and nonce rules

- The service accepts `ts` within 120 seconds of its own clock in either direction. Keep the server clock synchronized.
- Each nonce is single-use per key. The service remembers it for at least 600 seconds and rejects a reuse with `nonce_reused`.
- Generate a new `ts`, nonce and signature for every transmission, including a retry of the same JSON-RPC call. The idempotency key is `clientRequestId` in the body, not the nonce.

## Request body

- Exactly one JSON-RPC 2.0 request object with an `id`; no batches or notifications.
- `Content-Type: application/json`, at most 16,384 bytes.
- Named parameters only. Unknown fields fail with -32602.
- The key selects the session and its account, so omit `accountId` and `sessionId`. If you pass them, they must name the session's own.
- Use the 1.1 request forms: `kind` for `ln_sendPayment`; `asset` and `amount` for `ln_makeInvoice`.

Responses are JSON-RPC 2.0 response objects. Branch on the JSON-RPC error `code` and `data`, not on the HTTP status or message text. The service rejects bodies it cannot parse, or that exceed the size limit, with an HTTP 4xx status before JSON-RPC processing.

## Methods

| Method | Availability | Use |
| --- | --- | --- |
| [ln_getAddress](/developers/api/ln_getAddress) | Every session | Your project address, with params `{}` |
| [ln_getEvents](/developers/api/ln_getEvents) | Every session | Payments received and sent, address and session changes |
| [ln_getPayment](/developers/api/ln_getPayment) | Every session | Read a payment your project made |
| [ln_getSession](/developers/api/ln_getSession) | Every session | Current methods, limits, state, keyId and project address |
| [ln_getInfo](/developers/api/ln_getInfo) | Every session | Assets, formats and endpoint |
| [ln_revokeSession](/developers/api/ln_revokeSession) | Every session | Revoke this session |
| [ln_rotateServerKey](/developers/api/ln_rotateServerKey) | Every session | Replace the session key |
| [ln_payAddress](/developers/api/ln_payAddress) | Default grant | Pay a user's address from the project account |
| [ln_getBalance](/developers/api/ln_getBalance) | Default grant | Read the project account's balances |
| [ln_makeInvoice](/developers/api/ln_makeInvoice) | Advanced grant | Create a Lightning invoice |
| [ln_getInvoice](/developers/api/ln_getInvoice) | Advanced grant | Read the service's receive record for an invoice this session created |
| [ln_sendPayment](/developers/api/ln_sendPayment) | Advanced grant | Pay a BOLT11 or supported RGB Lightning request |
| [ln_payLightningAddress](/developers/api/ln_payLightningAddress) | Advanced grant | Pay a BTC Lightning Address |

Other methods return 4200. A method the session was not granted returns 4100. The API reaches no on-chain, swap, RGB transfer or other wallet function.

Pass `expectedAsset`, `expectedAmount` and `maxFee` with `ln_sendPayment` when your server knows what it intends to pay. The wallet rejects a request whose decoded asset or amount differs, or whose fee could exceed `maxFee`, with -32602 and `outcome: "not_submitted"` before any effect.

## Example: a game round in RGB DOGE

A dice game at `https://example.com` takes bets and pays wins in RGB DOGE (precision 8, so 100 DOGE is `10000000000` base units). Its backend holds a server session; its project address is `tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv`.

1. The backend creates round `round-42` and stores the player's member address, recomputed from the player's verified [`wallet_signIn`](/developers/guides/sign-in) identity.
2. The player's page pays the bet to the project address. The `reference` carries the round ID:

```js
await provider.request({
  method: "ln_payAddress",
  params: {
    accountId,
    clientRequestId: "bet:round-42",
    address: projectAddress,
    asset: DOGE,
    amount: "10000000000",
    reference: "round-42",
    memo: "Round 42"
  }
});
```

3. The backend long-polls its events and settles the round when the bet arrives:

```json
{"jsonrpc":"2.0","id":"8","method":"ln_getEvents","params":{"cursor":"c-1041","waitMs":25000}}
```

```json
{
  "jsonrpc": "2.0",
  "id": "8",
  "result": {
    "events": [{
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
        "memo": "Round 42"
      }
    }],
    "cursor": "c-1042",
    "more": false
  }
}
```

   Match `reference` to an open round, check `asset`, `amount` and that `from` is the round's player, draw the result once, then store the cursor.

4. On a win, the backend pays the player with `clientRequestId: "payout:round-42"`, the request shown at the top of this page. The result is final:

```json
{
  "operationId": "operation-8",
  "clientRequestId": "payout:round-42",
  "state": "succeeded",
  "address": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
  "payee": { "role": "member", "origin": "https://example.com" },
  "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
  "amount": "19600000000",
  "fee": "0",
  "reference": "round-42",
  "settledAt": "2030-01-01T00:00:05Z"
}
```

Because the payout key is derived from the round, a retry after a timeout returns the same payment instead of paying twice. If the player deactivated the address, the payout fails 4300 `address_inactive` with nothing debited: keep it owed and retry when an `address.changed` event shows the address active again.

## Events

`ln_getEvents` returns your project's events in order after `cursor`. All server sessions of the project read the same stream, each with its own cursor.

| Type | Contents |
| --- | --- |
| `payment.received` | `payment`: an address payment to your project address. `from` is the payer's member address when the payment came from your own origin's page and that address is active, otherwise `null` |
| `payment.sent` | `payment`: an address payment from your project address, with your `clientRequestId` |
| `address.changed` | `address`: a member address of your origin became `active` or `inactive` |
| `session.changed` | No body; read the session with `ln_getSession` |

- Delivery is at least once. Process each event idempotently by `id`, then persist the returned `cursor`.
- Omit `cursor` to start at the oldest retained event. Events are kept for 30 days; an older cursor fails -32602 with `cursor_expired`. Then restart without a cursor and reconcile open work with `ln_getPayment`.
- `waitMs` (up to 25,000) holds the request until an event arrives. `limit` is 1 to 500, default 100. When `more` is `true`, call again at once.
- Treat `reference` and `memo` as untrusted payer input. A payment you cannot match, or that arrives late, stays in your project account; refund it with `ln_payAddress` to `from` when `from` is present.

## Errors

| Code | `data.reason` | Meaning | Action |
| --- | --- | --- | --- |
| 4100 | `unknown_key` | keyId is not registered on this network | Check the network and key; after a rotation, use the new key |
| 4100 | `bad_signature` | The signature does not match the canonical bytes | Check host, path, network, body hash and key |
| 4100 | `stale_timestamp` | `ts` is more than 120 seconds from the service clock | Synchronize the clock and re-sign |
| 4100 | `nonce_reused` | The key already used this nonce | Re-sign with a fresh nonce |
| 4100 | `revoked` | The session was revoked | Stop effects; read records during recovery |
| 4100 | `expired` | The session expired | Ask the user to extend it or approve a new session |
| 4100 | `ip_not_allowed` | The source address is outside `allowedIps` | Call from an allowed address |
| 4100 | `account_closed` | The user closed the wallet account | Stop using the session |
| 4100 | — | Method or asset not granted | Request a session with that permission |
| 4300 | `limit` | `maxPerTransfer` or `maxNetOutflow` prevented the payment | Wait for the next window or ask for a higher limit |
| 4300 | `payee` | The payee restriction prevented the payment | Pay addresses of your origin, or request `payees: "custodian"` |
| 4300 | `unknown_address` | No address registered on this service and network | Check the address; it may belong to another wallet service |
| 4300 | `address_inactive` | The user deactivated the address | Keep the payment owed; retry after `address.changed` |
| 4300 | `insufficient_funds` | The project account cannot cover the amount | Fund the project account |
| 4200 | — | Method not available on the server API | — |
| 4901 | — | Request for another network, such as a `vra1` address on Testnet4 | Use the session network |
| -32602 | `cursor_expired` | `ln_getEvents` cursor older than 30 days | Restart without a cursor and reconcile |
| -32602 | — | Invalid parameters, a bad address checksum, conflicting `clientRequestId` reuse or an `expected*`/`maxFee` mismatch | Fix the request; do not change the request ID to bypass a conflict |
| -32005 | — | Rate limit | Wait `data.retryAfterMs` milliseconds |
| -32002 | — | The same request is already in progress | Retry the same call later |
| -32004 | — | Operation not found in this session's scope | Not proof of non-payment |
| -32000 | — | Service error; outcome may be unknown | Recover with the same `clientRequestId` |

Authentication failures (all 4100 reasons above except a missing grant) and every 4300 carry `outcome: "not_submitted"`. Handle unknown `data.reason` values by their code.

## Idempotency and recovery

Every effect method takes `clientRequestId`. The service binds the session origin, account, network and `clientRequestId` to the exact intent for at least 30 days, and longer while unresolved. Derive the key from your own record, such as `payout:{roundId}`, and store the parameters before the first call. After a timeout or -32000, repeat the same call with the same `clientRequestId` and a fresh signature; the service returns the original operation. Reusing the key with different parameters fails with -32602.

Read payments with `ln_getPayment` and invoices with `ln_getInvoice`. For 30 days after revocation or expiry, the key can still call `ln_getInfo`, `ln_getSession`, `ln_getAddress`, `ln_getEvents`, `ln_getPayment` and `ln_getInvoice`.

## Rate limits

Each key gets 6,000 requests per minute by default; a service can allow up to 60,000. Discovery reports both values. A long-poll `ln_getEvents` counts as one request however long it waits. Exceeding the limit returns -32005 with `data.retryAfterMs`.

## Test vectors

Download [rwp-server-vectors.json](/wallet-provider/rwp-server-vectors.json). It uses the RFC 8032 test 1 key and fixed inputs:

| Input | Value |
| --- | --- |
| Secret key (hex) | `9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60` |
| Public key (hex) | `d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a` |
| `publicKey` | `11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo` |
| `keyId` | `k1_If4x36FUomFia_hUBG_SJxt77UtqvkWq` |
| Fingerprint | `21FE-31DF-A154-A261` |
| Network | `bitcoin:testnet4` |
| Host and path | `ln.example.com`, `/v1/rwp/server` |
| `ts` | `1893456000` |
| Nonce bytes (hex) | `000102030405060708090a0b0c0d0e0f` |
| `nonce` | `AAECAwQFBgcICQoLDA0ODw` |

Body, exactly as transmitted:

```json
{"jsonrpc":"2.0","id":"1","method":"ln_payAddress","params":{"clientRequestId":"payout:round-42","address":"tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak","asset":"contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M","amount":"19600000000","reference":"round-42"}}
```

`bodySha256` is `87494e22e3f030b4e5626115f36a14dc675e5ca5207385e2374f113c3ec963fe`. The canonical bytes are:

```text
RWP-SERVER-REQUEST/1
bitcoin:testnet4
POST
ln.example.com
/v1/rwp/server
k1_If4x36FUomFia_hUBG_SJxt77UtqvkWq
1893456000
AAECAwQFBgcICQoLDA0ODw
87494e22e3f030b4e5626115f36a14dc675e5ca5207385e2374f113c3ec963fe
```

Ed25519 signatures are deterministic. Sign these bytes with the test key and compare the result with `request.signatureHex` in the vectors file. The file also contains the key proof bytes for in-app and link provisioning, and rejection cases for a changed body, a stale timestamp, a reused nonce, an unknown key and a wrong host or network. Address encoding vectors are in [rwp-address-vectors.json](/wallet-provider/rwp-address-vectors.json).
