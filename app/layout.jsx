import { Footer, Layout, Navbar } from 'nextra-theme-docs'
import { Head } from 'nextra/components'
import { getPageMap } from 'nextra/page-map'
import 'nextra-theme-docs/style.css'
import './brand.css'
import { shareMetadata, site } from './share.js'

const description = 'Use VOUT, understand RGB assets on Bitcoin, and learn how the wallet and VOUT Lightning work.'

export const metadata = {
  metadataBase: new URL('https://docs.vout.app'),
  title: { default: site, template: `%s | ${site}` },
  description,
  ...shareMetadata({ description, path: '/' }),
  applicationName: 'VOUT Docs',
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' }
}

export const viewport = { themeColor: '#0d0d0c' }

const navbar = (
  <Navbar logo={<span className="vout-wordmark"><img src="/vout-mark.png" alt="" width={28} height={28} />VOUT <span>Docs</span></span>}>
    <a className="vout-site-link" href="https://vout.app/">vout.app <span aria-hidden="true">↗</span></a>
    <a className="vout-download" href="https://vout.app/#download">Get the app</a>
  </Navbar>
)

const footer = <Footer><span>© 2026 VOUT</span><a href="https://vout.app/support/">Support</a><a href="https://vout.app/privacy/">Privacy</a><a href="https://vout.app/terms/">Terms</a></Footer>

export default async function RootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <Head color={{ hue: 18, saturation: 90, lightness: { light: 40, dark: 65 } }} backgroundColor={{ light: '#faf9f6', dark: '#0d0d0c' }} />
      <body>
        <Layout navbar={navbar} footer={footer} pageMap={await getPageMap()} editLink={null} feedback={{ content: null }}>
          {children}
        </Layout>
      </body>
    </html>
  )
}
