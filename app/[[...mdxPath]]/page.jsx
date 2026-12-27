import { generateStaticParamsFor, importPage } from 'nextra/pages'
import { useMDXComponents as getMDXComponents } from '../../mdx-components.js'
import { shareMetadata, site } from '../share.js'

export const generateStaticParams = generateStaticParamsFor('mdxPath')

export async function generateMetadata(props) {
  const params = await props.params
  const { metadata } = await importPage(params.mdxPath)
  const path = params.mdxPath?.length ? `/${params.mdxPath.join('/')}/` : '/'
  // The home page is titled by the site name alone.
  const title = path === '/' ? undefined : metadata.title
  return {
    ...metadata,
    ...(title ? {} : { title: { absolute: site } }),
    ...shareMetadata({ title, description: metadata.description, path })
  }
}

const Wrapper = getMDXComponents().wrapper

export default async function Page(props) {
  const params = await props.params
  const { default: Content, toc, metadata } = await importPage(params.mdxPath)
  return <Wrapper toc={toc} metadata={metadata}><Content {...props} params={params} /></Wrapper>
}
