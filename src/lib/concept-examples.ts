export type ConceptExample = {
  id: string
  title: string
  category: string
  beforeText: string
  afterText: string
  description: string
  services: string[]
}

/** Generated inspirations only. Never seed these into verified projects or comparisons. */
export const conceptExamples: ConceptExample[] = [
  {
    id: 'garden', title: 'Wieder Raum zum Durchatmen.', category: 'GARTEN- & HECKENPFLEGE',
    beforeText: 'Langer Rasen, unruhige Heckenkonturen und zugewachsene Beetkanten.',
    afterText: 'Ein gemähter Rasen, gepflegte Konturen und klar erkennbare Übergänge.',
    description: 'Diese Bildidee zeigt, wie abgestimmte Rasen-, Beet- und Heckenpflege die vorhandene Gartenstruktur wieder sichtbar machen kann.',
    services: ['gartenpflege', 'baum-und-heckenpflege', 'objektpflege'],
  },
  {
    id: 'terrace', title: 'Der Stein kommt wieder zur Geltung.', category: 'AUSSENREINIGUNG',
    beforeText: 'Witterungsbedingte Ablagerungen und Bewuchs in den Fugen.',
    afterText: 'Eine gereinigte Fläche mit sichtbar erhaltener Materialstruktur.',
    description: 'Eine beispielhafte Gegenüberstellung einer verschmutzten und einer gereinigten Terrasse. Das passende Verfahren richtet sich immer nach Belag, Fugen und Zustand.',
    services: ['aussenreinigung', 'objektpflege'],
  },
  {
    id: 'design', title: 'Ein kleiner Garten. Neue Möglichkeiten.', category: 'GESTALTUNG & LANDSCHAFTSBAU',
    beforeText: 'Uneinheitliche Flächen, ein abgenutzter Weg und wenig Struktur.',
    afterText: 'Eine zusammenhängende Terrasse, klare Wege und abgestimmte Pflanzbereiche.',
    description: 'Eine Gestaltungsidee für einen kompakten Garten. Der vorhandene Baum und die Grundstücksgrenzen bleiben erhalten; Flächen und Bepflanzung werden neu geordnet.',
    services: ['gartengestaltung', 'garten-und-landschaftsbau'],
  },
  {
    id: 'entrance', title: 'Ein Eingang, der willkommen heißt.', category: 'GEBÄUDEREINIGUNG & OBJEKTPFLEGE',
    beforeText: 'Verschmutzte Glasflächen, Ablagerungen auf Stufen und Laub am Eingang.',
    afterText: 'Gereinigtes Glas, gepflegte Stufen und ein aufgeräumter Zugang.',
    description: 'Diese Illustration verbindet Glas- und Eingangsreinigung mit dem Blick auf angrenzende Außenflächen. Bestehende Bauteile und Materialien bleiben unverändert.',
    services: ['gebaeudereinigung', 'objektpflege'],
  },
  {
    id: 'winter', title: 'Der Weg wird wieder sichtbar.', category: 'WINTERDIENST',
    beforeText: 'Ein verschneiter Zugang mit einer schmalen Spur im Schnee.',
    afterText: 'Ein geräumter Weg mit seitlich abgelegtem Schnee.',
    description: 'Eine Bildidee zur Schneeräumung an einem Wohnhaus. Tatsächliche Einsätze richten sich nach Wetterlage, örtlichen Bedingungen und dem vereinbarten Leistungsumfang.',
    services: ['winterdienst'],
  },
]
