---
title: btc_signMessage
description: Sign a structured sign-in challenge using BIP-322.
---

# btc_signMessage

Sign a structured sign-in challenge using BIP-322.

Final 1.4 (1.4.0) · optional — bitcoin · Specified since 1.0.0.

Sign an RWP structured Bitcoin authentication challenge using BIP-322 simple. The wallet validates the authenticated origin, granted address, wallet network and time bounds, constructs the exact RWP message, and displays it for approval. Supports native SegWit and Taproot without timelocks; legacy/P2SH addresses and other signature formats return 4200. A signature does not authorize spending.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| address | string | Yes | Approved Bitcoin address; the wallet checks ownership or destination as appropriate. |
| challenge | object | Yes | Server-issued structured sign-in challenge. |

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
| address | string | Yes | Max length: 256. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| message | string | Yes | Max length: 8192. |
| signature | string | Yes | Literal smp prefix followed by canonical padded base64 of the BIP-322 simple consensus-encoded witness stack. Prefix is outside the base64 payload. Pattern: ^smp[A-Za-z0-9+/]+={0,2}$. Max length: 8192. |
| format | "bip322-simple" | Yes | — |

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
  "method": "btc_signMessage",
  "params": {
    "accountId": "account-1",
    "address": "tb1qEXAMPLE",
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
    "address": "tb1qEXAMPLE",
    "network": "bitcoin:testnet4",
    "message": "example.com wants you to sign in with your Bitcoin account:\ntb1qEXAMPLE\n\nSign in to Example.\n\nURI: https://example.com/login\nVersion: 1\nNetwork: bitcoin:testnet4\nNonce: 0123456789abcdef0123456789abcdef\nIssued At: 2030-01-01T00:00:00Z\nExpiration Time: 2030-01-01T00:05:00Z\nNot Before: 2030-01-01T00:00:00Z\nRequest ID: login-123\nResources:\n- https://example.com/account",
    "signature": "smpRVhBTVBMRQ==",
    "format": "bip322-simple"
  }
}
```

### No optional fields

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "btc_signMessage",
  "params": {
    "accountId": "account-1",
    "address": "tb1qEXAMPLE",
    "challenge": {
      "domain": "example.com",
      "uri": "https://example.com/login",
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
    "address": "tb1qEXAMPLE",
    "network": "bitcoin:testnet4",
    "message": "example.com wants you to sign in with your Bitcoin account:\ntb1qEXAMPLE\n\n\nURI: https://example.com/login\nVersion: 1\nNetwork: bitcoin:testnet4\nNonce: 0123456789abcdef0123456789abcdef\nIssued At: 2030-01-01T00:00:00Z\nExpiration Time: 2030-01-01T00:05:00Z",
    "signature": "smpRVhBTVBMRQ==",
    "format": "bip322-simple"
  }
}
```
