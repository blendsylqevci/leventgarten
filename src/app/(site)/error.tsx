'use client'
export default function ErrorPage({ reset }: { reset: () => void }) { return <section className="section" style={{ paddingTop: 160 }}><div className="wrap empty-state"><h1>Diese Seite ist gerade nicht erreichbar.</h1><p style={{ margin: '25px 0' }}>Bitte versuchen Sie es in einem Moment erneut.</p><button className="button" onClick={reset}>Erneut versuchen</button></div></section> }
