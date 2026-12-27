---
title: wallet_signIn
description: Sign in with a stable per-site identity.
---

# wallet_signIn

Sign in with a stable per-site identity.

Final 1.4 (1.4.0) · optional — core · Specified since 1.2.0.

Sign an RWP sign-in challenge with a BIP340 key that the wallet derives for this exact origin, account and network. Requires the wallet_signIn grant from wallet_connect. No address or other account data is disclosed.

The origin comes only from the native host's authentication of the top-level document, never from request data. challenge.domain must equal that origin's authority and challenge.uri must be same-origin; iframes and stale documents are rejected. The wallet displays the origin, network, account, statement and expiry and states that signing does not authorize payments. A user-enabled automatic sign-in for the site may replace the prompt only under a current grant on an unlocked wallet. At most one sign-in request per document may be pending.

Identity derivation is hardened BIP32 at m/1381453873'/coin'/account'/o0'/o1'/o2'/o3' (coin 0 Mainnet, 1 Testnet4), where o0..o3 are the first 16 bytes of taggedHash("RWP/identity/v1", ASCII origin) read as four big-endian 32-bit integers masked with 0x7fffffff. identity is the BIP340 x-only public key. The signed digest is taggedHash("RWP/sign-in/v1", UTF-8 message). The same seed, passphrase, account, network and origin give the same identity in any conforming wallet; different origins give unlinkable identities. The identity is a persistent pseudonym for the site.

A wallet that lists signIn in Capabilities.connectExtensions also performs this sign-in inside wallet_connect when it carries signIn; the result is wallet_connect.signIn.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| challenge | object | Yes | Server-issued structured sign-in challenge; domain must equal the authenticated origin authority. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

challenge fields:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| challenge.domain | string | Yes | Pattern: ^[^\s/?#@]+$. Max length: 256. |
| challenge.uri | string | Yes | Pattern: ^https://[^\s]+$. Max length: 2048. Format: uri. |
| challenge.statement | string | No | Optional nonempty printable ASCII statement. No line breaks; omit the field to omit the statement. Pattern: ^[\x20-\x7e]+$. Max length: 256. |
| challenge.nonce | string | Yes | Pattern: ^[A-Za-z0-9]{16,128}$. |
| challenge.issuedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| challenge.expirationTime | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| challenge.version | "1" | Yes | RWP sign-in message version, distinct from specVersion. |
| challenge.notBefore | string | No | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| challenge.requestId | string | No | Optional server-issued sign-in request identifier (RFC 3986 pchar). Not a payment clientRequestId. Pattern: ^(?:[A-Za-z0-9._~!$&'()*+,;=:@-]&#124;%[0-9A-Fa-f]{2})+$. Max length: 128. |
| challenge.resources | array of string | No | Optional ordered absolute URI list. Preserve order and bytes; never fetch automatically. Omit the field for no resources. |

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| identity | string | Yes | BIP340 x-only public key derived for this origin, account and network; lowercase hex. A persistent per-site pseudonym. Pattern: ^[0-9a-f]{64}$. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| message | string | Yes | Max length: 8192. |
| signature | string | Yes | BIP340 Schnorr signature over taggedHash("RWP/sign-in/v1", UTF-8 message); lowercase hex. Pattern: ^[0-9a-f]{128}$. |
| format | "bip340-rwp-v1" | Yes | — |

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

### Test vector

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "wallet_signIn",
  "params": {
    "accountId": "account-1",
    "challenge": {
      "domain": "example.com",
      "uri": "https://example.com/login",
      "statement": "Sign in to Example.",
      "nonce": "0123456789abcdef0123456789abcdef",
      "issuedAt": "2030-01-01T00:00:00Z",
      "expirationTime": "2030-01-01T00:05:00Z",
      "version": "1"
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
    "identity": "9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9",
    "network": "bitcoin:testnet4",
    "message": "example.com wants you to sign in with your RWP identity:\n9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9\n\nSign in to Example.\n\nURI: https://example.com/login\nVersion: 1\nNetwork: bitcoin:testnet4\nNonce: 0123456789abcdef0123456789abcdef\nIssued At: 2030-01-01T00:00:00Z\nExpiration Time: 2030-01-01T00:05:00Z",
    "signature": "8c6e7befbbeef4aa981669566046202eb0a85ffe6b8584d59a341e5805d7aab56415575473d809b9e15e62bd94a6614ddfc41044dfffbcb02ad94b7f2a864153",
    "format": "bip340-rwp-v1"
  }
}
```

### All optional fields

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "wallet_signIn",
  "params": {
    "accountId": "account-1",
    "challenge": {
      "domain": "example.com",
      "uri": "https://example.com/login",
      "statement": "Sign in to Example.",
      "nonce": "0123456789abcdef0123456789abcdef",
      "issuedAt": "2030-01-01T00:00:00Z",
      "expirationTime": "2030-01-01T00:05:00Z",
      "version": "1",
      "notBefore": "2030-01-01T00:00:00Z",
      "requestId": "login-123",
      "resources": [
        "https://example.com/account"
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
    "identity": "9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9",
    "network": "bitcoin:testnet4",
    "message": "example.com wants you to sign in with your RWP identity:\n9e32239a741422cfa1db5c8d071eac67eccdff67a8ccbf8ec15ff225886799a9\n\nSign in to Example.\n\nURI: https://example.com/login\nVersion: 1\nNetwork: bitcoin:testnet4\nNonce: 0123456789abcdef0123456789abcdef\nIssued At: 2030-01-01T00:00:00Z\nExpiration Time: 2030-01-01T00:05:00Z\nNot Before: 2030-01-01T00:00:00Z\nRequest ID: login-123\nResources:\n- https://example.com/account",
    "signature": "0909fcfcdc4f9bf8195b468c1c66d5f8a34ee364727153fdf97362d11b77016751c60a4dde1dbde9cad31d87c6d18d8a03b6e9308c282cf8251f598ca3cfbef4",
    "format": "bip340-rwp-v1"
  }
}
```
