import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'
type Props = { params: Promise<{ segments: string[] }>; searchParams: Promise<Record<string, string | string[]>> }
export const generateMetadata = async ({ params, searchParams }: Props) => ({
  ...await generatePageMetadata({ config, params, searchParams }),
  robots: { index: false, follow: false },
})
export default function Page({ params, searchParams }: Props) { return RootPage({ config, params, searchParams, importMap }) }
