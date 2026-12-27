---
title: ln_sendPayment
description: Pay a BTC invoice or RGB Lightning request.
---

# ln_sendPayment

Pay a BTC invoice or RGB Lightning request.

Final 1.4 (1.4.0) · required in lightning profile; optional otherwise · Specified since 1.0.0; extended in 1.1.0 and 1.2.0.

Omit kind (and format) for the 1.0 BTC request/result shape. With kind, return LightningPaymentStatus. bolt11 accepts only amount-bearing BTC BOLT11; rgb-lightning requires a wallet-advertised format and an opaque RGB request. Decode and validate network, asset, amount, expiry and payee before native review.

A valid sessionId replaces per-payment review with enforced delegated limits. RGB requires an explicit contract grant and, for sessions, an explicit asset budget. Never treat on-chain contract:bc@ / contract:tb@ invoices as Lightning. Exact accepted replay returns the same operation; timeout means unknown, not failed.

Retain deduplication at least 30 days and longer while unresolved.

Optional expectedAsset, expectedAmount and maxFee require kind. The wallet compares them with the decoded request and the fee it would charge; a different asset or amount, or a fee above maxFee, fails with -32602 and outcome not_submitted before any effect. expectedAmount requires expectedAsset.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| accountId | string | Yes | Granted account ID. |
| clientRequestId | string | Yes | Persisted immutable intent key; at least 30-day deduplication. |
| invoice | string | Yes | invoice. |
| kind | "bolt11" / "rgb-lightning" | No | kind. |
| format | string | No | Required for rgb-lightning; bolt11 accepts only format bolt11 or omission. |
| sessionId | string | No | Optional delegated authority, scoped to this origin/account/network. Omit for normal authorization. |
| expectedAsset | "btc" / string | No | Asset the caller expects the decoded request to carry; requires kind. |
| expectedAmount | string | No | Amount the caller expects the decoded request to carry: BTC millisatoshis or RGB base units. |
| maxFee | string | No | Maximum fee the wallet may charge for this payment, in millisatoshis for BTC or in the payment asset base units for RGB. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| variant1.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant1.network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| variant1.paymentHash | string | Yes | Pattern: ^[0-9a-f]{64}$. |
| variant1.state | "pending" / "succeeded" / "failed" / "unknown" | Yes | — |
| variant1.preimage | string | No | Pattern: ^[0-9a-f]{64}$. |
| variant2.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.clientRequestId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.accountId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.network | "bitcoin:mainnet" / "bitcoin:testnet4" | Yes | — |
| variant2.asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| variant2.amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| variant2.state | "pending" / "succeeded" / "failed" / "unknown" | Yes | — |
| variant2.revision | integer | Yes | Minimum: 0. Maximum: 9007199254740991. |
| variant2.updatedAt | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| variant2.paymentHash | string | No | Payment hash supplied by the validated format; never infer or fabricate one from an opaque request. Pattern: ^[0-9a-f]{64}$. |
| variant2.preimage | string | No | BTC only, present only after succeeded. Pattern: ^[0-9a-f]{64}$. |
| variant2.sessionId | string | No | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| variant2.reason | string | No | Max length: 128. |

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
| 4300 | Payment refused before submission; see data.reason |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Shape example

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_sendPayment",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "invoice": "lntbEXAMPLE"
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
    "network": "bitcoin:testnet4",
    "paymentHash": "0000000000000000000000000000000000000000000000000000000000000000",
    "state": "pending"
  }
}
```

### RWP 1.1 BTC payment

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_sendPayment",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "invoice": "lntbEXAMPLE",
    "kind": "bolt11"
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

### RWP 1.1 RGB request

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_sendPayment",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "invoice": "vln1EXAMPLE",
    "kind": "rgb-lightning",
    "format": "vln1"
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
    "asset": "contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw",
    "amount": "100000",
    "state": "pending",
    "revision": 1,
    "updatedAt": "2030-01-01T00:00:00Z"
  }
}
```

### RWP 1.2 bound BTC payment

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_sendPayment",
  "params": {
    "accountId": "account-1",
    "clientRequestId": "request-1",
    "invoice": "lntbEXAMPLE",
    "kind": "bolt11",
    "expectedAsset": "btc",
    "expectedAmount": "100000",
    "maxFee": "2000"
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
