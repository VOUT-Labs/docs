---
title: Connect to a wallet and receive an RGB asset
description: Discover providers, request scoped permissions and create an RGB receive invoice on Mainnet or Testnet4 using RWP 1.2.
---

# Quickstart: connect and receive an RGB asset

Use a wallet implementing RWP 1.2.0, an HTTPS top-level page and a validated Contract ID for the network you target. For Lightning, use the same discovery flow, detect the `lightning` profile, then follow [Accept a Lightning payment](/developers/guides/lightning-receive) or [Pay with Lightning](/developers/guides/lightning). To sign users in, add `wallet_signIn` to the requested methods and follow [Sign in with a wallet](/developers/guides/sign-in). To take payments and pay users in BTC or RGB assets without invoices, add `ln_getAddress` and `ln_payAddress` and follow [Pay and get paid with addresses](/developers/guides/addresses). The existing RGB flow remains compatible with RWP 1.0.

## Choose a network

The same methods work on both networks. Your app declares which network it expects; the user selects the network in the wallet, and your app verifies it.

| Network | Identifier | Use |
| --- | --- | --- |
| Mainnet | `bitcoin:mainnet` | Production. Assets and BTC have real value. |
| Testnet4 | `bitcoin:testnet4` | Development and testing. Coins have no value. |

Develop against Testnet4, then change `NETWORK` to `bitcoin:mainnet` for production. A Contract ID belongs to one network: use a Mainnet contract on Mainnet.

```js
const NETWORK = "bitcoin:testnet4"; // "bitcoin:mainnet" in production
```

## 1. Discover wallets

```js
const wallets = new Map();
const chooser = document.querySelector("#wallets"); // <select id="wallets">

function onProvider(event) {
  const { info, provider } = event.detail ?? {};
  if (!info || !provider || typeof provider.request !== "function" ||
      typeof provider.on !== "function" ||
      typeof provider.removeListener !== "function") return;
  if (typeof info.uuid !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(info.uuid) ||
      typeof info.name !== "string" || !info.name || info.name.length > 64 ||
      typeof info.rdns !== "string" ||
      typeof info.icon !== "string" || !info.icon.startsWith("data:") ||
      new TextEncoder().encode(info.icon).length > 65536) return;
  if (wallets.has(info.uuid)) return;
  wallets.set(info.uuid, { info, provider });
  const option = document.createElement("option");
  option.value = info.uuid;
  option.textContent = info.name;
  chooser.append(option);
}

window.addEventListener("rgbwallet:announceProvider", onProvider);
window.dispatchEvent(new Event("rgbwallet:requestProvider"));
// Keep the listener for late injection. Remove it when unmounting this page.
```

Render the chooser and a Connect button. Do not connect automatically when a provider announces itself. Names and reverse-domain labels are unverified; use text rendering for names and image elements for icons.

## 2. Connect from a user action

```js
async function connect(contractId) {
  const selected = wallets.get(chooser.value);
  if (!selected) throw new Error("Select a wallet");
  const provider = selected.provider;
  const needed = ["rgb_createInvoice", "rgb_getTransferStatus"];
  const capabilities = await provider.request({ method: "wallet_getCapabilities" });
  if (!/^1\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/.test(capabilities.specVersion) || capabilities.apiMajor !== 1 ||
      !capabilities.profiles.includes("rgb") ||
      !needed.every(method => capabilities.methods.includes(method))) {
    throw new Error("This wallet does not support this RWP receive flow");
  }
  const grant = await provider.request({
    method: "wallet_connect",
    params: { permissions: { methods: needed, contracts: [contractId] } }
  });
  const account = grant.accounts[0]; // Use an account chooser if several are granted.
  if (!account || !grant.permissions.contracts.includes(contractId) ||
      !needed.every(method => grant.permissions.methods.includes(method))) {
    throw new Error("Required permissions were not granted");
  }
  const network = await provider.request({ method: "wallet_getNetwork" });
  if (network !== NETWORK || account.network !== network) {
    await provider.request({ method: "wallet_disconnect" });
    throw new Error(`Select ${NETWORK} in your wallet, then reconnect`);
  }
  return { provider, account, contractId, walletRdns: selected.info.rdns };
}
// Call connect(validatedContractId) from your Connect button handler.
```

The wallet may grant fewer permissions than you request. There is no method to change its network. Clear your active connection on `accountsChanged`, `networkChanged` or `disconnect`; stop pending UI actions until the user reconnects.

## 3. Create a receive invoice

```js
async function createReceive(connection) {
  const { provider, account, contractId, walletRdns } = connection;
  const params = {
    accountId: account.id,
    clientRequestId: crypto.randomUUID(),
    contractId,
    amount: "100", // 1.00 units only if validated asset precision is 2.
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString()
  };
  // Persist intent before submission. Use an application-owned durable store.
  localStorage.setItem("pending-rgb-receive", JSON.stringify({
    walletRdns, network: account.network, params
  }));
  const result = await provider.request({ method: "rgb_createInvoice", params });
  if (result.network !== NETWORK ||
      result.asset.contractId !== contractId || result.amount !== "100" ||
      result.clientRequestId !== params.clientRequestId) {
    throw new Error("Unexpected receive result");
  }
  return result;
}
```

Call this from a Receive button after connection. Keep the ID and exact parameters if the response is lost. The stored wallet label helps the user reselect a wallet; it does not authenticate a newly announced provider. Avoid logging live invoices or storing them in analytics.

## 4. Receive and inspect status

Share `result.invoice` unchanged with a compatible sender on the same network. The sender reviews and pays it in their wallet. Then read the receiving operation:

```js
const status = await provider.request({
  method: "rgb_getTransferStatus",
  params: { accountId: account.id, operationId: result.operationId }
});
```

Subscribe to `rgb_transferStatusChanged` for updates. Match `accountId`, network and operation ID, and ignore revisions older than your last snapshot. Poll the same operation after reconnecting. If the first invoice response was lost, query by its saved `clientRequestId` for progress. To recover the original invoice bytes, replay `rgb_createInvoice` with the exact saved parameters and key; do not generate a new key.

`state: "settled"` means the wallet has validated the receive, recorded the matching acknowledgement and met its current confirmation policy. A reorg can change that status. Before you deliver anything of value, [verify through your receiving backend](/developers/guides/payments).

## Next: take payments with addresses

A DApp that runs rounds, rewards or distributions can skip invoices. Request `ln_getAddress` and `ln_payAddress` with the contract you use, then:

```js
const { address } = await provider.request({ method: "ln_getAddress", params: { accountId: account.id } });
// Send address to your backend and compare it with the address it recomputes from wallet_signIn.

const paid = await provider.request({
  method: "ln_payAddress",
  params: {
    accountId: account.id,
    clientRequestId: `bet:${roundId}`,  // Save before the call; replay it after a lost response.
    address: projectAddress,            // From your backend's server session
    asset: contractId,
    amount: "10000000000",
    reference: roundId
  }
});
```

Your backend confirms the payment from its event stream and pays wins back to `address`. See [Pay and get paid with addresses](/developers/guides/addresses) and [Run your DApp backend](/developers/guides/server-sessions).
