import Link from 'next/link'
import Image from 'next/image'
import { BrandMark } from './BrandMark'
export function Brand({ logo }: { logo?: string } = {}) {
  if (logo) return <Link className="brand brand-custom" href="/" aria-label="Levent Garten — Startseite"><Image src={logo} alt="Levent Garten" width={180} height={60} style={{ objectFit: 'contain', maxHeight: 55 }}/></Link>
  return <Link className="brand" href="/" aria-label="Levent Garten — Startseite"><BrandMark/><span>LEVENT{' '}<span className="brand-sub">GARTEN</span></span></Link>
}
