# Editing VOUT documentation

Write for a person trying to use a wallet, understand RGB, or build an integration.
Identify the reader's task before choosing the page structure. User instructions
belong in `guides/`; protocol and implementation explanations belong in `rgb/`
and `lightning/`.

## Product behavior and sources

Describe the product itself on public pages. Leave out development progress,
test network results, release scope and future plans.

Keep the on-chain wallet, custodial Lightning service, and native RGB channels
distinct. Identify who holds keys, who can approve a payment, and what evidence
changes a balance.

Use the code as the source of truth for product rules. Check the direct
implementation and retain source pointers in `notes/`. Record unresolved
questions there and leave uncertain claims out of public pages. Keep internal
schema inventories, machine paths, test transactions, operator identities,
and private endpoints out of published pages.

## Voice

Use plain international English and name the actor: the device, Core, recipient,
service, node, or operator. Define a technical term where the reader needs it.
Keep UI labels exact, including capitalization. Use a list for a sequence and a
table for a real comparison, not to give every paragraph the same shape.

The editing pass uses [Humanizer 3.1.0](https://github.com/blader/humanizer/blob/main/SKILL.md).
We also reviewed the [Chinese adaptation](https://github.com/op7418/Humanizer-zh/blob/main/SKILL.md)
while choosing the approach; the public edition is English.

Apply the following house rules:

- Open with the subject or action; remove an announcement of what the page will explain.
- Replace a broad claim with the mechanism or observable result that supports it.
- Cut a repeated conclusion, ornamental contrast, or forced three-part rhythm.
- Keep necessary qualifications, failure cases, and technical terms when simplifying.
- Do not invent a first-person experience, user quote, market ranking, benchmark, or citation.
- Avoid all ranking claims, including “first”, “only” and “leading”.
- Preserve amounts, contracts, network distinctions and custody statements through
  every rewrite. Style edits must not overstate what the product does.

The objective is useful, credible writing. Passing an AI-text detector is not an
acceptance criterion and no detector score is claimed.

## Review before publication

Read the prose as a continuous explanation. Check facts against the relevant source
notes, then run `npm run check` and `npm run build`. Inspect a long technical page,
a guide, mobile navigation, a diagram, and a search result in the exported site.
Search result excerpts must not index editor-only notes or duplicate the navigation.

When product behavior changes, update its guide and technical explanation
together. Keep one canonical explanation and link to it from
other pages instead of repeating a long warning across the site.

## Developer documentation

Use [MetaMask's developer reference](https://docs.metamask.io/metamask-connect/evm/reference/json-rpc-api/)
as a structural model. Write concise, technical, neutral instructions addressed to
“you”. Use task headings, short paragraphs, numbered procedures and code before
explanation where practical. API pages use a method name, one-line description,
Parameters, Returns, Errors and Example request/response. Use tables for fields and
errors. Keep design rationale in ADRs and Note/Warning callouts for security facts.
Avoid marketing, rhetorical questions, colloquialisms and repeated explanations.
