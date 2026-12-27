---
title: wallet_connect
description: Ask the user for a scoped connection.
---

# wallet_connect

Ask the user for a scoped connection.

Final 1.4 (1.4.0) · required — core · Specified since 1.0.0; extended in 1.3.0.

Requires a user gesture and trusted wallet review of the requesting origin, accounts, methods and contract IDs. The user may grant a subset; returned permissions are the authority. No payment permission is a standing approval to spend. Empty contracts grants no asset disclosure. Repeated connect may request additional grants. Every returned account has exactly the returned permissions; different account grants must not be combined into a union.

One-step connect (1.3.0): a wallet that lists signIn or address in Capabilities.connectExtensions accepts the optional signIn and address parameters. Each requires its method in permissions.methods (wallet_signIn, ln_getAddress), otherwise the request fails -32602. The single connection review then also shows what wallet_signIn and the first ln_getAddress would review: the sign-in network, statement, expiry and resources with the automatic sign-in option, and that approval activates the member address. Approval grants the connection and performs the requested parts; rejection (4001) performs none of them. A part whose method the user did not grant is skipped without error, and its result field is absent. Validation, signing, address activation, automatic sign-in consent and limits are those of the standalone methods, so the results are identical to calling them after connecting. If a part fails after approval, the request fails with that part's error and no new grant is made. Without these parameters the method behaves as in 1.2.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| permissions | object | Yes | Requested method and contract grants. The wallet may return a subset. |
| signIn | object | No | Also sign in with wallet_signIn in the same review. Requires wallet_signIn in permissions.methods and signIn in Capabilities.connectExtensions. |
| address | true | No | Also return this account's ln_getAddress member address for the origin, activating it on first use in the same review. Requires ln_getAddress in permissions.methods and address in Capabilities.connectExtensions. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

permissions fields:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| permissions.methods | array of string | Yes | Unique items. |
| permissions.contracts | array of string | Yes | Unique items. |

signIn fields:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| signIn.challenge | object | Yes | Structured RWP sign-in fields for btc_signMessage and wallet_signIn. HTTPS authority and same-origin URI are required. btc_signMessage takes the address from its granted method parameter; wallet_signIn uses the identity derived for the authenticated origin. Network comes from the wallet, never the page. Expiry is mandatory in RWP; statement, notBefore, requestId and resources are optional. Nonce must contain at least 128 bits of server-generated entropy. See the exact RWP message serialization and verification rules. |
| signIn.challenge.domain | string | Yes | Pattern: ^[^\s/?#@]+$. Max length: 256. |
| signIn.challenge.uri | string | Yes | Pattern: ^https://[^\s]+$. Max length: 2048. Format: uri. |
| signIn.challenge.statement | string | No | Optional nonempty printable ASCII statement. No line breaks; omit the field to omit the statement. Pattern: ^[\x20-\x7e]+$. Max length: 256. |
| signIn.challenge.nonce | string | Yes | Pattern: ^[A-Za-z0-9]{16,128}$. |
| signIn.challenge.issuedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| signIn.challenge.expirationTime | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| signIn.challenge.version | "1" | Yes | RWP sign-in message version, distinct from specVersion. |
| signIn.challenge.notBefore | string | No | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| signIn.challenge.requestId | string | No | Optional server-issued sign-in request identifier (RFC 3986 pchar). Not a payment clientRequestId. Pattern: ^(?:[A-Za-z0-9._~!$&'()*+,;=:@-]&#124;%[0-9A-Fa-f]{2})+$. Max length: 128. |
| signIn.challenge.resources | array of string | No | Optional ordered absolute URI list. Preserve order and bytes; never fetch automatically. Omit the field for no resources. |

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| accounts | array of object | Yes | — |
| accounts[].id | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| accounts[].network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| accounts[].bitcoinAddress | string | No | Max length: 256. |
| permissions | object | Yes | — |
| permissions.methods | array of string | Yes | Unique items. |
| permissions.contracts | array of string | Yes | Unique items. |
| signIn | object | No | Result of wallet_signIn. Verify the signature against identity and the exact message bytes; key the application account by (network, identity). |
| signIn.identity | string | Yes | BIP340 x-only public key derived for this origin, account and network; lowercase hex. A persistent per-site pseudonym. Pattern: ^[0-9a-f]{64}$. |
| signIn.network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| signIn.message | string | Yes | Max length: 8192. |
| signIn.signature | string | Yes | BIP340 Schnorr signature over taggedHash("RWP/sign-in/v1", UTF-8 message); lowercase hex. Pattern: ^[0-9a-f]{128}$. |
| signIn.format | "bip340-rwp-v1" | Yes | — |
| address | object | No | — |
| address.address | string | Yes | RWP address: lowercase bech32m (BIP350) of a 21-byte payload, version byte 0x00 followed by the first 20 bytes of taggedHash("RWP/address/v1", role byte &#124;&#124; 32-byte x-only wallet_signIn identity). HRP vra is bitcoin:mainnet and tvra is bitcoin:testnet4. The pattern bounds the wire shape; the receiver MUST verify the checksum, zero padding, version byte and HRP. Pattern: ^(vra&#124;tvra)1q[qpzr][qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$. Max length: 45. |
| address.network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| address.role | "member" / "project" | Yes | member (role byte 0x00): a user's address for one origin. project (role byte 0x01): the address of the project account that holds the origin's DApp server sessions. |
| address.state | "active" / "inactive" | Yes | active: the address receives payments. inactive: payments fail 4300 address_inactive before submission. |

## Errors

| Code | Meaning |
| --- | --- |
| 4001 | User rejected the request |
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
| 4900 | Transport disconnected; outcome may be unknown |
| 4901 | Request does not match the wallet network |
| -32602 | Invalid request parameters |
| -32002 | Request already pending or wallet busy |
| -32005 | Request limit exceeded |
| -32000 | Wallet error; outcome may be unknown |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "wallet_connect",
  "params": {
    "permissions": {
      "methods": [
        "rgb_createInvoice",
        "rgb_getTransferStatus"
      ],
      "contracts": [
        "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw"
      ]
    }
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "accounts": [
      {
        "id": "account-1",
        "network": "bitcoin:testnet4"
      }
    ],
    "permissions": {
      "methods": [
        "rgb_createInvoice",
        "rgb_getTransferStatus"
      ],
      "contracts": [
        "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw"
      ]
    }
  }
}
```

### One-step connect with sign-in and address

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "wallet_connect",
  "params": {
    "permissions": {
      "methods": [
        "wallet_signIn",
        "ln_getAddress",
        "ln_payAddress"
      ],
      "contracts": []
    },
    "signIn": {
      "challenge": {
        "domain": "example.com",
        "uri": "https://example.com/login",
        "statement": "Sign in to Example.",
        "nonce": "0123456789abcdef0123456789abcdef",
        "issuedAt": "2030-01-01T00:00:00Z",
        "expirationTime": "2030-01-01T00:05:00Z",
        "version": "1"
      }
    },
    "address": true
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "accounts": [
      {
        "id": "account-1",
        "network": "bitcoin:testnet4"
      }
    ],
    "permissions": {
      "methods": [
        "wallet_signIn",
        "ln_getAddress",
        "ln_payAddress"
      ],
      "contracts": []
    },
    "signIn": {
      "identity": "9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9",
      "network": "bitcoin:testnet4",
      "message": "example.com wants you to sign in with your RWP identity:\n9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9\n\nSign in to Example.\n\nURI: https://example.com/login\nVersion: 1\nNetwork: bitcoin:testnet4\nNonce: 0123456789abcdef0123456789abcdef\nIssued At: 2030-01-01T00:00:00Z\nExpiration Time: 2030-01-01T00:05:00Z",
      "signature": "8c6e7befbbeef4aa981669566046202eb0a85ffe6b8584d59a341e5805d7aab56415575473d809b9e15e62bd94a6614ddfc41044dfffbcb02ad94b7f2a864153",
      "format": "bip340-rwp-v1"
    },
    "address": {
      "address": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
      "network": "bitcoin:testnet4",
      "role": "member",
      "state": "active"
    }
  }
}
```
