'use client'

import { useState } from 'react'
import { ArrowUpRight, MapPin, ShieldCheck } from 'lucide-react'
import { usePrivacyConsent } from './PrivacyConsent'
import styles from './location-map.module.css'

// Exact coordinates and CID returned by the owner's Google Maps short link,
// verified against the resulting embedded business record on 2026-12-06.
// https://maps.app.goo.gl/eeWc8kqG8rXDyxca9
export const LEVENT_LOCATION = {
  latitude: 53.6714456,
  longitude: 10.2325708,
  cid: '16977452464117378195',
  address: 'Stormarnstraße 45, 22926 Ahrensburg',
  mapsURL: 'https://maps.app.goo.gl/eeWc8kqG8rXDyxca9',
} as const
const embedURL = 'https://www.google.com/maps/embed?origin=mfe&pb=!1m4!3m2!1m1!4s16977452464117378195!6i18!3m1!1sde!5m1!1sde'
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

/** Keep Google's entire 3D runtime inside a removable browsing context. */
function threeDimensionalDocument(key: string) {
  const scriptURL = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=beta&loading=async&libraries=maps3d&callback=initMap&language=de&region=DE`
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin"><title>Levent Garten – 3D-Karte</title><style>html,body,#map{height:100%;width:100%;margin:0}body{background:#e9eee2;font:14px/1.6 system-ui;color:#203024}#status{position:absolute;left:18px;right:18px;top:18px;padding:12px 16px;background:#fff;z-index:1;max-width:360px;box-shadow:0 3px 20px #0002}gmp-map-3d{height:100%;width:100%}</style></head><body><div id="status" role="status">3D-Karte wird geladen …</div><div id="map"></div><script>
  const status = document.getElementById('status');
  let timeout = setTimeout(() => { status.hidden = false; status.textContent = 'Die 3D-Ansicht lädt noch. Alternativ können Sie oberhalb zur Kartenansicht wechseln.'; }, 15000);
  window.gm_authFailure = () => { clearTimeout(timeout); status.hidden = false; status.textContent = 'Die 3D-Ansicht ist derzeit nicht verfügbar. Bitte wechseln Sie oberhalb zur Kartenansicht.'; };
  window.initMap = async () => {
    try {
      const { Map3DElement, Marker3DElement } = await google.maps.importLibrary('maps3d');
      const position = { lat: ${LEVENT_LOCATION.latitude}, lng: ${LEVENT_LOCATION.longitude}, altitude: 0 };
      const map = new Map3DElement({ center: position, range: 650, tilt: 60, heading: 25, mode: 'HYBRID' });
      map.append(new Marker3DElement({ position, label: 'Levent Garten · Stormarnstraße 45', collisionBehavior: 'REQUIRED' }));
      document.getElementById('map').append(map);
      clearTimeout(timeout); status.hidden = true;
    } catch { window.gm_authFailure(); }
  };
  </script><script async src="${scriptURL}" onerror="window.gm_authFailure()"></script></body></html>`
}

export function LocationMap({ compact = false }: { compact?: boolean }) {
  const { mapsAllowed, ready, allowMaps, openPreferences } = usePrivacyConsent()
  const [mode, setMode] = useState<'map' | '3d'>(apiKey ? '3d' : 'map')
  return <section className={`${styles.section} ${compact ? styles.compact : ''}`} aria-labelledby="location-map-title">
    <div className={styles.heading}><div><span className={styles.eyebrow}>HIER SIND WIR ZU HAUSE</span><h2 id="location-map-title">Unser Standort<br/>in Ahrensburg.</h2></div><div className={styles.address}><MapPin size={21} aria-hidden="true"/><address>Stormarnstraße 45<br/>22926 Ahrensburg, Deutschland</address></div></div>
    <div className={styles.mapShell}>
      {ready && mapsAllowed ? <>
        {apiKey && <div className={styles.modeControls} role="group" aria-label="Kartenansicht wählen"><button type="button" aria-pressed={mode === 'map'} onClick={() => setMode('map')}>Karte</button><button type="button" aria-pressed={mode === '3d'} onClick={() => setMode('3d')}>3D-Ansicht</button></div>}
        {apiKey && mode === '3d'
          ? <iframe key="3d" title="3D-Karte: Levent Garten, Stormarnstraße 45 in Ahrensburg" srcDoc={threeDimensionalDocument(apiKey)} className={styles.map} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
          : <iframe key="map" title="Google Maps: Levent Garten, Stormarnstraße 45 in Ahrensburg" src={embedURL} className={styles.map} allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"/>}
      </> : <div className={styles.placeholder}>
        <span className={styles.locationIcon}><MapPin size={32} strokeWidth={1.4} aria-hidden="true"/></span>
        <h3>Unseren Standort auf der Karte ansehen.</h3>
        <p>Google Maps wird erst mit Ihrer Zustimmung geladen. Dabei erhält Google unter anderem Ihre IP-Adresse und Browserinformationen. Ihre Auswahl können Sie jederzeit widerrufen.</p>
        <button type="button" className={styles.loadButton} onClick={allowMaps}>Google Maps laden<ArrowUpRight size={17} aria-hidden="true"/></button>
        <span className={styles.privacyNote}><ShieldCheck size={14} aria-hidden="true"/>Ohne Zustimmung keine Verbindung zu Google Maps.</span>
      </div>}
    </div>
    <div className={styles.mapFooter}><a href={LEVENT_LOCATION.mapsURL} target="_blank" rel="noopener noreferrer">Google Maps extern öffnen<ArrowUpRight size={16} aria-hidden="true"/></a><button type="button" onClick={openPreferences}>Karteneinwilligung verwalten</button></div>
    {apiKey && mapsAllowed && mode === '3d' && <p className={styles.coverageNote}>Die 3D-Darstellung hängt von der Google-Abdeckung und Ihrem Gerät ab. Die Kartenansicht ist jederzeit über die Auswahl verfügbar.</p>}
  </section>
}
