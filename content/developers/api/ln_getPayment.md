---
title: ln_getPayment
description: Read a durable outgoing Lightning or address payment.
---

# ln_getPayment

Read a durable outgoing Lightning or address payment.

Final 1.4 (1.4.0) · required in lightning profile; optional otherwise · Specified since 1.1.0; extended in 1.2.0.

Select exactly one operationId or original clientRequestId. Return only an originating authorized send from ln_sendPayment, ln_payLightningAddress or ln_payAddress. Address payments return their final AddressPayment. Missing and inaccessible records both fail -32004; neither proves non-payment. A session may read only its own sends. Poll after a reconnect or missed event and ignore older revisions.

Failed requires definitive non-payment and released reservations; unknown retains reservations. No native review or signature. Reads and events require current method and RGB contract grants; revoked grants stop disclosure, not internal reconciliation. On the server API, reads cover every payment made by the project's server sessions.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| operationId | string | No | Durable outgoing operation identifier; mutually exclusive with clientRequestId. |
| clientRequestId | string | No | Persisted immutable intent key; at least 30-day deduplication. |
| sessionId | string | No | Optional delegated authority, scoped to this origin/account/network. Omit for normal authorization. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| variant1.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| variant1.asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| variant1.amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| variant1.state | "pending" / "succeeded" / "failed" / "unknown" | Yes | — |
| variant1.revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| variant1.updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| variant1.paymentHash | string | No | Payment hash supplied by the validated format; never infer or fabricate one from an opaque request. Pattern: ^[0-9a-f]{64}$. |
| variant1.preimage | string | No | BTC only, present only after succeeded. Pattern: ^[0-9a-f]{64}$. |
| variant1.sessionId | string | No | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.reason | string | No | Max length: 128. |
| variant2.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.state | "succeeded" | Yes | Address payments are final when returned; every refusal is an error with data.outcome not_submitted. |
| variant2.address | string | Yes | RWP address: lowercase bech32m (BIP350) of a 21-byte payload, version byte 0x00 followed by the first 20 bytes of taggedHash("RWP/address/v1", role byte &#124;&#124; 32-byte x-only wallet_signIn identity). HRP vra is bitcoin:mainnet and tvra is bitcoin:testnet4. The pattern bounds the wire shape; the receiver MUST verify the checksum, zero padding, version byte and HRP. Pattern: ^(vra&#124;tvra)1q[qpzr][qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$. Max length: 45. |
| variant2.payee | object | Yes | The wallet service's verdict for the payee address. origin is present for project addresses and for member addresses of the caller's own origin. |
| variant2.payee.role | "member" / "project" | Yes | member (role byte 0x00): a user's address for one origin. project (role byte 0x01): the address of the project account that holds the origin's DApp server sessions. |
| variant2.payee.origin | string | No | Serialized HTTPS origin: https://, lowercase host and :port only for a non-default port. Pattern: ^https://[a-z0-9.-]+(:[0-9]{1,5})?$. Max length: 2048. |
| variant2.asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| variant2.amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| variant2.fee | "0" | Yes | Address payments are settled inside the wallet service; no fee is charged. |
| variant2.reference | string / null | Yes | — |
| variant2.settledAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |

## Errors

| Code | Meaning |
| --- | --- |
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
| 4900 | Transport disconnected; outcome may be unknown |
| 4901 | Request does not match the wallet network |
| -32602 | Invalid request parameters |
| -32005 | Request limit exceeded |
| -32000 | Wallet error; outcome may be unknown |
| -32004 | Operation not found in this permission scope |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_getPayment",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1"
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "operationId": "operation-1",
    "clientRequestId": "request-1",
    "accountId": "account-1",
    "network": "bitcoin:testnet4",
    "asset": "btc",
    "amount": "100000",
    "state": "pending",
    "revision": 1,
    "updatedAt": "2030-01-01T00:00:00Z"
  }
}
```
