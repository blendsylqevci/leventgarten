'use client'
import { useState } from 'react'
import Image from 'next/image'
import { ChevronsLeftRight } from 'lucide-react'
export function Comparison({ before, after, title, beforeAlt, afterAlt }: { before: string; after: string; title: string; beforeAlt?: string; afterAlt?: string }) {
  const [value, setValue] = useState(50)
  return <div className="comparison"><Image src={after} alt={afterAlt || `${title}: nachher`} fill sizes="(max-width: 950px) 100vw, 60vw"/><div className="comparison-before" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}><Image src={before} alt={beforeAlt || `${title}: vorher`} fill sizes="(max-width: 950px) 100vw, 60vw"/></div><span className="comparison-label before">Vorher</span><span className="comparison-label after">Nachher</span><div className="comparison-divider" style={{ left: `${value}%` }}><ChevronsLeftRight aria-hidden="true"/></div><input type="range" min="0" max="100" value={value} onChange={e => setValue(Number(e.target.value))} aria-label={`Vorher-Nachher-Vergleich: ${title}`} aria-valuetext={`${value} Prozent Vorher-Bild`}/></div>
}
