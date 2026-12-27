---
title: Pay for an HTTP request with an agent
description: Authorize an agent session, buy a report over HTTPS and verify a single-use payment with ln_findReceived.
---

# Pay for an HTTP request with an agent

Use two separate [server sessions](/developers/guides/server-sessions) on Testnet4. The agent uses its own session to buy a report. The API uses a receiving session to verify payment. Each process keeps its own signing key. The agent sends the API only a payment reference and an operation ID.

## Authorize the agent

Connect from a user action and request the `ln_requestServerSession`, `ln_payAddress` and `ln_getBalance` permissions. Use the agent's public key and [key proof](/developers/guides/server-sessions#2-sign-the-key-proof). From the authorization button, check the profile on the active network.

```js
const capabilities = await provider.request({ method: "wallet_getCapabilities" })
if (!capabilities.profiles.includes("agent-payments")) throw Error("Agent sessions unavailable")
const grant = await provider.request({
  method: "ln_requestServerSession",
  params: {
    accountId, clientRequestId, publicKey, proof, label: "Report purchases",
    holder: { kind: "agent", name: "Research Agent", homepage: "https://agent.example/" },
    payees: "any",
    limits: [{
      asset: "btc", maxPerTransfer: "1000000",
      maxNetOutflow: { amount: "5000000", period: "day" }
    }]
  }
})
```

Check the returned grant. The user can reduce the requested limits or narrow payees. With `payees: "any"` the agent can pay only listed assets, each with both limits. The example allows up to 1,000 sats per transfer and 5,000 sats of net outflow per UTC day. Address payments and balance reads are requested by default. Payment status reads are included. Paying invoices requires explicitly enabling `ln_sendPayment` during review. The wallet lists the agent's spending and lets the user revoke access.

## Prepare both processes

Save the [server API signing function](/developers/server-api#canonical-signed-bytes) as `server.mjs` and the [reference parser](/wallet-provider/rwp-pay.mjs) as `rwp-pay.mjs`. Use this module on each side with Node.js 22.13 or newer. Supply a separate `session` in each process, with the approved endpoint, network, key ID and private key bytes. The receiving server's discovery response must list [ln_findReceived](/developers/api/ln_findReceived).

```js
import { randomUUID } from "node:crypto"
import { DatabaseSync } from "node:sqlite"
import { setTimeout as wait } from "node:timers/promises"
import { callServer } from "./server.mjs"
import { parsePayHeader, formatPaymentHeader } from "./rwp-pay.mjs"

export function signed(session) {
  if (session.network !== "bitcoin:testnet4") throw Error("Expected Testnet4")
  return async (method, params) => {
    const answer = await callServer({ ...session, id: randomUUID(), method, params })
    if (answer.error) throw Error(String(answer.error.code))
    return answer.result
  }
}
```

## Buy a report

Save the purchase ID before the first request and reuse it on recovery. Each agent account and network has a separate database. Set `url` and `payee` from a trusted order, independently of the HTTP response. Never use a search result to start an automatic payment.

```js
export async function buy({ call, database, purchaseId, url, payee, authorization }) {
  if (new URL(url).protocol !== "https:" || !payee.startsWith("tvra1")) throw Error("Invalid order")
  const db = new DatabaseSync(database)
  db.exec("CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, url TEXT, params TEXT, expires INTEGER, proof TEXT)")
  const get = () => db.prepare("SELECT * FROM orders WHERE id=?").get(purchaseId)
  const request = proof => fetch(url, {
    redirect: "error",
    headers: { authorization, ...(proof ? { "RWP-Payment": proof } : {}) }
  })
  try {
    if (!get()) {
      const response = await request()
      if (response.status !== 402) return response
      const quote = parsePayHeader(response.headers.get("RWP-Pay"))
      if (!quote || quote.address !== payee || quote.asset !== "btc" ||
          quote.amount !== "1000000" || quote.expires <= Date.now() / 1000) throw Error("Unexpected price")
      const { address, amount, asset, reference, memo, expires } = quote
      const params = { clientRequestId: randomUUID(), address, amount, asset, reference, memo }
      db.prepare("INSERT OR IGNORE INTO orders VALUES (?,?,?,?,NULL)")
        .run(purchaseId, url, JSON.stringify(params), expires)
    }
    const order = get()
    const params = JSON.parse(order.params)
    if (order.url !== url || params.address !== payee) throw Error("Order mismatch")
    let proof = order.proof
    if (!proof) {
      if (order.expires <= Date.now() / 1000) throw Error("Check payment status before continuing")
      const paid = await call("ln_payAddress", params)
      if (paid.state !== "succeeded" || paid.reference !== params.reference ||
          paid.asset !== params.asset || paid.amount !== params.amount ||
          paid.address !== payee) throw Error("Check payment status")
      proof = formatPaymentHeader({ reference: params.reference, operation: paid.operationId })
      db.prepare("UPDATE orders SET proof=? WHERE id=?").run(proof, purchaseId)
    }
    for (;;) {
      const result = await request(proof)
      if (result.status !== 402 || result.headers.get("Retry-After") !== "1") return result
      const retry = parsePayHeader(result.headers.get("RWP-Pay"))
      if (retry?.reference !== params.reference || Date.now() / 1000 + 1 >= order.expires) return result
      await wait(1000)
    }
  } finally {
    db.close()
  }
}
```

Call `buy` with `call: signed(agentSession)`. After a lost payment response the original parameters carry the same `clientRequestId`. If the order expires during recovery, check `ln_getPayment` with that ID. A pending receipt triggers only an HTTP retry.

## Charge for one API call

Mount this handler behind authentication on one fixed HTTPS route, `GET /report`. Reject other methods and query strings. Pass the authenticated user ID as `reader` and the report as `body`. Create one handler per receiving account and network, using `await reportService(signed(receiverSession), database)`. Each response is private.

```js
export async function reportService(call, database) {
  const { address, state } = await call("ln_getAddress", {})
  if (state !== "active" || !address.startsWith("tvra1")) throw Error("Inactive recipient")
  const db = new DatabaseSync(database)
  db.exec("CREATE TABLE IF NOT EXISTS quotes (ref TEXT PRIMARY KEY, reader TEXT, address TEXT, expires INTEGER, operation TEXT UNIQUE)")
  const now = () => Math.floor(Date.now() / 1000)
  const headers = { "Cache-Control": "no-store" }
  const challenge = (ref, expires, pending) => new Response(null, {
    status: 402, headers: {
      ...headers,
      "RWP-Pay": `v=1, address="${address}", asset="btc", amount="1000000", reference="${ref}", expires=${expires}`,
      ...(pending ? { "Retry-After": "1" } : {})
    }
  })
  return async (request, reader, body) => {
    const proof = request.headers.get("RWP-Payment")
    if (proof === null) {
      const ref = randomUUID(), expires = now() + 300
      db.prepare("INSERT INTO quotes VALUES (?,?,?,?,NULL)").run(ref, reader, address, expires)
      return challenge(ref, expires, false)
    }
    const match = /^v=1, reference="([A-Za-z0-9._:-]{1,64})", operation="([A-Za-z0-9._:-]{1,128})"$/.exec(proof)
    if (!match) return new Response(null, { status: 400, headers })
    const [, ref, operation] = match
    const order = db.prepare("SELECT * FROM quotes WHERE ref=? AND reader=? AND address=?").get(ref, reader, address)
    if (!order || order.operation || order.expires <= now()) return new Response(null, { status: 409, headers })
    const receipt = await call("ln_findReceived", { reference: ref })
    if (receipt === null) return challenge(ref, order.expires, true)
    if (receipt.operationId !== operation || receipt.amount !== "1000000" || receipt.asset !== "btc")
      return new Response(null, { status: 403, headers })
    const saved = db.prepare("UPDATE OR IGNORE quotes SET operation=? WHERE ref=? AND operation IS NULL AND expires>?")
      .run(operation, ref, now())
    return saved.changes === 1 ? new Response(body, { headers }) : new Response(null, { status: 409, headers })
  }
}
```

The single conditional update allows one delivery even when two requests arrive together. This example uses fixed prices and one report. For variable prices or multiple resources, persist the full quote and a digest of the requested method, path and body. Check those fields before consuming the reference. Signed receipt lookup covers the last 30 days. Keep order records for recovery and reconcile missing deliveries without charging again.

Use the [wire vectors](/wallet-provider/rwp-pay-vectors.json) to compare your header parser with the reference.
