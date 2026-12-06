export type ServiceSeed = {
  slug: string; title: string; shortTitle: string; eyebrow: string; description: string;
  headline: string; body: string; image: string; imageAlt: string; subservices: string[];
  benefits: string[]; faq: { question: string; answer: string }[];
}
export const serviceSeeds: ServiceSeed[] = [
  {
    slug: 'gartenpflege', title: 'Gartenpflege', shortTitle: 'Gartenpflege', eyebrow: 'PFLEGEN. ERHALTEN. GENIESSEN.',
    description: 'Professionelle und regelmäßige Pflege für einen gepflegten, gesunden und einladenden Garten.',
    headline: 'Ein Garten, der Ihnen Freude macht.',
    body: 'Ein Garten verändert sich mit den Jahreszeiten. Rasen, Beete und Gehölze brauchen dabei unterschiedliche Aufmerksamkeit. Eine abgestimmte Pflege berücksichtigt den Zustand Ihrer Pflanzen, die Nutzung des Gartens und Ihre persönlichen Wünsche. Im ersten Gespräch klären wir, welche Arbeiten für Ihre Außenflächen sinnvoll sind.',
    image: '/images/garden-care.webp', imageAlt: 'Konzeptbild: Sorgfältige Pflege einer grünen Gartenhecke',
    subservices: ['Rasenmähen', 'Rasenpflege', 'Heckenschnitt', 'Strauch- und Gehölzschnitt', 'Unkrautentfernung', 'Beetpflege', 'Laubentfernung', 'Düngung', 'Vertikutieren', 'Bewässerungsservice', 'Grünschnittentsorgung', 'Saisonale Gartenpflege', 'Regelmäßige Gartenpflege', 'Ganzjährige Gartenpflege'],
    benefits: ['Pflege passend zum Pflanzenbestand', 'Ein klar abgestimmter Arbeitsumfang', 'Zeit für das, was Ihnen wichtig ist'],
    faq: [{ question: 'Welche Pflege braucht mein Garten?', answer: 'Das hängt unter anderem von Rasenflächen, Bepflanzung, Standort und Jahreszeit ab. Beschreiben Sie Ihren Garten in Ihrer Anfrage; aktuelle Fotos helfen bei der ersten Einschätzung.' }, { question: 'Kann ich eine regelmäßige Pflege anfragen?', answer: 'Ja. Geben Sie Ihren gewünschten Rhythmus an. Ob und in welchem Umfang eine regelmäßige Betreuung möglich ist, wird im individuellen Angebot vereinbart.' }],
  },
  {
    slug: 'gartengestaltung', title: 'Gartengestaltung', shortTitle: 'Gartengestaltung', eyebrow: 'RAUM FÜR IHRE IDEEN.',
    description: 'Individuelle Gartengestaltung für harmonische, funktionale und attraktive Außenbereiche.',
    headline: 'Aus einer Fläche wird Ihr Lieblingsplatz.',
    body: 'Ein stimmiger Garten verbindet Wege, Aufenthaltsflächen und Bepflanzung zu einem Ganzen. Am Anfang stehen Ihre Vorstellungen: Wo möchten Sie zur Ruhe kommen? Wie viel Pflege passt in Ihren Alltag? Welche vorhandenen Pflanzen sollen bleiben? Aus diesen Fragen entsteht ein nachvollziehbares Konzept für Ihren Außenbereich.',
    image: '/images/garden-day.webp', imageAlt: 'Konzeptbild: Moderner Garten mit Natursteinweg und abgestimmter Bepflanzung',
    subservices: ['Gartenplanung', 'Gartengestaltung', 'Gartenneugestaltung', 'Rollrasen verlegen', 'Rasensaat', 'Pflanzarbeiten', 'Beetgestaltung', 'Sichtschutz', 'Bewässerungssysteme', 'Bepflanzung von Außenanlagen'],
    benefits: ['Gestaltung nach Ihren Bedürfnissen', 'Pflanzen und Materialien im Zusammenspiel', 'Durchdachte Übergänge zwischen Haus und Garten'],
    faq: [{ question: 'Kann ein bestehender Garten umgestaltet werden?', answer: 'Auch einzelne Bereiche lassen sich neu denken. Teilen Sie mit, welche Elemente Sie erhalten möchten und wo Sie sich Veränderungen wünschen.' }, { question: 'Was ist für eine erste Anfrage hilfreich?', answer: 'Fotos, ungefähre Maße und eine kurze Beschreibung Ihrer Wünsche bilden eine gute Grundlage. Eine detaillierte Abstimmung folgt vor der Angebotserstellung.' }],
  },
  {
    slug: 'aussenreinigung', title: 'Außenreinigung', shortTitle: 'Außenreinigung', eyebrow: 'NEUE FRISCHE FÜR DRAUSSEN.',
    description: 'Gründliche Reinigung von Außenflächen für ein sauberes und gepflegtes Erscheinungsbild.',
    headline: 'Damit Ihre Außenflächen wieder wirken.',
    body: 'Terrassen, Wege und Einfahrten sind täglich der Witterung ausgesetzt. Eine geeignete Reinigung richtet sich nach Material, Fugen, Oberflächenzustand und Verschmutzung. Vor der Auswahl eines Verfahrens werden diese Faktoren betrachtet. So lässt sich der gewünschte Reinigungsumfang klar und materialbezogen besprechen.',
    image: '/images/cleaning.webp', imageAlt: 'Konzeptbild: Reinigung einer Natursteinterrasse',
    subservices: ['Terrassenreinigung', 'Pflastersteinreinigung', 'Steinreinigung', 'Fassadenreinigung', 'Hofreinigung', 'Einfahrtsreinigung', 'Gehwegreinigung', 'Moos- und Algenentfernung', 'Hochdruckreinigung', 'Parkplatzreinigung'],
    benefits: ['Abstimmung auf die vorhandene Oberfläche', 'Ein gepflegter erster Eindruck', 'Transparente Vereinbarung des Reinigungsumfangs'],
    faq: [{ question: 'Eignet sich Hochdruck für jede Fläche?', answer: 'Nein. Material, Fugen und Zustand entscheiden über das geeignete Verfahren. Bitte nennen Sie die Art der Oberfläche und fügen Sie nach Möglichkeit Fotos bei.' }, { question: 'Welche Angaben benötigen Sie zur Terrasse?', answer: 'Hilfreich sind die ungefähre Fläche, das Material, die Art der Verschmutzung sowie Informationen zu Zugang und Wasseranschluss.' }],
  },
  {
    slug: 'baum-und-heckenpflege', title: 'Baum- und Heckenpflege', shortTitle: 'Baum & Hecke', eyebrow: 'MIT BLICK AUF DAS WACHSTUM.',
    description: 'Abgestimmte Pflege von Hecken und Gehölzen im Einklang mit ihrer natürlichen Entwicklung.',
    headline: 'Natürlich gewachsen. Sorgfältig gepflegt.',
    body: 'Hecken und Gehölze geben dem Garten Struktur, Sichtschutz und Lebensraum. Ihr Pflegebedarf unterscheidet sich je nach Art, Alter und Standort. Zeitpunkt und Umfang eines Schnitts müssen deshalb individuell betrachtet werden. Teilen Sie uns den vorhandenen Bestand und Ihr Anliegen mit, damit die Machbarkeit geprüft werden kann.',
    image: '/images/garden-care.webp', imageAlt: 'Konzeptbild: Präziser Pflegeschnitt an einer Gartenhecke',
    subservices: ['Baumpflege', 'Baumschnitt', 'Obstbaumschnitt', 'Baumfällung', 'Kronenpflege', 'Wurzelstockentfernung', 'Heckenschnitt', 'Sturmschadenbeseitigung'],
    benefits: ['Berücksichtigung des Pflanzenbestands', 'Abstimmung geeigneter Pflegezeitpunkte', 'Klare Prüfung des Arbeitsumfangs'],
    faq: [{ question: 'Welche Informationen helfen bei einer Anfrage?', answer: 'Nennen Sie möglichst Art und Höhe der Gehölze, ihre Zugänglichkeit und den gewünschten Pflegeumfang. Fotos des gesamten Bestands erleichtern die Einschätzung.' }, { question: 'Sind alle Baumarbeiten möglich?', answer: 'Spezialisierte Baumarbeiten werden erst nach Prüfung von Qualifikation, Ausrüstung, örtlichen Vorgaben und Machbarkeit angeboten. Eine Anfrage ist noch keine Leistungszusage.' }],
  },
  {
    slug: 'garten-und-landschaftsbau', title: 'Garten- und Landschaftsbau', shortTitle: 'Garten & Landschaftsbau', eyebrow: 'KLARE LINIEN. NATÜRLICHE MATERIALIEN.',
    description: 'Durchdachte Gestaltung hochwertiger und funktionaler Außenanlagen.',
    headline: 'Draußen beginnt ein neuer Lebensraum.',
    body: 'Wege verbinden, Terrassen schaffen Aufenthaltsqualität und Einfassungen gliedern den Garten. Bei baulichen Veränderungen zählen neben der Gestaltung auch Untergrund, Entwässerung und die spätere Nutzung. Ein klar definierter Projektumfang schafft die Grundlage für eine verlässliche Planung.',
    image: '/images/garden-day.webp', imageAlt: 'Konzeptbild: Gartenarchitektur mit Naturstein und großzügigen Pflanzflächen',
    subservices: ['Pflasterarbeiten', 'Terrassenbau', 'Wegebau', 'Zaunbau', 'Natursteinarbeiten', 'Erdarbeiten', 'Baggerarbeiten', 'Gabionenbau', 'Gartenbeleuchtung'],
    benefits: ['Funktion und Gestaltung zusammen gedacht', 'Materialien passend zum Umfeld', 'Planung mit Blick auf die spätere Nutzung'],
    faq: [{ question: 'Kann ich ein einzelnes Bauvorhaben anfragen?', answer: 'Beschreiben Sie das gewünschte Vorhaben, etwa einen Weg oder eine Terrasse. Umfang, Ausführung und mögliche Voraussetzungen werden individuell geprüft.' }, { question: 'Brauche ich bereits eine fertige Planung?', answer: 'Eine erste Idee, ungefähre Maße und Fotos reichen für eine Anfrage aus. Vorhandene Pläne können Sie im weiteren Gespräch ergänzen.' }],
  },
  {
    slug: 'gebaeudereinigung', title: 'Gebäudereinigung', shortTitle: 'Gebäudereinigung', eyebrow: 'EIN GEPFLEGTER EINDRUCK. JEDEN TAG.',
    description: 'Individuell abgestimmte Reinigung für private, gewerbliche und gemeinschaftlich genutzte Immobilien.',
    headline: 'Saubere Räume. Ein gutes Gefühl.',
    body: 'Die Nutzung einer Immobilie bestimmt ihren Reinigungsbedarf. In einem Büro sind andere Abläufe wichtig als in einem Treppenhaus oder nach einer Baumaßnahme. Im Mittelpunkt stehen deshalb die vorhandenen Oberflächen, der gewünschte Turnus und passende Zugangszeiten.',
    image: '/images/property.webp', imageAlt: 'Konzeptbild: Gepflegter Eingangsbereich eines modernen Wohngebäudes',
    subservices: ['Büroreinigung', 'Treppenhausreinigung', 'Fensterreinigung', 'Glasreinigung', 'Unterhaltsreinigung', 'Grundreinigung', 'Bauendreinigung', 'Gewerbereinigung'],
    benefits: ['Ein objektspezifischer Reinigungsumfang', 'Abgestimmte Abläufe und Zugangszeiten', 'Pflege passend zu den Oberflächen'],
    faq: [{ question: 'Welche Flächen soll ich angeben?', answer: 'Nennen Sie die Nutzungsart, die ungefähre Quadratmeterzahl und besondere Bereiche wie Treppenhäuser oder Glasflächen.' }, { question: 'Kann eine Reinigung außerhalb der Nutzungszeiten erfolgen?', answer: 'Geben Sie Ihre bevorzugten Zeitfenster an. Die verfügbaren Termine werden vor einer Beauftragung gemeinsam abgestimmt.' }],
  },
  {
    slug: 'winterdienst', title: 'Winterdienst', shortTitle: 'Winterdienst', eyebrow: 'GUT VORBEREITET AUF DIE KALTE ZEIT.',
    description: 'Abgestimmte Betreuung von Außenflächen während der Wintermonate.',
    headline: 'Wenn der Winter kommt, zählt Vorbereitung.',
    body: 'Winterliche Außenflächen erfordern klare Vereinbarungen. Welche Wege gehören zum Objekt? Wann werden sie genutzt? Wo kann geräumter Schnee abgelegt werden? Eine Anfrage sollte diese Fragen berücksichtigen. Einsatzbedingungen und Zuständigkeiten werden vor einer Beauftragung ausdrücklich vereinbart.',
    image: '/images/winter.webp', imageAlt: 'Konzeptbild: Verschneiter Gartenweg an einem Wohnhaus',
    subservices: ['Schneeräumung', 'Streudienst', 'Gehwegräumung', 'Parkplatzräumung', 'Eisbekämpfung', 'Winterdienst für Privatkunden', 'Winterdienst für Gewerbekunden', 'Winterdienst für Hausverwaltungen'],
    benefits: ['Frühzeitige Abstimmung der Flächen', 'Klar beschriebene Zuständigkeiten', 'Berücksichtigung der Objektnutzung'],
    faq: [{ question: 'Ist ein Winterdienst kurzfristig verfügbar?', answer: 'Die Verfügbarkeit muss für Ihren Standort und Zeitraum geprüft werden. Eine Anfrage begründet noch keine Räum- oder Streuverpflichtung.' }, { question: 'Welche Angaben sind für ein Angebot wichtig?', answer: 'Bitte nennen Sie die Adresse, die zu betreuenden Flächen, deren Nutzung und den gewünschten Zeitraum.' }],
  },
  {
    slug: 'objektpflege', title: 'Objektpflege & Hausmeisterservice', shortTitle: 'Objektpflege', eyebrow: 'DAS GANZE OBJEKT IM BLICK.',
    description: 'Individuelle Betreuung von Grundstücken, Wohnanlagen und gewerblichen Immobilien.',
    headline: 'Ein gepflegtes Objekt beginnt im Detail.',
    body: 'Außenanlagen prägen den ersten Eindruck einer Immobilie. Eine abgestimmte Objektpflege verbindet wiederkehrende Aufgaben mit saisonalen Anforderungen. Gemeinsam lassen sich die Flächen, der gewünschte Zustand und die jeweiligen Zuständigkeiten in einem übersichtlichen Leistungsumfang festhalten.',
    image: '/images/property.webp', imageAlt: 'Konzeptbild: Grünanlage vor einem gepflegten modernen Wohngebäude',
    subservices: ['Grundstückspflege', 'Grünanlagenpflege', 'Objektbetreuung', 'Gewerbeflächenpflege', 'Wohnanlagenpflege', 'Kehrdienst', 'Jahrespflege', 'Regelmäßige Objektpflege', 'Saisonale Außenanlagenpflege'],
    benefits: ['Ein Blick auf das gesamte Grundstück', 'Abstimmung mit Eigentümern und Verwaltung', 'Übersichtliche wiederkehrende Aufgaben'],
    faq: [{ question: 'Ist die Betreuung mehrerer Objekte möglich?', answer: 'Nennen Sie die Standorte und den jeweiligen Betreuungsbedarf. Umfang und Kapazität werden für Ihre Anfrage individuell geprüft.' }, { question: 'Wie wird der Pflegeumfang festgelegt?', answer: 'Flächen, Aufgaben, gewünschter Turnus und Ansprechpartner werden vor Beginn der Zusammenarbeit miteinander abgestimmt.' }],
  },
]

export const segments = [
  { slug: 'privatkunden', title: 'Privatkunden', heading: 'Ihr Zuhause. Ihr Garten. Ihre Zeit.', description: 'Gartenpflege und individuelle Lösungen für Ihr Zuhause.', body: 'Ihr Garten soll zu Ihrem Alltag passen. Ob Sie Unterstützung bei einzelnen Aufgaben wünschen oder eine regelmäßige Betreuung anfragen möchten: Erzählen Sie uns, was Ihnen wichtig ist.', image: '/images/garden-day.webp' },
  { slug: 'gewerbekunden', title: 'Gewerbekunden', heading: 'Ein guter erster Eindruck beginnt draußen.', description: 'Gepflegte Außenanlagen für Ihr Unternehmen.', body: 'Der Außenbereich gehört zum Erscheinungsbild Ihres Unternehmens. Beschreiben Sie Ihre Flächen, Nutzungszeiten und Anforderungen. Daraus lässt sich ein passend abgestimmter Pflegebedarf ableiten.', image: '/images/property.webp' },
  { slug: 'hausverwaltungen', title: 'Hausverwaltungen', heading: 'Ihre Immobilien. Klar betreut.', description: 'Individuell abgestimmte Betreuung Ihrer Immobilien.', body: 'Mehrere Objekte, unterschiedliche Anforderungen und viele Ansprechpartner brauchen klare Absprachen. Für Ihre Anfrage erfassen wir Standorte, Flächen und gewünschte Aufgaben in einer gemeinsamen Übersicht.', image: '/images/property.webp' },
  { slug: 'wohnanlagen', title: 'Wohnanlagen', heading: 'Gepflegte Räume für ein gutes Miteinander.', description: 'Gemeinschaftsflächen und Grünanlagen mit Aufenthaltsqualität.', body: 'Gemeinsam genutzte Außenbereiche erfüllen viele Aufgaben. Die Pflege muss sich an Bewohnern, Bepflanzung und Jahreszeiten orientieren. Teilen Sie uns mit, welche Bereiche Sie betreuen lassen möchten.', image: '/images/garden-day.webp' },
]

export const generalFAQ = [
  { question: 'Welche Gartenarbeiten bieten Sie an?', answer: 'In der Leistungsübersicht finden Sie die freigegebenen Tätigkeitsbereiche. Beschreiben Sie Ihren konkreten Bedarf; der tatsächliche Arbeitsumfang wird in Ihrem persönlichen Angebot vereinbart.' },
  { question: 'Bieten Sie regelmäßige Gartenpflege an?', answer: 'Sie können eine regelmäßige Betreuung mit Ihrem gewünschten Rhythmus anfragen. Verfügbarkeit, Umfang und Termine werden vor einer Beauftragung abgestimmt.' },
  { question: 'Was kostet eine professionelle Gartenpflege?', answer: 'Der Aufwand hängt von Fläche, Zustand, Zugänglichkeit und den gewünschten Arbeiten ab. Deshalb erhalten Sie ein individuelles Angebot anstelle eines pauschalen Preises.' },
  { question: 'Wie kann ich ein Angebot anfragen?', answer: 'Nutzen Sie das Anfrageformular oder rufen Sie uns an. Angaben zum Objekt und aktuelle Fotos helfen dabei, Ihre Wünsche einzuordnen.' },
  { question: 'Arbeiten Sie auch für Unternehmen und Hausverwaltungen?', answer: 'Das Anfrageformular ist auch für Unternehmen und Hausverwaltungen vorgesehen. Die Betreuung Ihres konkreten Objekts wird nach Prüfung von Standort und Leistungsbedarf vereinbart.' },
  { question: 'Muss ich bei den Arbeiten vor Ort sein?', answer: 'Zugang, Ansprechpartner und eine gegebenenfalls notwendige Anwesenheit stimmen wir vor einem Auftrag mit Ihnen ab.' },
  { question: 'Wie werden Grünabfälle entsorgt?', answer: 'Bitte teilen Sie mit, ob Schnittgut auf dem Grundstück verbleiben kann oder eine Abfuhr gewünscht ist. Die Entsorgung wird als Teil des Angebots ausdrücklich abgestimmt.' },
  { question: 'In welchen Regionen sind Sie tätig?', answer: 'Unser Standort ist Ahrensburg. Ob Ihr Objekt im möglichen Einsatzgebiet liegt, klären wir anhand Ihrer Adresse oder Postleitzahl. Ein verbindlicher Einsatzradius wird nicht pauschal zugesagt.' },
]
export const specializedTreeWork = ['Baumpflege', 'Baumschnitt', 'Obstbaumschnitt', 'Baumfällung', 'Kronenpflege', 'Wurzelstockentfernung', 'Sturmschadenbeseitigung']
