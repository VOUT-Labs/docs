---
title: wallet_disconnect
description: Revoke this origin connection.
---

# wallet_disconnect

Revoke this origin connection.

Final 1.4 (1.4.0) · required — core · Specified since 1.0.0.

Idempotent, no new prompt: revocation is itself the user safety action. Revokes grants and event delivery, emits accountsChanged([]) then disconnect. Does not cancel signed or submitted operations. Other origins remain connected.

## Parameters

None. Omit `params` or pass `{}`.

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| result | true | Yes | — |

## Errors

| Code | Meaning |
| --- | --- |
| 4200 | Method or feature unsupported |
| 4900 | Transport disconnected; outcome may be unknown |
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
  "method": "wallet_disconnect",
  "params": {}
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": true
}
```
