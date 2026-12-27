import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
// Next is already pinned in package-lock.json; its vendored Ajv validates offline.
const { validate } = require('next/dist/compiled/schema-utils3')
const docs = new URL('../', import.meta.url)
// In the VOUT monorepo the spec lives in docs/specs; the published docs
// repository carries a synced copy in spec/.
const monorepoSpec = new URL('../../docs/specs/wallet-provider/', docs)
const specRoot = existsSync(monorepoSpec) ? monorepoSpec : new URL('spec/', docs)
const read = url => readFileSync(url, 'utf8')
const specText = read(new URL('openrpc.json', specRoot))
const spec = JSON.parse(specText)
if (existsSync(monorepoSpec)) {
  assert.equal(read(new URL('spec/openrpc.json', docs)), specText, 'Sync the standalone spec/openrpc.json copy before generating')
  for (const name of ['README.md', 'rwp-server-vectors.json', 'rwp-address-vectors.json', 'rwp-pay-vectors.json', 'reference/rwp-pay.mjs']) {
    assert.equal(read(new URL(`spec/${name}`, docs)), read(new URL(name, monorepoSpec)), `Sync the standalone spec/${name} copy before generating`)
  }
}
const load = name => JSON.parse(read(new URL(`vendor/${name}`, specRoot)))

// Keep upstream files byte-identical. Relocate their IDs and refs in memory to
// form one offline schema, preserving all upstream validation constraints.
function relocate(value, base) {
  if (Array.isArray(value)) return value.map(item => relocate(item, base))
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value).filter(([key, item]) => !(['$id', '$schema'].includes(key) && typeof item === 'string')).map(([key, item]) => {
    if (key === '$ref' && typeof item === 'string') {
      if (item.startsWith('#')) return [key, `#/definitions/${base}${item.slice(1)}`]
      if (/^https:\/\/meta\.json-schema\.tools\/?(#.*)?$/.test(item)) {
        return [key, `#/definitions/jsonSchema${item.includes('#') ? item.split('#')[1] : ''}`]
      }
      throw new Error(`Unvendored schema reference: ${item}`)
    }
    return [key, relocate(item, base)]
  }))
}
const meta = {
  $ref: '#/definitions/openrpc',
  definitions: {
    openrpc: relocate(load('openrpc-meta-schema.json'), 'openrpc'),
    jsonSchema: relocate(load('json-schema-meta.json'), 'jsonSchema')
  }
}
validate(meta, spec, { name: 'OpenRPC 1.3 document' })
assert.equal(spec.openrpc, '1.3.2')
assert.equal(spec.info.version, '1.4.0')
const release = `Final ${spec.info.version.split('.').slice(0, 2).join('.')}`
const methods = spec.methods
assert.equal(new Set(methods.map(m => m.name)).size, methods.length, 'Duplicate method')
const resolve = value => {
  if (!value || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(resolve)
  if (value.$ref) {
    assert.match(value.$ref, /^#\//, 'Only local references are allowed')
    const target = value.$ref.slice(2).split('/').reduce((node, key) => node?.[key], spec)
    assert.ok(target, `Unresolved ${value.$ref}`)
    return resolve(target)
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolve(item)]))
}
resolve(spec)
for (const m of methods) {
  assert.ok(['required', 'optional'].includes(m['x-conformance']))
  const params = resolve(m['x-params-schema'])
  assert.deepEqual(Object.keys(params.properties), m.params.map(p => p.name))
  assert.deepEqual(params.required, m.params.filter(p => p.required).map(p => p.name))
  for (const p of m.params) assert.deepEqual(params.properties[p.name], resolve(p.schema))
}
// The legacy alias check needs the wallet source, present only in the monorepo.
const protocolUrl = new URL('../mobile/src/browser/protocol.ts', docs)
const protocol = existsSync(protocolUrl) ? read(protocolUrl) : null
if (protocol === null) console.log('wallet-provider: legacy alias check skipped (wallet source not in this checkout)')
const declaration = protocol === null ? null : protocol.match(/export const CAPABILITIES = Object\.freeze\(\[([\s\S]*?)\] as const\)/)
const aliases = methods.flatMap(m => m['x-legacy-aliases'])
assert.equal(new Set(aliases).size, aliases.length, 'Duplicate legacy alias')
if (protocol !== null) {
  assert.ok(declaration, 'Legacy CAPABILITIES declaration could not be parsed')
  const legacy = [...declaration[1].matchAll(/"([A-Za-z]+)"/g)].map(m => m[1]).sort()
  assert.deepEqual([...aliases].sort(), legacy, 'Legacy methods must all have OpenRPC aliases')
}


const fence = value => '```json\n' + JSON.stringify(value, null, 2) + '\n```\n'
const header = (title, description) => `---\ntitle: ${title}\ndescription: ${description}\n---\n\n# ${title}\n\n`
const cell = value => String(value).replaceAll('|', '&#124;').replaceAll('\n', ' ')
function typeOf(schema) {
  const s = resolve(schema)
  if (s.oneOf || s.anyOf) return (s.oneOf || s.anyOf).map(typeOf).join(' / ')
  if (s.allOf) return typeOf(s.allOf[0])
  if (s.const !== undefined) return JSON.stringify(s.const)
  if (s.enum) return s.enum.map(x => JSON.stringify(x)).join(' / ')
  if (s.type === 'array') return `array of ${typeOf(s.items)}`
  return s.type
}
function constraints(schema) {
  const s = resolve(schema)
  return [s.description, s.pattern && `Pattern: ${s.pattern}.`, s.maxLength && `Max length: ${s.maxLength}.`, s.minimum !== undefined && `Minimum: ${s.minimum}.`, s.maximum !== undefined && `Maximum: ${s.maximum}.`, s.format && `Format: ${s.format}.`, s.uniqueItems && 'Unique items.'].filter(Boolean).join(' ')
}
function fields(schema, prefix = '', required = true) {
  const s = resolve(schema)
  if (s.oneOf || s.anyOf) return (s.oneOf || s.anyOf).map((branch, i) => fields(branch, `${prefix ? prefix + '.' : ''}variant${i + 1}`, required)).join('')
  if (s.allOf && !s.type) {
    const base = structuredClone(s.allOf[0])
    for (const branch of s.allOf.slice(1)) {
      for (const [key, value] of Object.entries(branch.properties || {})) base.properties[key] = { ...base.properties[key], ...value }
      base.required = [...new Set([...(base.required || []), ...(branch.required || [])])]
    }
    return fields(base, prefix, required)
  }
  if (s.type === 'array') return fields(s.items, prefix + '[]', true)
  if (s.type !== 'object') return `| ${cell(prefix || 'result')} | ${cell(typeOf(s))} | ${required ? 'Yes' : 'No'} | ${cell(constraints(s)) || '—'} |\n`
  return Object.entries(s.properties).map(([name, child]) => {
    const field = prefix ? prefix + '.' + name : name
    const needed = s.required.includes(name)
    const line = `| ${cell(field)} | ${cell(typeOf(child))} | ${needed ? 'Yes' : 'No'} | ${cell(constraints(child)) || '—'} |\n`
    const expanded = resolve(child)
    return line + (expanded.type === 'object' || expanded.type === 'array' && resolve(expanded.items).type === 'object' ? fields(child, field) : '')
  }).join('')
}
const fieldHeader = '| Field | Type | Required | Description / constraints |\n| --- | --- | --- | --- |\n'
const pages = new Map()
const navigation = { index: 'API reference' }
const conformance = m => m['x-required-in-profiles']?.includes('lightning')
  ? 'required in lightning profile; optional otherwise'
  : m['x-required-in-profiles']?.includes('lightning-server')
    ? `required in lightning-server profile; ${m['x-transports']?.includes('remote-session') ? 'server API only' : 'optional otherwise'}`
  : m['x-required-in-profiles']?.includes('agent-payments') ? 'required in agent-payments profile; server API only'
  : m['x-extension'] === 'lightning-sessions' ? 'required when session extension is offered; optional otherwise'
  : m['x-extension'] === 'project-tools' ? 'optional, injected provider only'
  : `${m['x-conformance']} — ${m['x-profile']}`
let index = header('RGB Wallet Provider API reference', `RWP ${spec.info.version.split('.').slice(0, 2).join('.')} method, event and error contracts generated from OpenRPC 1.3.`)
index += `RGB Wallet Provider (RWP) ${spec.info.version} — ${release}. See [versions and roadmap](/developers/status).\n\nUse [openrpc.json](/wallet-provider/openrpc.json) for complete JSON Schemas and code generation. This reference is generated from that source. Specification text: CC0-1.0; code, schemas and examples: MIT. See [licensing and contributing](/developers#license-and-contribute).\n\n| Method | Conformance |\n| --- | --- |\n`
for (const m of methods) {
  navigation[m.name] = m.name
  index += `| [${m.name}](/developers/api/${m.name}) | ${conformance(m)} |\n`
  let page = header(m.name, m.summary)
  page += `${m.summary}\n\n${release} (${spec.info.version}) · ${conformance(m)} · Specified since ${m['x-since'] || '1.0.0'}${m['x-updated-in'] ? '; extended in ' + m['x-updated-in'] : ''}.\n\n${m.description}\n\n`
  page += '## Parameters\n\n'
  if (!m.params.length) page += 'None. Omit `params` or pass `{}`.\n'
  else {
    page += '| Name | Type | Required | Description |\n| --- | --- | --- | --- |\n'
    for (const p of m.params) page += `| ${p.name} | ${cell(typeOf(p.schema))} | ${p.required ? 'Yes' : 'No'} | ${cell(p.description)} |\n`
    page += '\nPass named object parameters. Unknown fields are rejected. Full constraints: [OpenRPC schema](/wallet-provider/openrpc.json).\n'
    for (const p of m.params.filter(p => { const s = resolve(p.schema); return s.type === 'object' || s.type === 'array' && s.items.type === 'object' })) {
      page += `\n${p.name} fields:\n\n` + fieldHeader + fields(p.schema, p.name)
    }
  }
  page += '\n## Returns\n\n' + fieldHeader + fields(m.result.schema)
  page += '\n## Errors\n\n| Code | Meaning |\n| --- | --- |\n'
  for (const e of m.errors.map(resolve)) page += `| ${e.code} | ${e.message} |\n`
  page += '\nSee [error data and recovery](/developers/api/events#rpc-error-object).\n'
  page += '\n## Example request/response\n\nSynthetic values illustrate shape; replace them with validated values.\n'
  for (const example of m.examples) {
    const params = Object.fromEntries(example.params.map(p => [p.name, p.value]))
    validate(resolve(m['x-params-schema']), params)
    // schema-utils treats a top-level data array as a list of configurations.
    validate({ type: 'object', properties: { value: resolve(m.result.schema) }, required: ['value'] }, { value: example.result.value })
    page += `\n### ${example.name}\n\nRequest:\n\n` + fence({ jsonrpc: '2.0', id: '1', method: m.name, params })
    page += '\nResponse:\n\n' + fence({ jsonrpc: '2.0', id: '1', result: example.result.value })
  }
  pages.set(m.name + '.md', page)
}
index += '\nRequired core methods apply to every provider. Required RGB methods apply to the full RGB profile. The lightning profile requires its five methods and two payment/invoice events. The optional session extension requires all three session methods and its event. The lightning-server profile requires the lightning profile, the session extension, ln_requestServerSession, ln_getInvoice, ln_getAddress, ln_payAddress and the signed [server API](/developers/server-api), including ln_rotateServerKey and ln_getEvents. The [agent-payments profile](/developers/guides/agent-payments) also requires agent sessions, RWP-PAY/1 and ln_findReceived. wallet_signIn and balance access stay optional. Detect optional methods individually.\n\nSee [events and errors](/developers/api/events).\n'
pages.set('index.md', index)
navigation.events = 'Events and errors'
let events = header('Events and errors', 'Subscribe to provider events and handle RPC errors.')
events += '```js\nprovider.on("rgb_transferStatusChanged", onStatus);\n// On cleanup:\nprovider.removeListener("rgb_transferStatusChanged", onStatus);\n```\n\nSubscribe before submitting a request. Poll after reconnecting; events can be missed.\n\n'
for (const e of spec['x-events']) {
  events += `## ${e.name}\n\n${e.description}\n\n` + fieldHeader + fields(e.schema) + '\n'
  let page = header(e.name, `Subscribe to ${e.name}.`)
  page += `${e.description}\n\n${release} (${spec.info.version}) · specified since ${e['x-since'] || '1.0.0'}.\n\n`
  page += '## Parameters\n\nThe event listener receives this payload:\n\n' + fieldHeader + fields(e.schema)
  page += '\n## Returns\n\nEvents are notifications; no response is sent. `provider.on` returns the provider.\n\n## Errors\n\nUnsupported event names fail with -32602 at registration. Delivery is best effort; recover through the matching read method or exact invoice replay.\n\n## Example notification\n\n'
  if (e['x-example']) {
    validate({ type: 'object', properties: { value: resolve(e.schema) }, required: ['value'] }, { value: e['x-example'] })
    page += fence({ jsonrpc: '2.0', method: e.name, params: e['x-example'] })
  } else page += '```js\nprovider.on("' + e.name + '", payload => {\n  // Handle this origin-scoped snapshot.\n});\n```\n'
  pages.set(e.name + '.md', page)
  navigation[e.name] = e.name
  index += `\n- [${e.name}](/developers/api/${e.name})`
}
pages.set('index.md', index + '\n')
events += '## RPC error object\n\n' + fieldHeader + fields(spec.components.schemas.RpcError)
events += '\n## Error codes\n\n| Code | Meaning |\n| --- | --- |\n'
for (const e of Object.values(spec.components.errors)) events += `| ${e.code} | ${e.message} |\n`
events += '\nUse `code` and `data.outcome`, not message text. `not_submitted` requires durable evidence that no irreversible effect occurred. Otherwise treat the outcome as `unknown`. Missing/inaccessible operation errors do not prove non-payment.\n\nJSON-RPC framing errors (-32700, -32600, -32601, -32603) apply at a wire decoder. Injected unsupported methods use 4200.\n'
pages.set('events.md', events)
pages.set('_meta.js', 'export default ' + JSON.stringify(navigation, null, 2) + '\n')
const directory = new URL('content/developers/api/', docs)
const publicFile = new URL('public/wallet-provider/openrpc.json', docs)
const generate = process.argv.includes('--write')
const publishedFiles = ['LICENSE-CC0', 'LICENSE-MIT', 'rwp-server-vectors.json', 'rwp-address-vectors.json', 'rwp-pay-vectors.json', 'rwp-pay.mjs']
const artifact = name => read(new URL(name === 'rwp-pay.mjs' ? 'reference/rwp-pay.mjs' : name, specRoot))
if (generate) {
  mkdirSync(directory, { recursive: true })
  mkdirSync(new URL('.', publicFile), { recursive: true })
  for (const [name, body] of pages) writeFileSync(new URL(name, directory), body)
  writeFileSync(publicFile, specText)
  for (const name of publishedFiles) writeFileSync(new URL(name, new URL('.', publicFile)), artifact(name))
} else {
  for (const [name, body] of pages) assert.equal(read(new URL(name, directory)), body, `Stale generated reference: ${name}; run npm run generate:provider`)
  assert.deepEqual(readdirSync(directory).sort(), [...pages.keys()].sort(), 'Unexpected generated API page')
  assert.equal(read(publicFile), specText, 'Stale published OpenRPC copy')
  for (const name of publishedFiles) assert.equal(read(new URL(name, new URL('.', publicFile))), artifact(name), `Stale published file: ${name}`)
}
for (const m of methods) assert.ok(pages.get('index.md').includes(`/developers/api/${m.name}`))

// Failure probes ensure the validator is actually applying the vendored schema.
for (const corrupt of [s => delete s.info, s => { s.methods[0].params = 'invalid' }, s => { s.methods[0].result.schema = { type: 'bogus' } }]) {
  const invalid = structuredClone(spec)
  corrupt(invalid)
  assert.throws(() => validate(meta, invalid), 'Meta-schema failed to reject malformed OpenRPC')
}
const statusParams = resolve(methods.find(m => m.name === 'rgb_getTransferStatus')['x-params-schema'])
validate(statusParams, { accountId: 'a', clientRequestId: 'r' })
assert.throws(() => validate(statusParams, { accountId: 'a' }))
assert.throws(() => validate(statusParams, { accountId: 'a', operationId: 'o', clientRequestId: 'r' }))
for (const amount of ['1.0', '01', '-1', '1e3', 100]) assert.throws(() => validate(resolve(spec.components.schemas.PositiveUnits), amount))
console.log(`Validated OpenRPC 1.3, ${methods.length} method references, ${aliases.length} legacy aliases, event schemas and negative probes (${generate ? 'generated' : 'checked'}).`)

// Verify sign-in optional-field serialization against checked-in wire examples.
const signMethod = methods.find(m => m.name === 'btc_signMessage')
const signParams = resolve(signMethod['x-params-schema'])
function signInMessage(address, network, c) {
  let message = `${c.domain} wants you to sign in with your Bitcoin account:\n${address}\n\n`
  if (c.statement !== undefined) message += `${c.statement}\n`
  message += `\nURI: ${c.uri}\nVersion: ${c.version}\nNetwork: ${network}`
  message += `\nNonce: ${c.nonce}\nIssued At: ${c.issuedAt}\nExpiration Time: ${c.expirationTime}`
  if (c.notBefore !== undefined) message += `\nNot Before: ${c.notBefore}`
  if (c.requestId !== undefined) message += `\nRequest ID: ${c.requestId}`
  if (c.resources !== undefined) message += '\nResources:' + c.resources.map(uri => `\n- ${uri}`).join('')
  return message
}
for (const example of signMethod.examples) {
  const params = Object.fromEntries(example.params.map(p => [p.name, p.value]))
  validate(signParams, params)
  assert.equal(signInMessage(params.address, example.result.value.network, params.challenge), example.result.value.message)
  assert.ok(Buffer.byteLength(example.result.value.message, 'utf8') <= 8192)
  validate(resolve(spec.components.schemas.MessageSignature), example.result.value)
}
const signExample = Object.fromEntries(signMethod.examples[0].params.map(p => [p.name, p.value]))
for (const patch of [{ version: '2' }, { statement: '' }, { statement: 'line\nbreak' }, { requestId: '%bad%' }, { resources: [] }, { resources: ['relative/path'] }, { notBefore: 'invalid' }, { network: 'bitcoin:mainnet' }]) {
  assert.throws(() => validate(signParams, { ...signExample, challenge: { ...signExample.challenge, ...patch } }))
}
for (const signature of ['RVhBTVBMRQ==', 'fulRVhBTVBMRQ==']) {
  assert.throws(() => validate(resolve(spec.components.schemas.MessageSignature), { ...signMethod.examples[0].result.value, signature }))
}
assert.equal(spec.info.title, 'RGB Wallet Provider')
assert.equal(spec.info.license.name, 'MIT')
assert.equal(spec['x-specification-license'], 'CC0-1.0')
assert.equal(spec['x-deduplication'].minimumRetentionDays, 30)
assert.deepEqual(spec['x-discovery'], { request: 'rgbwallet:requestProvider', announce: 'rgbwallet:announceProvider' })
assert.ok(methods.every(m => !/vout/i.test(m.name)))
console.log('Validated RWP sign-in optional fields, signature encoding, licensing and retention contract.')

// Compatibility and authorization-shape probes cover the 1.1 extension boundaries.
const paramsFor = name => resolve(methods.find(m => m.name === name)['x-params-schema'])
const reject = (name, value) => assert.throws(() => validate(paramsFor(name), value))
const base = { accountId: 'a', clientRequestId: 'r' }
validate(paramsFor('ln_sendPayment'), { ...base, invoice: 'lntbEXAMPLE' })
validate(paramsFor('ln_makeInvoice'), { ...base, amountMsat: '1', expiresAt: '2030-01-01T00:00:00Z' })
reject('ln_sendPayment', { ...base, invoice: 'vln1EXAMPLE', kind: 'rgb-lightning' })
reject('ln_sendPayment', { ...base, invoice: 'lntbEXAMPLE', sessionId: 's' })
reject('ln_makeInvoice', { ...base, amountMsat: '1', asset: 'btc', amount: '1', expiresAt: '2030-01-01T00:00:00Z' })
reject('ln_getPayment', { accountId: 'a' })
reject('ln_getPayment', { accountId: 'a', operationId: 'o', clientRequestId: 'r' })
reject('ln_payLightningAddress', { ...base, address: 'alice@example.com', asset: 'rgb:contract', amount: '1' })
reject('ln_requestSession', { ...base, label: 'test', methods: ['btc_sendTransfer'], budgets: [], expiresAt: '2030-01-01T00:00:00Z' })
const paid = spec['x-events'].find(e => e.name === 'ln_invoicePaid')['x-example']
assert.throws(() => validate(resolve(spec.components.schemas.LightningInvoicePaid), { ...paid, state: 'unpaid' }))
const pending = spec['x-events'].find(e => e.name === 'ln_paymentChanged')['x-example']
assert.throws(() => validate(resolve(spec.components.schemas.LightningPaymentStatus), { ...pending, preimage: '0'.repeat(64) }))
for (const name of ['ln_sendPayment', 'ln_makeInvoice']) {
  const m = methods.find(m => m.name === name)
  validate(resolve(spec.components.schemas[name === 'ln_sendPayment' ? 'LightningPayment' : 'LightningInvoice']), m.examples[0].result.value)
}
for (const e of spec['x-events']) assert.ok(pages.has(e.name + '.md'), `Missing event reference ${e.name}`)
console.log('Validated Lightning 1.0 compatibility examples, 1.1 parameter boundaries and event examples.')

reject('ln_requestSession', { ...base, label: 'test', methods: ['ln_sendPayment'], budgets: [], expiresAt: '2030-01-01T00:00:00Z' })
assert.throws(() => validate(resolve(spec.components.schemas.LightningInvoiceStatus), { ...paid, asset: 'contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw' }))
assert.throws(() => validate(resolve(spec.components.schemas.LightningInvoiceStatus), { ...paid, kind: 'rgb-lightning', format: 'vln1' }))

// 1.1.1 corrects the RGB v0.12 wire family, without normalizing opaque invoice bytes.
const contractId = 'contract:qKpMlzOe-Imn6ysZ-a8JjG2p-WHWvaFm-BWMiPi3-_LvnfRw'
const contractSchema = resolve(spec.components.schemas.ContractId)
const invoiceSchema = resolve(spec.components.schemas.RgbInvoice)
for (const id of [contractId, 'contract:s1FGCCMy-cB63W4_-qdNaXyE-ocoELq7-sNbV0yu-7NMZe8g', 'contract:CeSleWWK-tOojCgA-9UQx8d~-5KkTElM-36KMjCk-RRcRRYI']) validate(contractSchema, id)
for (const id of ['btc', 'DOGE', 'rgb:EXAMPLE_CONTRACT', 'contract:x', contractId.replaceAll('-', ''), `bitlight:testnet4:${contractId}`, `${contractId}\n`, `${contractId}\u0000`]) {
  assert.throws(() => validate(contractSchema, id))
}
const rgbCreate = methods.find(m => m.name === 'rgb_createInvoice')
for (const example of rgbCreate.examples) {
  const result = example.result.value
  const params = Object.fromEntries(example.params.map(p => [p.name, p.value]))
  const prefix = result.network === 'bitcoin:mainnet' ? 'contract:bc@' : 'contract:tb@'
  assert.ok(result.invoice.startsWith(prefix))
  assert.ok(result.invoice.includes(`vout-network=${result.network.slice('bitcoin:'.length)}`))
  assert.equal(result.amount, params.amount)
  assert.equal(result.asset.contractId, params.contractId)
  assert.equal(result.expiresAt, params.expiresAt)
  validate(invoiceSchema, result.invoice)
  assert.equal(JSON.parse(JSON.stringify({ invoice: result.invoice })).invoice, result.invoice)
  for (const invoice of [` ${result.invoice}`, `${result.invoice}\n`, `${result.invoice}\u0000`, result.invoice.replace('contract:', 'rgb:')]) {
    assert.throws(() => validate(invoiceSchema, invoice))
  }
}
for (const invoice of ['rgb:EXAMPLE_INVOICE', 'contract:bc@', 'contract:tb@', 'contract:regtest@x', 'vln1EXAMPLE', 'lnbcEXAMPLE']) assert.throws(() => validate(invoiceSchema, invoice))
for (const asset of ['btc', contractId]) validate(resolve(spec.components.schemas.LightningAsset), asset)
for (const asset of ['rgb:asset', 'DOGE', 'any-supported-rgb', `bitlight:testnet4:${contractId}`]) assert.throws(() => validate(resolve(spec.components.schemas.LightningAsset), asset))
validate(resolve(spec.components.schemas.LightningInfo.properties.supportedAssets.items), 'any-supported-rgb')
validate(resolve(spec.components.schemas.LightningLimit.properties.asset), 'any-supported-rgb')
// 1.2.0 adds seven methods; earlier introduction versions stay unchanged.
assert.equal(methods.length, 30)
for (const m of methods.filter(m => m['x-since'])) assert.ok(['1.1.0', '1.2.0', '1.4.0'].includes(m['x-since']), `${m.name} introduction version`)
assert.deepEqual(methods.filter(m => m['x-since'] === '1.2.0').map(m => m.name), ['wallet_signIn', 'ln_getInvoice', 'ln_requestServerSession', 'ln_rotateServerKey', 'ln_getAddress', 'ln_payAddress', 'ln_getEvents'])
for (const e of spec['x-events'].filter(e => e['x-since'])) assert.equal(e['x-since'], '1.1.0')
console.log('Validated RWP 1.1.1 canonical Contract IDs, dual-network opaque invoice examples, Lightning asset boundaries and method introduction versions.')

// 1.2.0 sign-in identity and server-session boundaries.
const identityMethod = methods.find(m => m.name === 'wallet_signIn')
for (const example of identityMethod.examples) {
  const params = Object.fromEntries(example.params.map(p => [p.name, p.value]))
  const result = example.result.value
  const message = signInMessage(result.identity, result.network, params.challenge)
    .replace(' wants you to sign in with your Bitcoin account:\n', ' wants you to sign in with your RWP identity:\n')
  assert.equal(message, result.message)
  validate(resolve(spec.components.schemas.IdentitySignature), result)
}
const identityChallenge = identityMethod.examples[0].params.find(p => p.name === 'challenge').value
reject('wallet_signIn', { accountId: 'a', address: 'tb1qEXAMPLE', challenge: identityChallenge })
reject('ln_sendPayment', { ...base, invoice: 'lntbEXAMPLE', expectedAsset: 'btc' })
reject('ln_sendPayment', { ...base, invoice: 'lntbEXAMPLE', kind: 'bolt11', expectedAmount: '1' })
validate(paramsFor('ln_sendPayment'), { ...base, invoice: 'lntbEXAMPLE', kind: 'bolt11', expectedAsset: 'btc', expectedAmount: '1', maxFee: '0' })
reject('ln_getInvoice', { accountId: 'a' })
const serverBase = { ...base, label: 'test', publicKey: 'A'.repeat(43), proof: 'A'.repeat(86) }
validate(paramsFor('ln_requestServerSession'), serverBase)
reject('ln_requestServerSession', { ...serverBase, budgets: [] })
reject('ln_requestServerSession', { ...serverBase, ratePerMinute: 600 })
reject('ln_requestServerSession', { ...serverBase, methods: ['ln_getPayment'] })
reject('ln_requestServerSession', { ...serverBase, payees: 'everyone' })
reject('ln_requestServerSession', { ...serverBase, limits: [{ asset: 'btc' }] })
reject('ln_requestServerSession', { ...serverBase, limits: [{ asset: 'btc', maxNetOutflow: { amount: '1', period: 'daily' } }] })
reject('ln_requestServerSession', { ...serverBase, allowedIps: Array.from({ length: 9 }, (_, i) => `10.0.${i}.0/24`) })
const serverSession = methods.find(m => m.name === 'ln_requestServerSession').examples[0].result.value
const { keyId, ...withoutKey } = serverSession
assert.ok(keyId)
assert.throws(() => validate(resolve(spec.components.schemas.LightningSession), withoutKey))
assert.equal(spec['x-server-sessions'].defaultRatePerMinute, 6000)
assert.equal(spec['x-server-sessions'].maxRatePerMinute, 60000)
assert.equal(spec['x-server-sessions'].clockSkewSeconds, 120)
console.log('Validated RWP 1.2.0 sign-in identity examples and server-session parameter boundaries.')

// 1.2.0 address payments: published address vectors, address shape and event/request boundaries.
const addressVectors = JSON.parse(read(new URL('rwp-address-vectors.json', specRoot)))
const addressSchema = resolve(spec.components.schemas.RwpAddress)
assert.deepEqual(spec['x-addresses'].hrp, addressVectors.hrp)
for (const vector of [...addressVectors.addresses, ...addressVectors.otherHrp.addresses]) validate(addressSchema, vector.address)
for (const vector of addressVectors.invalid.filter(v => v.code === -32602 && !v.case.startsWith('checksum') && !v.case.startsWith('bech32 '))) {
  assert.throws(() => validate(addressSchema, vector.address), `Address shape accepted: ${vector.case}`)
}
assert.equal(addressVectors.activation.message, ['RWP-ADDRESS/1', addressVectors.activation.network, addressVectors.activation.origin, addressVectors.activation.address].join('\n'))
const member = addressVectors.addresses[0].address
const payBase = { clientRequestId: 'payout:round-1', address: member, asset: 'btc', amount: '1' }
validate(paramsFor('ln_payAddress'), payBase)
validate(paramsFor('ln_payAddress'), { ...payBase, accountId: 'a', reference: 'round-1', memo: 'Round 1', sessionId: 's' })
reject('ln_payAddress', { ...payBase, amount: '0' })
reject('ln_payAddress', { ...payBase, reference: 'round 1' })
reject('ln_payAddress', { ...payBase, reference: 'r'.repeat(65) })
reject('ln_payAddress', { ...payBase, memo: 'x'.repeat(141) })
reject('ln_payAddress', { ...payBase, address: member.toUpperCase() })
reject('ln_payAddress', { ...payBase, asset: 'DOGE' })
validate(paramsFor('ln_getAddress'), {})
validate(paramsFor('ln_getEvents'), {})
reject('ln_getEvents', { limit: 501 })
reject('ln_getEvents', { waitMs: 25001 })
reject('ln_getEvents', { cursor: '' })
validate(paramsFor('ln_requestSession'), { ...base, label: 'test', methods: ['ln_payAddress'], budgets: [{ asset: 'btc', amount: '2', period: 'daily', maxPaymentAmount: '1' }], expiresAt: '2030-01-01T00:00:00Z', payees: [member] })
reject('ln_requestSession', { ...base, label: 'test', methods: ['ln_payAddress'], budgets: [], expiresAt: '2030-01-01T00:00:00Z' })
reject('ln_requestSession', { ...base, label: 'test', methods: ['ln_payAddress'], budgets: [{ asset: 'btc', amount: '2', period: 'daily', maxPaymentAmount: '1' }], expiresAt: '2030-01-01T00:00:00Z', payees: Array.from({ length: 5 }, (_, i) => addressVectors.addresses[i].address) })
const eventsExample = methods.find(m => m.name === 'ln_getEvents').examples[0].result.value
const eventSchema = resolve(spec.components.schemas.RwpEvent)
const received = eventsExample.events[0]
assert.throws(() => validate(eventSchema, { ...received, payment: undefined }))
assert.throws(() => validate(eventSchema, { ...received, address: { address: member, state: 'active' } }))
validate(eventSchema, { id: 'e', type: 'session.changed', at: '2030-01-01T00:00:00Z' })
assert.throws(() => validate(eventSchema, { id: 'e', type: 'address.changed', at: '2030-01-01T00:00:00Z' }))
// 1.3.1 payment.transferred: a member-to-member payment on the origin's page carries a payment, never an address.
const transferred = eventsExample.events.find(e => e.type === 'payment.transferred')
validate(eventSchema, transferred)
assert.throws(() => validate(eventSchema, { ...transferred, payment: undefined }))
assert.throws(() => validate(eventSchema, { ...transferred, address: { address: member, state: 'active' } }))
const paymentResult = methods.find(m => m.name === 'ln_payAddress').examples[0].result.value
assert.throws(() => validate(resolve(spec.components.schemas.AddressPayment), { ...paymentResult, fee: '1' }))
assert.throws(() => validate(resolve(spec.components.schemas.AddressPayment), { ...paymentResult, state: 'pending' }))
validate({ type: 'object', properties: { value: resolve(methods.find(m => m.name === 'ln_getPayment').result.schema) } }, { value: paymentResult })
const projectSession = methods.find(m => m.name === 'ln_requestServerSession').examples[0].result.value
const { projectAddress, ...withoutProject } = projectSession
assert.ok(projectAddress)
assert.throws(() => validate(resolve(spec.components.schemas.LightningSession), withoutProject))
console.log(`Validated RWP 1.2.0 address vectors (${addressVectors.addresses.length}), address payments, event stream and server-session limits.`)

// 1.3.0 one-step connect: optional signIn/address ride on their method grants and return the standalone results.
const connectMethod = methods.find(m => m.name === 'wallet_connect')
const oneStep = Object.fromEntries(connectMethod.examples.find(e => e.params.some(p => p.name === 'signIn')).params.map(p => [p.name, p.value]))
validate(paramsFor('wallet_connect'), oneStep)
validate(paramsFor('wallet_connect'), { permissions: { methods: [], contracts: [] } })
reject('wallet_connect', { ...oneStep, permissions: { methods: ['ln_getAddress'], contracts: [] } })
reject('wallet_connect', { ...oneStep, permissions: { methods: ['wallet_signIn'], contracts: [] } })
reject('wallet_connect', { ...oneStep, address: false })
reject('wallet_connect', { ...oneStep, signIn: { challenge: oneStep.signIn.challenge, accountId: 'a' } })
reject('wallet_connect', { ...oneStep, signIn: { challenge: { ...oneStep.signIn.challenge, version: '2' } } })
const connection = resolve(spec.components.schemas.Connection)
const oneStepResult = connectMethod.examples.find(e => e.params.some(p => p.name === 'signIn')).result.value
assert.deepEqual(oneStepResult.signIn, identityMethod.examples[0].result.value)
assert.deepEqual(oneStepResult.address, methods.find(m => m.name === 'ln_getAddress').examples[0].result.value)
assert.throws(() => validate(connection, { ...oneStepResult, signIn: { ...oneStepResult.signIn, format: 'bip322-simple' } }))
assert.deepEqual(resolve(spec.components.schemas.Capabilities).properties.connectExtensions.items.enum, ['signIn', 'address'])
console.log('Validated RWP 1.3.0 one-step connect parameters, results and capability discovery.')

const agent = { ...serverBase, holder: { kind: 'agent', name: 'Research Agent', homepage: 'https://agent.example/' }, payees: 'any' }
const both = { asset: 'btc', maxPerTransfer: '1', maxNetOutflow: { amount: '2', period: 'day' } }
validate(paramsFor('ln_requestServerSession'), { ...agent, limits: [both] })
reject('ln_requestServerSession', agent)
reject('ln_requestServerSession', { ...agent, limits: [{ ...both, maxNetOutflow: { amount: '1', period: 'week' } }] })
reject('ln_requestServerSession', { ...agent, limits: [{ asset: 'btc', maxPerTransfer: '1' }] })
reject('ln_requestServerSession', { ...agent, limits: [both], holder: { kind: 'agent' } })
validate(paramsFor('ln_findReceived'), { reference: 'report:42' })
reject('ln_findReceived', { reference: 'r'.repeat(65) })
reject('ln_findReceived', { reference: 'x', network: 'bitcoin:mainnet' })
const lookup = methods.find(m => m.name === 'ln_findReceived')
assert.deepEqual(lookup['x-transports'], ['remote-session'])
validate({ type: 'object', properties: { value: resolve(lookup.result.schema) } }, { value: null })
console.log('Validated RWP 1.4.0 agent limits and receipt lookup.')

const distribution = methods.find(m => m.name === 'ln_createDistribution')
assert.deepEqual(distribution['x-transports'], ['injected'])
const drop = { asset: contractId, source: 'group', payAsset: contractId, total: '9007199254740993', weight: 'equal', minUnits: '0' }
validate(paramsFor(distribution.name), drop)
for (const change of [
  { asset: 'btc' }, { source: 'addresses' }, { payAsset: 'any-supported-rgb' }, { weight: 'custom' },
  { total: '0' }, { total: 1 }, { total: '01' }, { minUnits: '-1' }, { minUnits: '1.5' },
  { sessionId: 's' }, { operationId: 'op' }, { network: 'bitcoin:mainnet' }, { recipients: ['alice'] }
]) reject(distribution.name, { ...drop, ...change })
reject('ln_requestServerSession', { ...serverBase, methods: [distribution.name] })
reject('ln_requestSession', { ...base, label: 'test', methods: [distribution.name], budgets: [], expiresAt: '2030-01-01T00:00:00Z' })
const dropStatus = resolve(distribution.result.schema)
const funded = distribution.examples[0].result.value
validate(dropStatus, { ...funded, state: 'paying', paid: 1 })
for (const change of [{ paid: '1' }, { state: 'done' }, { finishedAt: funded.createdAt }, { recipients: ['alice'] }, { accounts: [] }]) {
  assert.throws(() => validate(dropStatus, { ...funded, ...change }))
}
