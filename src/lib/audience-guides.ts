type EditorialItem = { title: string; text: string }
export type AudienceGuide = {
  importance: EditorialItem
  focus: EditorialItem[]
  approach: EditorialItem[]
  checklist: string[]
  faq: { question: string; answer: string }[]
}

export const audienceGuides: Record<string, AudienceGuide> = {
  privatkunden: {
    importance: {
      title: 'Ein Garten, der in Ihr Leben passt.',
      text: 'Ein privater Garten ist Rückzugsort, Treffpunkt und ein Stück Alltag zugleich. Die Pflege sollte zu Ihrer Zeit, Ihren Pflanzen und Ihrer Vorstellung vom Garten passen. Regelmäßige Aufmerksamkeit hilft, Veränderungen früh wahrzunehmen und Arbeiten auf mehrere passende Termine zu verteilen. Das kann übersichtlicher sein als ein großer Einsatz, wenn viele Aufgaben gleichzeitig anstehen. Entscheidend ist nicht, dass jeder Garten gleich aussieht, sondern dass er sich für Sie gut nutzen lässt.',
    },
    focus: [
      { title: 'Mehr Zeit zum Genießen.', text: 'Sie entscheiden, was Sie gern selbst machen und wo Sie Unterstützung wünschen. Vielleicht pflegen Sie Ihre Beete mit Freude, möchten aber Rasen- oder Schnittarbeiten abgeben. Ein klar abgegrenzter Umfang lässt Raum für Ihre eigenen Ideen und entlastet bei den Aufgaben, die nicht in Ihren Alltag passen.' },
      { title: 'Vorhandenes sinnvoll erhalten.', text: 'Eingewachsene Pflanzen, ein Lieblingsplatz oder die vertraute Gartenstruktur müssen nicht automatisch weichen. Bei Pflege und Veränderung betrachten wir zuerst den Bestand. Was Ihnen wichtig ist, wird im Gespräch festgehalten und bei der weiteren Abstimmung berücksichtigt.' },
      { title: 'Schrittweise verändern.', text: 'Nicht jedes Vorhaben braucht eine komplette Neugestaltung. Ein überarbeitetes Beet, ein gepflegter Übergang oder eine gereinigte Terrasse kann bereits viel verändern. Einzelne Schritte lassen sich nach Prioritäten besprechen und in den Gesamtzusammenhang Ihres Gartens einordnen.' },
    ],
    approach: [
      { title: 'Ihren Alltag verstehen', text: 'Wir besprechen, wie Sie den Garten nutzen, welche Arbeiten Sie selbst übernehmen und wo Sie Veränderungen wünschen. Auch Kinder, Haustiere, Rückzugsbereiche und empfindliche Pflanzen können für die Organisation relevant sein.' },
      { title: 'Umfang und Zugang klären', text: 'Flächen, Zustand und Erreichbarkeit bestimmen den Aufwand. Anhand Ihrer Angaben und gegebenenfalls einer Besichtigung klären wir die nächsten Schritte. Gewünschte Leistungen, Materialbedarf und der Umgang mit anfallendem Grünschnitt gehören in die Vereinbarung.' },
      { title: 'Pflege weiterdenken', text: 'Nach einer einmaligen Arbeit kann ein abgestimmter Rhythmus sinnvoll sein. Welche Aufgaben künftig anstehen und welche Sie selbst übernehmen möchten, lässt sich gemeinsam besprechen. Der tatsächliche Turnus richtet sich nach Bestand, Witterung, Nutzung und vereinbartem Umfang.' },
    ],
    checklist: ['Fotos der gesamten Fläche und einzelner Problemstellen', 'Ungefähre Maße sowie die gewünschten Arbeiten', 'Pflanzen und Gartenbereiche, die unbedingt erhalten bleiben sollen', 'Zugang, Treppen, Durchgangsbreiten und verfügbare Anschlüsse', 'Ihr Wunschzeitraum und Ihre Vorstellung von einmaliger oder regelmäßiger Hilfe'],
    faq: [
      { question: 'Muss ich einen großen Garten haben?', answer: 'Auch einzelne oder kleinere Bereiche können Gegenstand einer Anfrage sein. Beschreiben Sie die Fläche und das gewünschte Ergebnis. Ob der Umfang und Ihr Standort zu einem möglichen Auftrag passen, wird im persönlichen Gespräch geprüft.' },
      { question: 'Kann ich nur einen Teil der Pflege abgeben?', answer: 'Ja, Sie können gezielt Unterstützung für einzelne Aufgaben anfragen. Wichtig ist, die Zuständigkeiten klar zu trennen: Was übernehmen Sie selbst, was soll beauftragt werden und welche Arbeiten sind im jeweiligen Termin enthalten?' },
      { question: 'Muss ich während der Arbeiten zu Hause sein?', answer: 'Das hängt vom Auftrag und den Zugangsbedingungen ab. Schlüssel, Tore, Anschlüsse, Rückfragen und die spätere Abnahme sollten vorab geregelt werden. Ob eine persönliche Anwesenheit erforderlich ist, wird für Ihren konkreten Termin abgestimmt.' },
      { question: 'Wie kann ich die Kosten besser einschätzen?', answer: 'Aktuelle Fotos, ungefähre Maße und ein klarer Wunschumfang helfen bei der Vorbereitung. Geben Sie auch besondere Zugänge oder Entsorgungswünsche an. Ein individuelles Angebot beschreibt anschließend die vereinbarten Arbeiten; zusätzliche Wünsche sollten vor ihrer Ausführung besprochen werden.' },
    ],
  },
  gewerbekunden: {
    importance: {
      title: 'Außenflächen sind Teil Ihres Unternehmensauftritts.',
      text: 'Kunden, Mitarbeitende und Lieferanten erleben eine Immobilie schon vor der Eingangstür. Gepflegte Zugänge, übersichtliche Grünflächen und saubere Übergänge tragen zu einem geordneten Gesamteindruck bei. Gleichzeitig darf die Betreuung Ihren Betrieb nicht unnötig beeinträchtigen. Sinnvoll ist deshalb eine Planung, die Erscheinungsbild und tägliche Abläufe zusammen betrachtet: von Öffnungszeiten über Lieferwege bis zu unterschiedlich intensiv genutzten Bereichen.',
    },
    focus: [
      { title: 'Den Betrieb mitdenken.', text: 'Publikumsverkehr, Lieferungen und interne Wege bestimmen, wann und wie Arbeiten organisiert werden können. Geeignete Zeitfenster und erreichbare Ansprechpartner erleichtern die Abstimmung. Bereiche, die während eines Einsatzes zugänglich bleiben müssen, sollten ausdrücklich benannt werden.' },
      { title: 'Flächen nach Bedarf betreuen.', text: 'Ein repräsentativer Eingang hat andere Anforderungen als eine selten genutzte Randfläche. Pflegezonen und Prioritäten helfen, den Aufwand nachvollziehbar zu beschreiben. So wird deutlich, welche Aufgaben regelmäßig vorgesehen sind und welche nur saisonal oder nach gesonderter Abstimmung anfallen.' },
      { title: 'Aufgaben nachvollziehbar bündeln.', text: 'Wiederkehrende Grünpflege, Reinigung und saisonale Arbeiten können in einer gemeinsamen Übersicht betrachtet werden. Welche Leistungen tatsächlich übernommen werden können, wird geprüft. Ein klarer Umfang erleichtert Ihre interne Planung und verhindert unterschiedliche Erwartungen an denselben Termin.' },
    ],
    approach: [
      { title: 'Objekt und Nutzung erfassen', text: 'Wir besprechen Fläche, Nutzung, Zustand und Ihre Prioritäten. Öffnungszeiten, Zutrittsregeln und betriebliche Besonderheiten bilden die Grundlage für die weitere Organisation. Fotos oder ein Lageplan helfen, einzelne Bereiche eindeutig zuzuordnen.' },
      { title: 'Leistungen und Zeitfenster abstimmen', text: 'Der gewünschte Pflegezustand wird in konkrete Aufgaben übersetzt. Dazu gehören der geplante Rhythmus, nutzbare Zeitfenster und die Abstimmung bei Zusatzbedarf. Auch Entsorgung, Anschlüsse und Stellmöglichkeiten sollten früh geklärt werden.' },
      { title: 'Veränderungen gemeinsam einordnen', text: 'Nutzung und Jahreszeit können den Bedarf verändern. Ein neuer Zugangsbereich, Veranstaltungen oder geänderte Betriebszeiten sollten deshalb rechtzeitig mitgeteilt werden. Anpassungen werden in den vereinbarten Umfang aufgenommen, sobald sie gemeinsam geklärt sind.' },
    ],
    checklist: ['Objektadresse und eine Übersicht der Flächen', 'Nutzungsart, Öffnungs- und Lieferzeiten', 'Gewünschter Pflegezustand und Prioritäten je Bereich', 'Zutrittsregeln, Anschlüsse und betriebliche Ansprechperson', 'Wunschturnus, Zeitraum und gegebenenfalls vorhandenes Leistungsverzeichnis'],
    faq: [
      { question: 'Lassen sich Arbeiten außerhalb der Öffnungszeiten planen?', answer: 'Nennen Sie Ihre bevorzugten Zeitfenster und Zeiten mit besonders viel Betrieb. Ob die gewünschten Termine möglich sind, hängt von Art und Umfang der Arbeiten sowie der verfügbaren Kapazität ab und wird vor einer Beauftragung abgestimmt.' },
      { question: 'Kann ich mehrere Standorte gemeinsam anfragen?', answer: 'Ja. Eine getrennte Übersicht je Standort ist dafür hilfreich, da Flächen, Zugang und Pflegebedarf unterschiedlich sein können. Die Machbarkeit und der Umfang werden für jedes Objekt geprüft; ein gemeinsamer Ansprechpartner kann die Abstimmung vereinfachen.' },
      { question: 'Wie werden zusätzliche Arbeiten behandelt?', answer: 'Ein neuer Bedarf sollte zunächst beschrieben und vom vereinbarten Umfang abgegrenzt werden. Aufwand, Termin und mögliche Zusatzkosten werden vor der Beauftragung dieser Arbeiten geklärt. So bleibt nachvollziehbar, welche Aufgaben bereits enthalten sind.' },
      { question: 'Welche Unterlagen sind für ein Angebot hilfreich?', answer: 'Ein Lageplan, aktuelle Fotos, ungefähre Flächenangaben und ein vorhandenes Leistungsverzeichnis helfen bei der Einordnung. Besonders wichtig sind Angaben zu stark frequentierten Bereichen und zu betrieblichen Einschränkungen, die bei der Ausführung berücksichtigt werden müssen.' },
    ],
  },
  hausverwaltungen: {
    importance: {
      title: 'Viele Aufgaben. Ein verständlicher Überblick.',
      text: 'Hausverwaltungen koordinieren die Erwartungen von Eigentümern, Bewohnern und verschiedenen Dienstleistern. Eine nachvollziehbar beschriebene Objektpflege schafft dafür eine gemeinsame Grundlage. Flächen, Aufgaben, Pflegeintervalle und Ansprechpartner sollten je Immobilie eindeutig zugeordnet sein. Das erleichtert Rückfragen und die Abgrenzung zwischen laufender Betreuung, saisonalem Bedarf und gesondert zu beauftragenden Arbeiten.',
    },
    focus: [
      { title: 'Leistungen eindeutig zuordnen.', text: 'Welche Grünflächen, Wege und Eingänge gehören zum Auftrag? Wo enden die betreuten Bereiche? Eine gemeinsame Objektübersicht verhindert, dass verschiedene Beteiligte von unterschiedlichen Flächen ausgehen. Bestehende Leistungsverzeichnisse können als Ausgangspunkt dienen.' },
      { title: 'Kommunikationswege vereinbaren.', text: 'Ein benannter Ansprechpartner und ein abgestimmter Weg für Rückfragen erleichtern den Alltag. Ebenso wichtig ist die Frage, wer zusätzliche Arbeiten freigeben darf. So lassen sich Wünsche von Bewohnern aufnehmen, ohne den vereinbarten Auftrag stillschweigend zu verändern.' },
      { title: 'Saisonalen Bedarf einplanen.', text: 'Pflanzenwachstum, Laub und Witterung verändern die Aufgaben im Jahresverlauf. Ein abgestimmter Pflegeplan berücksichtigt diese Unterschiede. Winterdienst und andere gesonderte Leistungen benötigen einen eigenen klar beschriebenen Umfang und dürfen nicht automatisch als eingeschlossen gelten.' },
    ],
    approach: [
      { title: 'Objektunterlagen gemeinsam prüfen', text: 'Adressen, Flächenpläne und vorhandene Leistungsbeschreibungen geben einen ersten Überblick. Wir klären, welche Bereiche betreut werden sollen und welche Besonderheiten für Zugang, Nutzung oder Nachbarschaft wichtig sind.' },
      { title: 'Zuständigkeiten schriftlich festhalten', text: 'Aufgaben, Turnus und Freigabewege bilden den Kern einer nachvollziehbaren Vereinbarung. Dabei sollte auch feststehen, wie zusätzlicher Bedarf gemeldet wird und welche Informationen die Verwaltung für ihre interne Bearbeitung benötigt.' },
      { title: 'Betreuung am Objekt ausrichten', text: 'Die tatsächlichen Bedingungen vor Ort bleiben entscheidend. Ändern sich Flächen oder Nutzungsanforderungen, wird der Bedarf neu besprochen. Ein vorhandener Pflegeplan ist eine Grundlage für die Abstimmung und sollte zu den aktuellen Anforderungen passen.' },
    ],
    checklist: ['Objektliste mit Adressen und zuständigen Ansprechpartnern', 'Lagepläne oder Fotos der eindeutig markierten Pflegeflächen', 'Vorhandenes Leistungsverzeichnis und gewünschte Anpassungen', 'Zugangs-, Schlüssel- und Freigaberegelungen', 'Gewünschter Beginn, Turnus und Anforderungen an die Abstimmung'],
    faq: [
      { question: 'Können bestehende Leistungsverzeichnisse verwendet werden?', answer: 'Ja, ein vorhandenes Verzeichnis ist eine hilfreiche Grundlage. Es sollte gemeinsam mit dem aktuellen Zustand und den tatsächlichen Flächen betrachtet werden. Unklare Positionen, Zusatzleistungen und gewünschte Änderungen werden vor einem Angebot konkretisiert.' },
      { question: 'Wer kann zusätzliche Arbeiten beauftragen?', answer: 'Das sollte die Verwaltung vor Beginn benennen. Wünsche von Bewohnern oder Eigentümern sind nicht automatisch eine Erweiterung des Auftrags. Ein vereinbarter Freigabeweg sorgt dafür, dass Zusatzumfang und mögliche Kosten von der zuständigen Person bestätigt werden.' },
      { question: 'Ist Winterdienst automatisch Teil der Objektpflege?', answer: 'Nein. Ob Winterdienst möglich ist und für welche Flächen, Zeiträume und Bedingungen er vereinbart wird, muss gesondert geprüft und ausdrücklich festgehalten werden. Eine allgemeine Pflegeanfrage begründet noch keine Winterdienstvereinbarung.' },
      { question: 'Wie lassen sich mehrere Immobilien vorbereiten?', answer: 'Am hilfreichsten ist eine einheitliche Übersicht mit einem Abschnitt pro Objekt: Adresse, Flächen, Aufgaben, aktueller Zustand und Ansprechpartner. Unterschiedliche Anforderungen bleiben so sichtbar und können im jeweiligen Leistungsumfang berücksichtigt werden.' },
    ],
  },
  wohnanlagen: {
    importance: {
      title: 'Gemeinschaftsflächen, auf denen man sich gern begegnet.',
      text: 'In einer Wohnanlage treffen unterschiedliche Bedürfnisse aufeinander. Die einen wünschen sich ruhige Grünflächen, andere gut nutzbare Wege oder einen gepflegten Eingang. Die Betreuung sollte diese gemeinsame Nutzung berücksichtigen. Regelmäßige Pflege hilft, den Zustand von Pflanzen und Flächen im Blick zu behalten und saisonale Aufgaben sinnvoll zu verteilen. Grundlage ist ein gemeinsames Verständnis darüber, welche Bereiche betreut werden und welches Erscheinungsbild gewünscht ist.',
    },
    focus: [
      { title: 'Den Alltag der Bewohner beachten.', text: 'Eingänge, Wege und Müllstandplätze werden zu unterschiedlichen Zeiten genutzt. Pflegearbeiten sollten deshalb mit der Nutzung der Anlage abgestimmt werden. Besondere Zugangssituationen und häufig frequentierte Bereiche gehören schon in die Vorbereitung eines Auftrags.' },
      { title: 'Grünflächen zusammenhängend betrachten.', text: 'Rasen, Beete, Hecken und Randbereiche wirken gemeinsam. Einzelne Aufgaben sollten zu diesem Gesamtbild passen. Dabei lohnt es sich, unterschiedliche Pflegebedürfnisse und die gewünschte Nutzung der Flächen zu unterscheiden, statt überall denselben Turnus anzusetzen.' },
      { title: 'Gemeinsame Zuständigkeiten klären.', text: 'Private Gartenanteile, gemeinschaftliche Flächen und öffentlich zugängliche Wege sind nicht immer sofort erkennbar. Eine eindeutige Zuordnung schafft Orientierung. Ansprechpartner und Freigaben sollten über die zuständige Verwaltung oder beauftragende Person abgestimmt werden.' },
    ],
    approach: [
      { title: 'Gemeinschaftsflächen abgrenzen', text: 'Wir besprechen die Bereiche, die zum Auftrag gehören, und betrachten ihre Nutzung. Ein Lageplan mit klaren Markierungen ist besonders hilfreich, wenn private und gemeinschaftliche Flächen direkt aneinandergrenzen.' },
      { title: 'Aufgaben und Rücksichtnahme planen', text: 'Gewünschte Arbeiten, geeignete Zeitfenster und notwendige Zugänge werden miteinander abgestimmt. Auch der Umgang mit anfallendem Laub oder Grünschnitt sowie mögliche Einschränkungen während eines Einsatzes gehören in die Vorbereitung.' },
      { title: 'Pflege im Jahreslauf abstimmen', text: 'Der Bedarf entwickelt sich mit Pflanzen und Witterung. Ein vereinbarter Rhythmus kann wiederkehrende Aufgaben ordnen. Änderungen und zusätzlicher Bedarf werden mit der benannten Ansprechperson besprochen, damit die gemeinschaftliche Betreuung nachvollziehbar bleibt.' },
    ],
    checklist: ['Plan oder Fotos der gemeinschaftlich betreuten Bereiche', 'Abgrenzung zu privaten Gartenanteilen und anderen Zuständigkeiten', 'Gewünschte Pflegeaufgaben und bestehende Vereinbarungen', 'Zugänge, Ruhebedürfnisse und besonders stark genutzte Wege', 'Zuständige Ansprechperson und Regelung für zusätzliche Aufträge'],
    faq: [
      { question: 'Wer sollte die Anfrage für eine Wohnanlage stellen?', answer: 'Am besten die zuständige Verwaltung, der beauftragte Eigentümer oder eine andere berechtigte Ansprechperson. Wichtig ist, dass die Person den gewünschten Umfang abstimmen kann und der Weg zur Beauftragung geklärt ist.' },
      { question: 'Werden private Gartenanteile mitbetreut?', answer: 'Private und gemeinschaftliche Bereiche sollten im Auftrag getrennt beschrieben sein. Eine Betreuung privater Gartenanteile ist nicht automatisch eingeschlossen. Nennen Sie solche Wünsche gesondert, damit Zuständigkeit, Umfang und Machbarkeit geprüft werden können.' },
      { question: 'Wie wird auf Bewohner Rücksicht genommen?', answer: 'Nutzungszeiten, Zugänge und objektspezifische Besonderheiten werden in die Planung einbezogen. Teilen Sie wichtige Einschränkungen vorab mit. Welche Zeitfenster und organisatorischen Maßnahmen möglich sind, wird für den konkreten Auftrag abgestimmt.' },
      { question: 'Können Grünpflege und Außenreinigung zusammen angefragt werden?', answer: 'Ja, Sie können mehrere gewünschte Aufgaben in einer Anfrage beschreiben. Dabei sollte für jede Fläche deutlich werden, was zu erledigen ist. Welche Leistungen übernommen werden können und wie sie zusammenpassen, wird im individuellen Angebot festgelegt.' },
    ],
  },
}
