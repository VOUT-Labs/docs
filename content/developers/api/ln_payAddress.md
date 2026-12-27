---
title: ln_payAddress
description: Pay an RWP address.
---

# ln_payAddress

Pay an RWP address.

Final 1.4 (1.4.0) · required in lightning-server profile; optional otherwise · Specified since 1.2.0.

Pay an exact amount of BTC (millisatoshis) or an RGB asset (contract base units) to an RWP address on this network. The wallet service resolves the address to its account, origin, role and state, and settles inside its ledger: instant, fee 0, final in the response. Every refusal happens before any debit and carries data.outcome not_submitted: 4901 for another network's HRP, -32602 for a malformed address or bad checksum, 4300 with reason unknown_address, address_inactive, insufficient_funds, budget, limit or payee.

On the injected provider, native review shows the amount, asset, reference, memo and the service's payee verdict (for example, the project address of the origin). With sessionId, the payment is silent within an ln_requestSession allowance whose methods include ln_payAddress and whose payees allow the address; otherwise 4300 without a fallback prompt. On the server API, the project pays from its account within the session's payees and limits; omit accountId and sessionId.

The effect happens exactly once per (origin, account, network, clientRequestId): exact replay returns the same AddressPayment, conflicting reuse fails -32602. After a lost response, replay or read it with ln_getPayment. Use a deterministic clientRequestId for backend payouts, such as payout:{roundId}. reference is delivered to the payee in payment events; it is not an idempotency key.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | No | Granted account ID. Required on the injected provider; omitted on the server API. |
| clientRequestId | string | Yes | Persisted immutable intent key; at least 30-day deduplication. |
| address | string | Yes | Payee RWP address; vra on Mainnet, tvra on Testnet4. |
| asset | "btc" / string | Yes | btc or a canonical RGB contract ID; RGB requires the contract grant on the injected provider. |
| amount | string | Yes | Exact amount: millisatoshis for btc, contract base units for RGB. |
| reference | string | No | Reference delivered to the payee, such as a round ID. |
| memo | string | No | Display text, at most 140 UTF-8 bytes. |
| sessionId | string | No | Injected provider only: allowance from ln_requestSession. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| state | "succeeded" | Yes | Address payments are final when returned; every refusal is an error with data.outcome not_submitted. |
| address | string | Yes | RWP address: lowercase bech32m (BIP350) of a 21-byte payload, version byte 0x00 followed by the first 20 bytes of taggedHash("RWP/address/v1", role byte &#124;&#124; 32-byte x-only wallet_signIn identity). HRP vra is bitcoin:mainnet and tvra is bitcoin:testnet4. The pattern bounds the wire shape; the receiver MUST verify the checksum, zero padding, version byte and HRP. Pattern: ^(vra&#124;tvra)1q[qpzr][qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$. Max length: 45. |
| payee | object | Yes | The wallet service's verdict for the payee address. origin is present for project addresses and for member addresses of the caller's own origin. |
| payee.role | "member" / "project" | Yes | member (role byte 0x00): a user's address for one origin. project (role byte 0x01): the address of the project account that holds the origin's DApp server sessions. |
| payee.origin | string | No | Serialized HTTPS origin: https://, lowercase host and :port only for a non-default port. Pattern: ^https://[a-z0-9.-]+(:[0-9]{1,5})?$. Max length: 2048. |
| asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| fee | "0" | Yes | Address payments are settled inside the wallet service; no fee is charged. |
| reference | string / null | Yes | — |
| settledAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |

## Errors

| Code | Meaning |
| --- | --- |
| 4001 | User rejected the request |
| 4100 | Permission required or revoked |
| 4300 | Payment refused before submission; see data.reason |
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

### Pay a round

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_payAddress",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "bet:round-42",
    "address": "tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv",
    "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
    "amount": "10000000000",
    "reference": "round-42",
    "memo": "Round 42"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "operationId": "operation-7",
    "clientRequestId": "bet:round-42",
    "state": "succeeded",
    "address": "tvra1qp8v5lurnpxhyzfeg82kr58p2k0fpvq39v24jhyv",
    "payee": {
      "role": "project",
      "origin": "https://example.com"
    },
    "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
    "amount": "10000000000",
    "fee": "0",
    "reference": "round-42",
    "settledAt": "2030-01-01T00:00:00Z"
  }
}
```

### Server payout

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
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

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "operationId": "operation-8",
    "clientRequestId": "payout:round-42",
    "state": "succeeded",
    "address": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
    "payee": {
      "role": "member",
      "origin": "https://example.com"
    },
    "asset": "contract:COoyUdrh-mFHnywm-Ue5mVh9-RvHCDOQ-dfWUnj3-NVNzz1M",
    "amount": "19600000000",
    "fee": "0",
    "reference": "round-42",
    "settledAt": "2030-01-01T00:00:05Z"
  }
}
```
