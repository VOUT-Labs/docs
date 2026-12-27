// Link previews (Open Graph, X). Next.js replaces a parent's openGraph and
// twitter objects instead of merging them, so every page carries the image.
export const site = 'VOUT Docs'
const image = { url: '/docs-share.jpg', width: 1200, height: 600, alt: 'VOUT Docs' }

export function shareMetadata({ title, description, path }) {
  const fullTitle = title && title !== site ? `${title} | ${site}` : site
  return {
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: site, title: fullTitle, description, url: path, images: [image] },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [image.url] }
  }
}
