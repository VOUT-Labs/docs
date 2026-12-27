---
title: Sign in with a wallet
description: Sign users in with a stable per-site RWP identity, verify the BIP340 signature on your server, or prove a Bitcoin address with BIP-322.
---

# Sign in with a wallet

```js
const signed = await provider.request({
  method: "wallet_signIn",
  params: { accountId, challenge }
});
// signed.identity is this user's stable key for your site on this network.
```

`wallet_signIn` returns a key that the wallet derives for your exact origin. The same user gets the same identity on every visit and on every device restored from the same seed, without sharing a Bitcoin address. Detect `wallet_signIn` in the capabilities and request it in `wallet_connect`.

Use [`btc_signMessage`](#prove-a-bitcoin-address) instead when your application must know a specific Bitcoin address.

## Connect and sign in with one approval

When the wallet lists `signIn` in `connectExtensions`, pass the challenge to `wallet_connect`. The user approves the connection and the sign-in on one screen, and the result carries the `wallet_signIn` result. Add `address: true` with `ln_getAddress` to also receive the user's [address](/developers/guides/addresses) for your origin in the same approval.

```js
const capabilities = await provider.request({ method: "wallet_getCapabilities" });
const extensions = capabilities.connectExtensions ?? [];
const methods = ["wallet_signIn", "ln_getAddress", "ln_payAddress"];
const connection = await provider.request({
  method: "wallet_connect",
  params: {
    permissions: { methods, contracts: [] },
    ...(extensions.includes("signIn") ? { signIn: { challenge } } : {}),
    ...(extensions.includes("address") ? { address: true } : {})
  }
});
const accountId = connection.accounts[0].id;
const signed = connection.signIn ?? (connection.permissions.methods.includes("wallet_signIn")
  ? await provider.request({ method: "wallet_signIn", params: { accountId, challenge } })
  : null);
```

Each extension requires its method in `permissions.methods`; otherwise the wallet rejects the request with -32602. If the user does not grant a method, its field is absent. Verify `connection.signIn` exactly like a `wallet_signIn` result. A wallet without `connectExtensions` takes the separate calls shown above.

## 1. Create a server challenge

Store the expected network and the complete challenge in the authenticated browser session. Generate a single-use nonce with at least 128 bits of entropy, encoded as 16–128 alphanumeric characters; 32 random hexadecimal characters meet this requirement.

| Field | Required | Value |
| --- | --- | --- |
| domain | Yes | Authority of your canonical origin, including a non-default port; no credentials |
| uri | Yes | Absolute HTTPS URI on the same origin, without credentials |
| version | Yes | String `1` |
| statement | No | Nonempty printable ASCII, without line breaks |
| nonce | Yes | Fresh server-generated nonce |
| issuedAt | Yes | RFC 3339 UTC timestamp ending in `Z` |
| expirationTime | Yes | Short-lived UTC expiry after issuedAt |
| notBefore | No | Earliest acceptable UTC time, before expirationTime |
| requestId | No | Nonempty RFC 3986 pchar identifier; not a payment request key |
| resources | No | Nonempty ordered list of absolute URI strings |

The wallet takes your origin from its authenticated connection to the page, never from the challenge. It rejects a `domain` that differs from that origin, a cross-origin `uri`, iframes and stale documents. Network comes from the wallet; store your expected network and compare the response. Resources describe authentication scope; neither the wallet nor your verifier fetches them.

### Choose one canonical origin

The identity depends on the exact origin string: scheme, lowercase host and any non-default port. `https://example.com`, `https://www.example.com`, `https://example.com:8443` and `https://example.pages.dev` produce four unrelated identities for the same user. Serve sign-in from one origin and redirect the others to it before the wallet connects. Changing the origin later gives every user a new identity.

## 2. Review the exact message

```text
{domain} wants you to sign in with your RWP identity:
{identity}

{statement}

URI: {uri}
Version: {version}
Network: {network}
Nonce: {nonce}
Issued At: {issuedAt}
Expiration Time: {expirationTime}
Not Before: {notBefore}
Request ID: {requestId}
Resources:
- {resources[0]}
- {resources[1]}
```

```js
function identityMessage(identity, network, c) {
  let message = `${c.domain} wants you to sign in with your RWP identity:\n${identity}\n\n`;
  if (c.statement !== undefined) message += `${c.statement}\n`;
  message += `\nURI: ${c.uri}\nVersion: ${c.version}\nNetwork: ${network}`;
  message += `\nNonce: ${c.nonce}\nIssued At: ${c.issuedAt}`;
  message += `\nExpiration Time: ${c.expirationTime}`;
  if (c.notBefore !== undefined) message += `\nNot Before: ${c.notBefore}`;
  if (c.requestId !== undefined) message += `\nRequest ID: ${c.requestId}`;
  if (c.resources !== undefined) {
    message += "\nResources:" + c.resources.map(uri => `\n- ${uri}`).join("");
  }
  return message;
}
```

Use UTF-8 with LF, no BOM and no trailing newline. When statement is absent, three LF bytes follow the identity. Omit absent optional lines entirely; reject empty optional fields and empty resource lists. Preserve bytes and resource order without trimming, normalization or URI decoding. Reject control characters, malformed fields and messages over 8,192 UTF-8 bytes.

The wallet shows the origin, network, account, statement and expiry, and states that signing does not authorize payments. The user can turn on automatic sign-in for your site; the wallet then signs later challenges without a prompt while your connection grant is current and the wallet is unlocked.

## 3. Verify the signature

The result contains `identity` (64 hex characters, a BIP340 x-only public key), `network`, `message`, `signature` (128 hex characters) and `format: "bip340-rwp-v1"`. The signature is BIP340 Schnorr over a tagged hash of the message:

```text
digest = SHA256(SHA256("RWP/sign-in/v1") || SHA256("RWP/sign-in/v1") || UTF-8 message)
```

```js
import { schnorr } from "@noble/curves/secp256k1.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { concatBytes, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";

function taggedHash(tag, data) {
  const tagHash = sha256(utf8ToBytes(tag));
  return sha256(concatBytes(tagHash, tagHash, data));
}

export function verifyIdentitySignIn(stored, result, now = Date.now()) {
  const { challenge, network } = stored; // Loaded from your server-side session.
  if (result.format !== "bip340-rwp-v1" || result.network !== network) throw new Error("Unexpected format or network");
  if (!/^[0-9a-f]{64}$/.test(result.identity) || !/^[0-9a-f]{128}$/.test(result.signature)) throw new Error("Malformed result");
  const message = identityMessage(result.identity, network, challenge);
  if (result.message !== message) throw new Error("Message mismatch");
  const start = Date.parse(challenge.notBefore ?? challenge.issuedAt);
  if (!(Date.parse(challenge.issuedAt) <= now && start <= now && now < Date.parse(challenge.expirationTime))) {
    throw new Error("Challenge outside its time bounds");
  }
  const digest = taggedHash("RWP/sign-in/v1", utf8ToBytes(message));
  if (!schnorr.verify(hexToBytes(result.signature), digest, hexToBytes(result.identity))) {
    throw new Error("Invalid signature");
  }
  return { network, identity: result.identity }; // Then consume the nonce atomically.
}
```

The snippet uses `@noble/curves` and `@noble/hashes`. Rebuild the message from your stored challenge; never verify the returned message string on its own.

## 4. Create the application session

1. Load your unused challenge from the authenticated browser session and compare every field, including optional fields and ordered resources.
2. Enforce `issuedAt <= now < expirationTime` and, when present, `notBefore <= now`. Set a maximum challenge age and a bounded clock-skew policy.
3. Verify the signature as above.
4. Atomically consume the nonce. Reject a concurrent replay.
5. Find or create the user account keyed by `(network, identity)`. Mainnet and Testnet4 identities are different keys.

The signature proves control of the identity for this challenge. It does not authorize payments and discloses no address or balance.

## Identity and privacy

Wallets derive the identity with hardened BIP32 from the wallet seed:

```text
m / 1381453873' / coin' / account' / o0' / o1' / o2' / o3'
```

`coin` is 0 on Mainnet and 1 on Testnet4. `o0`..`o3` are the first 16 bytes of `taggedHash("RWP/identity/v1", ASCII origin)`, read as four big-endian 32-bit integers, each masked with `0x7fffffff`. The same seed, passphrase, account, network and origin produce the same identity in every conforming wallet, so a restore on another device keeps the user's account on your site.

The identity is a persistent pseudonym. Your site sees the same key on every sign-in, but another origin receives an unrelated key, so two sites cannot link a user by comparing identities. A user who wants a separate identity on your site signs in with another wallet account. Identities do not rotate; if a user loses the seed, recover their account through your own support process.

The identity also determines the user's RWP address at your origin, so your backend can pay a signed-in user without asking the page for an address. See [Pay and get paid with addresses](/developers/guides/addresses#recompute-an-address).

### Test vectors

Seed: BIP39 mnemonic `abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about`, no passphrase.

| Network | Account | Origin | Identity |
| --- | --- | --- | --- |
| Testnet4 | 0 | `https://example.com` | `9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9` |
| Mainnet | 0 | `https://example.com` | `7e0b2d1deecff83760545d09484bc95ce62fcebcd271c9645a7b7242d4f50202` |
| Testnet4 | 1 | `https://example.com` | `1a71d13be0ef4666edd3524679b07cde0c4c530d6816ef5a143ed8f727cde35e` |
| Testnet4 | 0 | `https://app.example.com` | `6503eeb4b699aca47bdd05f1e26d65e09e20e2840bab8ad4ac7d90058873edc5` |

For the first identity and this message:

```text
example.com wants you to sign in with your RWP identity:
9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9

Sign in to Example.

URI: https://example.com/login
Version: 1
Network: bitcoin:testnet4
Nonce: 0123456789abcdef0123456789abcdef
Issued At: 2030-01-01T00:00:00Z
Expiration Time: 2030-01-01T00:05:00Z
```

| Value | Hex |
| --- | --- |
| Digest | `29e73df3a5b655193c81e221edaf3894b3374063d105dc45408a1d819f1e7ca1` |
| Signature, all-zero auxiliary randomness | `8c6e7befbbeef4aa981669566046202eb0a85ffe6b8584d59a341e5805d7aab56415575473d809b9e15e62bd94a6614ddfc41044dfffbcb02ad94b7f2a864153` |

Wallets sign with fresh auxiliary randomness, so real signatures differ from this one. Check that your verifier accepts it, and never compare signatures byte for byte. The [wallet_signIn reference](/developers/api/wallet_signIn) contains this vector and one with every optional field.

## Prove a Bitcoin address

```js
const signed = await provider.request({
  method: "btc_signMessage",
  params: { accountId, address, challenge }
});
```

Use `btc_signMessage` when you need proof that the user controls a specific Bitcoin address. Request its permission; the user must approve disclosure of the address. The challenge fields are the same as above. Address is a separate method parameter that the wallet validates against the grant.

The message uses the same serialization with a different first line:

```text
{domain} wants you to sign in with your Bitcoin account:
{address}
```

RWP uses `format: "bip322-simple"` and a signature containing the literal `smp` prefix followed by canonical padded base64 of the consensus-encoded witness stack. The prefix is not part of the base64 payload. Follow [BIP-322 verification](https://github.com/bitcoin/bips/blob/master/bip-0322.mediawiki) against the exact message and approved address script.

Supported scripts are native SegWit P2WPKH/P2WSH and Taproot P2TR without timelocks. The wallet returns 4200 for unsupported scripts. P2PKH, all P2SH including wrapped SegWit, legacy signatures, full proofs and unprefixed signatures are excluded. Never broadcast the virtual signing transactions.

Verify in the order of [step 4](#4-create-the-application-session), replacing the signature check with BIP-322 verification and checking the expected address and network independently; a test-network address prefix alone does not prove Testnet4. Bind the session to the verified address and network. Legacy Bitcoin message signing uses a different format.
