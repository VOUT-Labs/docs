---
title: disconnect
description: Subscribe to disconnect.
---

# disconnect

Connection or permissions ended; pending monetary effects remain owned by the wallet.

Final 1.4 (1.4.0) · specified since 1.0.0.

## Parameters

The event listener receives this payload:

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| code | integer | Yes | — |
| message | string | Yes | Max length: 512. |

## Returns

Events are notifications; no response is sent. `provider.on` returns the provider.

## Errors

Unsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.

## Example notification

```js
provider.on("disconnect", payload => {
  // Handle this origin-scoped snapshot.
});
```
