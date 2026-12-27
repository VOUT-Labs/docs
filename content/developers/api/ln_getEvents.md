---
title: ln_getEvents
description: Read the project's event stream.
---

# ln_getEvents

Read the project's event stream.

Final 1.4 (1.4.0) · required in lightning-server profile; server API only · Specified since 1.2.0; extended in 1.3.1.

Server API only. Return events of the project (account, origin, network) in stream order after cursor; omit cursor to start at the oldest retained event. All server sessions of the project read the same stream, each with its own cursor. Delivery is at least once: process events idempotently by id, then persist the returned cursor. Events are retained for 30 days; an older cursor fails -32602 with reason cursor_expired, after which restart without a cursor and reconcile with ln_getPayment.

With waitMs, the service holds the request until an event is available or waitMs elapses, then returns (possibly with no events). A long poll counts as one call against the rate limit. more true means further events are available now.

Types: payment.received (an address payment to the project address), payment.sent (an address payment from the project address), payment.transferred (an address payment between two member addresses of this origin, made from this origin's own page), address.changed (a member address of this origin was activated or deactivated) and session.changed (a server session of this project changed; read it with ln_getSession). Unknown types must be ignored. Readable during the 30-day recovery period after revocation or expiry.

## Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| cursor | string | No | Cursor from the previous result; omit to start at the oldest retained event. |
| limit | integer | No | Maximum events, 1 to 500. Default 100. |
| waitMs | integer | No | Long-poll wait, 0 to 25000 ms. Default 0. |

Pass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| events | array of object | Yes | — |
| events[].id | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| events[].type | "payment.received" / "payment.sent" / "payment.transferred" / "address.changed" / "session.changed" | Yes | payment.received: an address payment to the project address. payment.sent: an address payment from the project address. payment.transferred: an address payment from one member address of this origin to another, made from this origin's own page; it tells the project that its members paid each other on its site, for example to prove a referral. address.changed: a member address of this origin was activated or deactivated. session.changed: a server session of this project changed; read it with ln_getSession. |
| events[].at | string | Yes | RFC 3339 UTC timestamp with Z suffix; validate expiry using trusted wallet or server time. Pattern: Z$. Format: date-time. |
| events[].payment | object | No | — |
| events[].payment.operationId | string | Yes | Pattern: ^[A-Za-z0-9._:-]+$. Max length: 128. |
| events[].payment.address | string | Yes | payment.received: the project address that received. payment.sent: the payee address. payment.transferred: the member address that received. |
| events[].payment.from | string / null | Yes | payment.received: the payer's active member address for this origin when the payment was made from this origin's own page, otherwise null. payment.sent: the project address. payment.transferred: the payer's active member address for this origin (never null). |
| events[].payment.asset | "btc" / string | Yes | btc means millisatoshis; otherwise a canonical validated RGB ContractId in base units. The discovery wildcard is never a payment asset or permission. |
| events[].payment.amount | string | Yes | Pattern: ^[1-9][0-9]*$. Max length: 78. |
| events[].payment.reference | string / null | Yes | — |
| events[].payment.memo | string / null | Yes | — |
| events[].payment.clientRequestId | string | No | payment.sent only: the project's own clientRequestId. |
| events[].address | object | No | — |
| events[].address.address | string | Yes | RWP address: lowercase bech32m (BIP350) of a 21-byte payload, version byte 0x00 followed by the first 20 bytes of taggedHash("RWP/address/v1", role byte &#124;&#124; 32-byte x-only wallet_signIn identity). HRP vra is bitcoin:mainnet and tvra is bitcoin:testnet4. The pattern bounds the wire shape; the receiver MUST verify the checksum, zero padding, version byte and HRP. Pattern: ^(vra&#124;tvra)1q[qpzr][qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$. Max length: 45. |
| events[].address.state | "active" / "inactive" | Yes | active: the address receives payments. inactive: payments fail 4300 address_inactive before submission. |
| cursor | string | Yes | Opaque position in the event stream. Persist it only after the returned events are processed. Pattern: ^[A-Za-z0-9_-]+$. Max length: 256. |
| more | boolean | Yes | true when more events are available now; call again without waiting. |

## Errors

| Code | Meaning |
| --- | --- |
| 4100 | Permission required or revoked |
| 4200 | Method or feature unsupported |
| -32602 | Invalid request parameters |
| -32005 | Request limit exceeded |
| -32000 | Wallet error; outcome may be unknown |

See [error data and recovery](/developers/api/events#rpc-error-object).

## Example request/response

Synthetic values illustrate shape; replace them with validated values.

### Round paid

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "ln_getEvents",
  "params": {
    "cursor": "c-1041",
    "limit": 100,
    "waitMs": 25000
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "events": [
      {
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
      },
      {
        "id": "event-1043",
        "type": "payment.transferred",
        "at": "2030-01-01T00:00:05Z",
        "payment": {
          "operationId": "operation-8",
          "address": "tvra1qrcntndpaqxtlmymtu2qezykdndgkk4cc5faf3nv",
          "from": "tvra1qqhu8yvdardp0j3xf0t3j3gjc6grwcuexc4sqyak",
          "asset": "btc",
          "amount": "1000",
          "reference": null,
          "memo": null
        }
      }
    ],
    "cursor": "c-1043",
    "more": false
  }
}
```
