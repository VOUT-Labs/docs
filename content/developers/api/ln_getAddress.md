---
title: ln_getAddress
description: Get this account's RWP address for the origin.
---

# ln_getAddress

Get this account's RWP address for the origin.

Final 1.4 (1.4.0) · required in lightning-server profile; optional otherwise · Specified since 1.2.0.

On the injected provider, return the member address of this account for the current origin: the address the project pays the user at. The first call for an origin shows native review ("Let {origin} send you payments"); approval activates the address, rejection fails 4001. Later calls are prompt-free. If the user deactivated the address in the wallet, return it with state inactive without review; only the user can reactivate it in the wallet. wallet_disconnect does not deactivate it.

On the server API, return the project address of the session origin with role project; params are {}. The project address is registered when a server session is approved and is stable across key rotation.

The address is derived from the account's wallet_signIn identity for the origin, so a backend that verified wallet_signIn can recompute it (see x-addresses). Requires the ln_getAddress method grant on the injected provider.

A wallet that lists address in Capabilities.connectExtensions also returns, and on first use activates, the member address inside the wallet_connect review when it carries address: true; the result is wallet_connect.address.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | No | Granted account ID. Required on the injected provider; omitted on the server API. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| address | string | Yes | RWP address: lowercase bech32m (BIP350) of a 21-byte payload, version byte 0x00 followed by the first 20 bytes of taggedHash("RWP/address/v1", role byte &#124;&#124; 32-byte x-only wallet_signIn identity). HRP vra is bitcoin:mainnet and tvra is bitcoin:testnet4. The pattern bounds the wire shape; the receiver MUST verify the checksum, zero padding, version byte and HRP. Pattern: ^(vra&#124;tvra)1q[qpzr][qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$. Max length: 45. |
| network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| role | "member" / "project" | Yes | member (role byte 0x00): a user's address for one origin. project (role byte 0x01): the address of the project account that holds the origin's DApp server sessions. |
| state | "active" / "inactive" | Yes | active: the address receives payments. inactive: payments fail 4300 address_inactive before submission. |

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

### Member address

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_getAddress",
  "params": {
    "accountId": "account-1"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "address": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
    "network": "bitcoin:testnet4",
    "role": "member",
    "state": "active"
  }
}
```
