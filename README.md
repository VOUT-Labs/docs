# VOUT documentation

English public documentation built with Nextra 4, Next.js App Router, and Pagefind.
`content/` is the only source of published prose. Folder `_meta.js` files own
navigation. Engineering material in the VOUT wallet repository is not copied
into the public build.

## Develop and check

Use Node 22.13.0, as pinned in `.nvmrc`.

```sh
npm ci
npm run check
npm run dev
```

Development runs at `http://localhost:4320`. For search and production rendering:

```sh
npm run build
python3 -m http.server 4320 --bind 127.0.0.1 --directory out
```

`postbuild` creates the Pagefind index under `out/_pagefind`. Search needs that
build output; running a development server alone does not create an index.
`npm run check` checks navigation, Markdown links, page metadata, and accidental
publication of local or private repository paths. It does not verify protocol
claims or external download availability.

## Content ownership

- `content/index.md`: product introduction and reading paths.
- `content/guide/product`: capabilities and the ecosystem role.
- `content/guide/guides`: installation and wallet tasks.
- `content/guide/rgb`: asset identity, validation, transfers, and interoperability.
- `content/guide/lightning`: user payments, custody, node architecture, and native RGB channels.
- `content/developers/integration.md` and `payment-links.md`: integration boundaries and payment requests.
- `content/developers`: RGB Wallet Provider 1.2, integration guides, server API and generated API reference.
- `content/guide/reference`: terminology, questions, and official links.

Follow [the editing guide](EDITORIAL.md). Evidence notes in `notes/` are for editors
and are not included in the static site. The APK is served at
`https://download.vout.app/vout.apk`, which always names the latest release, with its
checksum at `vout.apk.sha256`.

## Hosting

```sh
npm ci && npm run check && npm run build
```

The static site is written to `out`.

## Update RGB Wallet Provider

The specification's source of truth is `docs/specs/wallet-provider/` in the VOUT
monorepo; `spec/` here is a synced copy. Copy the updated files into `spec/`, then run:

```sh
npm run generate:provider
npm run check
npm run build
```

The generator writes `content/developers/api/` and the exact downloadable copy at
`public/wallet-provider/openrpc.json`. Do not edit those outputs directly.
It also publishes `rwp-server-vectors.json` and `rwp-address-vectors.json` next to it;
the server API reference and the addresses guide link to those copies.
`check:provider` validates the vendored OpenRPC 1.3 meta-schema, examples and generated
reference coverage. Inside the monorepo it also checks every legacy `window.vout`
method against mobile's protocol; that check is skipped where the wallet source is
absent. `prebuild` checks freshness; it does not generate or fetch content.
