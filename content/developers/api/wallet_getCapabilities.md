---
title: wallet_getCapabilities
description: Inspect supported methods and profiles.
---

# wallet_getCapabilities

Inspect supported methods and profiles.

Final 1.4 (1.4.0) · required — core · Specified since 1.0.0; extended in 1.4.0.

Public, prompt-free and free of account, balance or installed-asset data. Lists implemented methods, not future plans. RGB profile requires the rgb compatibility object. A capability is not a permission. connectExtensions lists the optional wallet_connect parameters the wallet accepts.

## Parameters

None. Omit `params` or pass `{}`.

## Returns

| Field | Type | Required | Description / constraints |
| --- | --- | --- | --- |
| specVersion | string | Yes | Implemented RWP spec version using semver. This release is 1.4.0. Compatible 1.x additions require feature detection. Pattern: ^1\.(0&#124;[1-9][0-9]*)\.(0&#124;[1-9][0-9]*)$. |
| apiMajor | 1 | Yes | — |
| profiles | array of "core" / "rgb" / "lightning" / "lightning-server" / "agent-payments" | Yes | lightning-server requires the lightning profile, the complete session extension, ln_requestServerSession, ln_getInvoice, ln_getAddress, ln_payAddress and the signed server API. agent-payments requires lightning-server, agent session review and enforcement, RWP-PAY/1 and server-only ln_findReceived. Unique items. |
| methods | array of string | Yes | Unique items. |
| events | array of "accountsChanged" / "networkChanged" / "disconnect" / "rgb_transferStatusChanged" / "ln_paymentChanged" / "ln_invoicePaid" / "ln_sessionChanged" | Yes | Unique items. |
| transports | array of "injected" | Yes | Unique items. |
| limits | object | Yes | — |
| limits.requestBytes | integer | Yes | Minimum: 1024. Maximum: 16384. |
| limits.pendingRequests | integer | Yes | Minimum: 1. Maximum: 10. |
| connectExtensions | array of "signIn" / "address" | No | Optional wallet_connect parameters this wallet accepts: signIn (sign in with wallet_signIn in the same review) and address (return the ln_getAddress member address in the same review). Omitted or empty means none; send an extension only when it is listed. Unique items. |
| rgb | object | No | — |
| rgb.protocolVersions | array of string | Yes | — |
| rgb.schemas | array of string | Yes | — |
| rgb.invoiceFormats | array of string | Yes | Advertised on-chain invoice format identifiers. rgb-v0.12 denotes the opaque contract:bc@ / contract:tb@ invoice family; it is not an invoice prefix and does not establish cross-wallet transport compatibility. |
| rgb.proofTransports | array of string | Yes | — |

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
  "method": "wallet_getCapabilities",
  "params": {}
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "specVersion": "1.4.0",
    "apiMajor": 1,
    "profiles": [
      "core"
    ],
    "methods": [
      "wallet_getCapabilities",
      "wallet_connect",
      "wallet_getAccounts",
      "wallet_disconnect",
      "wallet_getNetwork"
    ],
    "events": [
      "accountsChanged",
      "networkChanged",
      "disconnect"
    ],
    "transports": [
      "injected"
    ],
    "limits": {
      "requestBytes": 16384,
      "pendingRequests": 10
    }
  }
}
```

### Lightning server wallet

Request:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "wallet_getCapabilities",
  "params": {}
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "specVersion": "1.4.0",
    "apiMajor": 1,
    "profiles": [
      "core",
      "lightning",
      "lightning-server",
      "agent-payments"
    ],
    "methods": [
      "wallet_getCapabilities",
      "wallet_connect",
      "wallet_getAccounts",
      "wallet_disconnect",
      "wallet_getNetwork",
      "wallet_signIn",
      "ln_getInfo",
      "ln_sendPayment",
      "ln_makeInvoice",
      "ln_payLightningAddress",
      "ln_getPayment",
      "ln_getInvoice",
      "ln_requestSession",
      "ln_getSession",
      "ln_revokeSession",
      "ln_requestServerSession",
      "ln_getAddress",
      "ln_payAddress"
    ],
    "events": [
      "accountsChanged",
      "networkChanged",
      "disconnect",
      "ln_paymentChanged",
      "ln_invoicePaid",
      "ln_sessionChanged"
    ],
    "transports": [
      "injected"
    ],
    "limits": {
      "requestBytes": 16384,
      "pendingRequests": 10
    },
    "connectExtensions": [
      "signIn",
      "address"
    ]
  }
}
```
