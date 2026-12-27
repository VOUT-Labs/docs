// Two documentation sets, each with its own sidebar, reached from header tabs.
// The home page only routes people to one of them.
export default {
  index: {
    type: 'page',
    display: 'hidden',
    theme: { layout: 'full', sidebar: false, toc: false, breadcrumb: false, pagination: false, timestamp: false }
  },
  guide: { type: 'page', title: 'User guide' },
  developers: { type: 'page', title: 'Developers' }
}
