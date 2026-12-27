---
title: Handle permissions and payment outcomes
description: Request narrow access, preserve wallet review and recover uncertain payments without duplicate spending.
---

# Handle permissions and payment outcomes

## Request only the access you need

Connect from a user action. Request specific methods and Contract IDs, then check the returned grant. Do not request an inventory, raw background signing or a wildcard contract permission. Request `ln_getBalance` only when you need balances; it requires separate explicit approval.

Treat discovery names, icons and reverse-domain labels as untrusted. Render names as text and icons as images. Neither a familiar icon nor a provider's capabilities prove wallet identity, holdings or payment completion.

## Preserve native review

Your page submits an intent. The wallet independently displays the origin, account, network, destination, asset, exact amount, fees and custody model before effects. An approved [Lightning session](/developers/guides/lightning-sessions) or [DApp server session](/developers/guides/server-sessions) can replace per-payment review only within its granted methods, assets, budgets or limits, payees and expiry. For `ln_payAddress`, the wallet also shows its service's verdict on the payee address, such as the project address of your origin.

Do not imitate the wallet's approval screen, obscure its origin, prefill a fake success state or ask for seeds, descriptors or raw PSBT signing. Use exact base-unit strings and validated precision. The wallet must preserve other RGB allocations even when the requested payment is BTC.

## Recover an unknown outcome

```js
try {
  return await provider.request({ method: "rgb_sendTransfer", params: savedIntent });
} catch (error) {
  if (error.code === 4001 && error.data?.outcome === "not_submitted") {
    return { uiState: "rejected" };
  }
  // Preserve savedIntent. Reconnect to the same scope before looking it up.
  return { uiState: "check-existing-operation", requestId: savedIntent.clientRequestId };
}
```

> **Warning:** A timeout, disconnect or missing callback cannot prove that a payment did not happen. Do not create a new payment key to retry an unknown outcome.

Persist the intent before submission. Keep the same `clientRequestId` after a response loss. Poll `rgb_getTransferStatus` or `ln_getPayment` by that key or its operation ID. A missing/inaccessible record is not evidence of non-payment; use wallet activity if you cannot restore the original scope.

## Respond to scope changes

Clear active account and permission state on revocation, wallet switch or network change. Require a new connection before another action. Do not move an operation or saved invoice between Mainnet and Testnet4.

Cancel UI work without claiming to cancel submitted wallet operations. Remove event listeners on page teardown. Match event account, network, operation and revision before updating a visible payment.

## Verify receipt independently

Browser responses and events are untrusted input to your server. For RGB, validate payment records against your receiving wallet's consignment, beneficiary, amount, anchor and acknowledgement records. For Lightning, verify the exact asset, amount, invoice and settled receipt through your receiving node or service. For address payments, act only on `payment.received` events read by your backend over the server API, and recompute payers' addresses from verified `wallet_signIn` identities. Record each receipt atomically and handle duplicate notifications and reorgs.

Limit invoice exposure to payment participants. Avoid live invoices, callback material and sign-in challenges in analytics, logs and URLs. A deep-link nonce alone does not authenticate a success callback; use the selected transport's authenticated session rules.

## Bound delegated Lightning access

Keep each session scoped to its origin, account and network. Request only the methods and exact assets you need. Check the returned grant; the wallet can reduce your requested limits. Balance access requires its own explicit approval even inside a session.

A session budget counts total debits, including fees. Pending and unknown payments retain reservations. Do not rotate request IDs to bypass a limit, and do not silently retry a rejected session call as a normally reviewed payment. Error `4300` means a session limit or payee restriction prevented submission; offer a separate user action only when the wallet reports `outcome: "not_submitted"`.

Expose session expiry and a revoke action in your app. The user can also revoke immediately in the wallet and inspect its audit log. Revocation blocks new effects; it does not reverse a submitted payment.

## Verify sign-in identities

A `wallet_signIn` identity is a persistent pseudonym for one exact origin. Key accounts by `(network, identity)` and serve sign-in from one canonical origin; a different host, `www.` prefix or port yields a different identity. Verify the BIP340 signature against a message you rebuild from your stored challenge, enforce its time bounds and consume its nonce once. Do not treat an identity as a Bitcoin address, proof of funds or payment authority. Use `btc_signMessage` only when you need a specific address.

## Protect server session keys

A [DApp server session](/developers/guides/server-sessions) key can act for your project account within its limits without the owner present. Generate it on the server that uses it, keep the private key out of browsers, logs, URLs and source control, and restrict file access to the signing process. Request only the methods you use, and set `maxPerTransfer` and `maxNetOutflow` limits that match your payouts. Keep `payees: "origin"` unless you must pay addresses or invoices outside your origin, and set `allowedIps` when your servers have fixed addresses.

Sign each transmission with a fresh nonce and current time, and build the signed bytes from the endpoint you stored, not from request input. Rotate the key with `ln_rotateServerKey` on a schedule and after any suspected exposure. Pass `expectedAsset`, `expectedAmount` and `maxFee` when your server pays, so a substituted invoice fails before any effect. Derive each payout's `clientRequestId` from your own record, such as `payout:{roundId}`, so a retry cannot pay twice. Treat `unknown` outcomes as pending and recover them with the same `clientRequestId`.

The user can revoke a server session in the wallet at any time and sees each request in its audit log. Revocation stops new effects; it does not reverse submitted payments.
