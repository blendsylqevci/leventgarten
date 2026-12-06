/** Supplemental editorial guidance. Service availability remains controlled by the CMS. */
export type ServiceGuideData = {
  importanceTitle: string
  importance: string[]
  benefits: { title: string; text: string }[]
  processTitle: string
  processIntro: string
  steps: { title: string; text: string }[]
  careTitle: string
  careIntro: string
  care: { title: string; text: string }[]
  preparation: string[]
  consideration: string
  faq: { question: string; answer: string }[]
}

export const serviceGuides: Record<string, ServiceGuideData> = {
  gartenpflege: {
    importanceTitle: 'Regelmäßige Aufmerksamkeit macht den Unterschied.',
    importance: [
      'Ein schöner Garten ist kein fertiger Zustand. Rasen wächst, Stauden breiten sich aus, Hecken verändern ihre Form und Laub sammelt sich auf den Wegen. Werden diese Aufgaben passend zur Entwicklung des Gartens erledigt, bleibt der Außenbereich übersichtlich und angenehm nutzbar. Dabei bedeutet gepflegt nicht, jede Fläche gleich zu behandeln: Ein Spielrasen, ein Staudenbeet und eine naturnahe Ecke haben unterschiedliche Bedürfnisse.',
      'Eine durchdachte Pflege setzt deshalb bei Ihrem Garten an. Was funktioniert bereits gut? Wo entstehen immer wieder Probleme? Und welche Arbeiten möchten Sie selbst übernehmen? Aus diesen Antworten lässt sich ein sinnvoller Plan entwickeln. So werden einzelne Maßnahmen zu einer zusammenhängenden Betreuung, die Pflanzenbestand, Jahreszeit und Ihren Alltag berücksichtigt.',
    ],
    benefits: [
      { title: 'Mehr Zeit im Garten', text: 'Sie können die freie Zeit zum Entspannen nutzen. Wiederkehrende Aufgaben lassen sich in einen vereinbarten Rhythmus bringen, anstatt jedes Mal neu organisiert werden zu müssen.' },
      { title: 'Pflege mit Augenmaß', text: 'Rasen, Hecken und Beete werden getrennt betrachtet. Das hilft, unnötige Arbeiten zu vermeiden und die Aufmerksamkeit auf die Bereiche zu richten, die sie tatsächlich brauchen.' },
      { title: 'Ein stimmiges Gesamtbild', text: 'Saubere Rasenkanten, gepflegte Beete und nutzbare Wege lassen den Garten zusammenhängend wirken. Auch kleinere Pflegeschritte verändern den Eindruck des gesamten Grundstücks.' },
      { title: 'Veränderungen im Blick', text: 'Bei wiederkehrenden Terminen können auffällige Entwicklungen früh angesprochen werden. Sie entscheiden anschließend, ob zusätzliche Maßnahmen gewünscht und sinnvoll sind.' },
    ],
    processTitle: 'Vom ersten Blick zum passenden Pflegeplan.',
    processIntro: 'Der konkrete Arbeitsumfang wird vor der Beauftragung festgelegt. Diese Schritte bilden dafür die Grundlage.',
    steps: [
      { title: 'Garten und Wünsche verstehen', text: 'Wir besprechen Flächen, Bepflanzung, Nutzung und den aktuellen Zustand. Fotos unterstützen die erste Einschätzung; bei Bedarf werden Einzelheiten vor Ort geklärt.' },
      { title: 'Aufgaben sinnvoll ordnen', text: 'Gemeinsam legen wir fest, welche Arbeiten sofort anstehen und welche wiederkehren. Pflege von Rasen, Beeten und Gehölzen sowie die Behandlung des Schnittguts werden getrennt beschrieben.' },
      { title: 'Abgestimmt ausführen', text: 'Die vereinbarten Arbeiten erfolgen unter Berücksichtigung von Wachstum und Witterung. Zugänge, empfindliche Bereiche und Ihre persönlichen Wünsche fließen in die Arbeitsorganisation ein.' },
      { title: 'Ergebnis und nächste Schritte besprechen', text: 'Zum Abschluss werden die bearbeiteten Bereiche und mögliche Folgetermine besprochen. Zusätzliche Arbeiten werden nicht stillschweigend vorausgesetzt, sondern bei Bedarf neu vereinbart.' },
    ],
    careTitle: 'Ein Rhythmus, der mit dem Garten mitgeht.',
    careIntro: 'Wie oft Pflege sinnvoll ist, hängt von Pflanzen, Standort, Wetter und Ihrem Anspruch an das Erscheinungsbild ab. Ein fester Kalender allein reicht deshalb selten aus.',
    care: [
      { title: 'Zum Saisonstart', text: 'Der Zustand nach dem Winter wird betrachtet. Beete, Rasen und Gehölze werden auf die anstehenden Aufgaben geprüft; nicht jede Fläche braucht dieselbe Behandlung.' },
      { title: 'Während der Wachstumszeit', text: 'Rasenpflege, Beetpflege und geeignete Schnittarbeiten werden am tatsächlichen Wachstum ausgerichtet. Bei Trockenheit oder starker Nässe kann eine Anpassung des Ablaufs sinnvoll sein.' },
      { title: 'Zum Saisonabschluss', text: 'Laub auf Nutzflächen, letzte Pflegearbeiten und der Zustand der Außenbereiche stehen im Mittelpunkt. Naturnahe Rückzugsbereiche können bewusst erhalten bleiben.' },
    ],
    preparation: ['Ungefähre Garten- und Rasenfläche nennen.', 'Fotos von Beeten, Hecken und Problemstellen ergänzen.', 'Zugang, Wasseranschluss und gewünschte Schnittgutentsorgung angeben.', 'Mitteilen, was Sie selbst pflegen und welchen Rhythmus Sie wünschen.'],
    consideration: 'Düngung, Vertikutieren und Bewässerung sind keine automatisch notwendigen Standardmaßnahmen. Ob sie sinnvoll sind, wird anhand des Zustands und der gewünschten Entwicklung besprochen.',
    faq: [
      { question: 'Ist eine einmalige Grundpflege möglich?', answer: 'Sie können auch eine einzelne Pflegeaktion anfragen, etwa nach längerer Abwesenheit oder vor der Gartensaison. Beschreiben Sie den aktuellen Zustand möglichst genau. Bei stark vernachlässigten Flächen kann es sinnvoll sein, die Arbeiten in mehrere abgestimmte Schritte aufzuteilen.' },
      { question: 'Muss ich bei jedem Pflegetermin anwesend sein?', answer: 'Das hängt von Zugang und Arbeitsumfang ab. Wenn die Aufgaben geklärt sind, lässt sich besprechen, ob eine Ausführung in Ihrer Abwesenheit möglich ist. Schlüsselübergabe, Haustiere, verschlossene Tore und die spätere Rückmeldung sollten vorher geregelt sein.' },
      { question: 'Was passiert mit Laub und Grünschnitt?', answer: 'Die gewünschte Behandlung wird im Angebot festgehalten. Je nach Grundstück und Material kommt beispielsweise ein vorhandener Kompostplatz oder eine gesondert vereinbarte Abfuhr infrage. Bitte teilen Sie mit, welche Möglichkeit Sie bevorzugen und ob dafür ausreichend Platz vorhanden ist.' },
      { question: 'Kann ich einzelne Aufgaben weiterhin selbst übernehmen?', answer: 'Ja, eine klare Aufteilung ist eine gute Grundlage. Sie können zum Beispiel selbst mähen und Unterstützung bei Beeten oder Hecken anfragen. Entscheidend ist, dass die Zuständigkeiten und Termine so abgestimmt werden, dass die Arbeiten gut zusammenpassen.' },
    ],
  },
  gartengestaltung: {
    importanceTitle: 'Ein Garten sollte zu Ihrem Leben passen.',
    importance: [
      'Eine Terrasse zum Zusammensitzen, ein geschützter Platz zum Lesen, eine freie Fläche zum Spielen oder Beete mit wechselnden Farben: Gute Gartengestaltung beginnt mit der Nutzung. Erst wenn klar ist, was Ihr Garten leisten soll, lassen sich Wege, Pflanzen und Aufenthaltsbereiche sinnvoll aufeinander abstimmen. Dabei kann eine gezielte Veränderung eines Teilbereichs ebenso wertvoll sein wie ein ganz neues Konzept.',
      'Auch der spätere Pflegeaufwand gehört von Anfang an dazu. Pflanzen wachsen und benötigen Platz, Wege müssen erreichbar bleiben und unterschiedliche Standorte verlangen unterschiedliche Lösungen. Wer diese Entwicklung mitdenkt, schafft einen Garten, der nicht nur am ersten Tag gut aussieht, sondern sich im Alltag angenehm nutzen und pflegen lässt.',
    ],
    benefits: [
      { title: 'Platz für Ihre Prioritäten', text: 'Die Gestaltung folgt Ihren Wünschen. Ruhe, Spielen, Zusammensitzen oder ein stärker bepflanzter Garten können bewusst gewichtet werden, damit die vorhandene Fläche zu Ihrem Alltag passt.' },
      { title: 'Ein schlüssiges Gesamtbild', text: 'Wege, Beete und Sitzbereiche werden als zusammenhängender Außenraum betrachtet. Wiederkehrende Materialien und passende Übergänge bringen Ruhe in die Gestaltung.' },
      { title: 'Pflege von Anfang an mitgedacht', text: 'Erreichbare Beete, geeignete Pflanzabstände und die Auswahl passender Pflanzen können die spätere Betreuung erleichtern. Pflegearm bedeutet dabei weiterhin, dass gelegentliche Aufmerksamkeit notwendig bleibt.' },
      { title: 'Vorhandenes sinnvoll einbeziehen', text: 'Ein gewachsener Garten muss nicht vollständig ersetzt werden. Bestehende Bäume, vertraute Materialien und schöne Gartenbereiche können den Ausgangspunkt einer behutsamen Weiterentwicklung bilden.' },
    ],
    processTitle: 'Aus Ihren Ideen wird ein nachvollziehbares Konzept.',
    processIntro: 'Bevor einzelne Pflanzen oder Materialien ausgewählt werden, werden Wünsche, Flächen und die grundsätzliche Machbarkeit zusammengebracht.',
    steps: [
      { title: 'Wünsche und Bestand sammeln', text: 'Wir besprechen die Nutzung, vorhandene Pflanzen, wichtige Blickbeziehungen und Bereiche, die erhalten bleiben sollen. Fotos, Skizzen und Inspirationen machen Ihre Vorstellungen greifbar.' },
      { title: 'Flächen und Möglichkeiten ordnen', text: 'Wege, Aufenthaltsbereiche, Bepflanzung und gewünschter Sichtschutz werden in ihrem Zusammenhang betrachtet. Zugänglichkeit, Standortbedingungen und das vorgesehene Budget bilden den Rahmen.' },
      { title: 'Umfang und Umsetzung abstimmen', text: 'Die gewünschten Maßnahmen, Materialien und Pflanzen werden konkretisiert. Auch eine Umsetzung in Etappen kann besprochen werden, damit jeder Abschnitt zu einem gemeinsamen Ziel beiträgt.' },
      { title: 'Anlage und Pflege zusammenführen', text: 'Nach der vereinbarten Umsetzung wird besprochen, welche Aufmerksamkeit die neuen Bereiche benötigen. Besonders bei frischen Pflanzungen und neuem Rasen sollte die weitere Betreuung früh geklärt sein.' },
    ],
    careTitle: 'Die Gestaltung wächst nach der Umsetzung weiter.',
    careIntro: 'Ein Garten verändert seinen Charakter über Monate und Jahre. Die Pflege orientiert sich deshalb sowohl an der Anfangsphase als auch an der späteren Entwicklung.',
    care: [
      { title: 'Die erste Zeit', text: 'Neu angelegte Flächen brauchen eine abgestimmte Nachpflege. Wasserversorgung, Nutzung und erste Pflegeschritte richten sich nach Pflanzen, Boden, Witterung und der gewählten Ausführung.' },
      { title: 'Im Verlauf der Jahreszeiten', text: 'Wuchs, Blüte und Blattwirkung wechseln. Die Gestaltung lässt sich durch geeignete Pflege begleiten, ohne jedes natürliche Erscheinungsbild sofort verändern zu müssen.' },
      { title: 'Wenn der Garten eingewachsen ist', text: 'Mit zunehmender Pflanzengröße können Abstände, Sichtachsen und die Nutzbarkeit einzelner Flächen erneut betrachtet werden. Kleine Anpassungen helfen, das ursprüngliche Konzept weiterzuentwickeln.' },
    ],
    preparation: ['Wünsche und Prioritäten für die Gartennutzung aufschreiben.', 'Ungefähre Maße, aktuelle Fotos und vorhandene Pläne bereithalten.', 'Erhaltenswerte Pflanzen und Elemente benennen.', 'Budgetrahmen, gewünschten Zeitraum und verfügbaren Pflegeaufwand nennen.'],
    consideration: 'Für umfangreiche bauliche Veränderungen können weitere Planungsleistungen, technische Prüfungen oder Abstimmungen erforderlich sein. Diese Voraussetzungen werden vor der Ausführung geklärt.',
    faq: [
      { question: 'Kann ein kleiner Garten großzügiger wirken?', answer: 'Eine klare Aufteilung und bewusst gesetzte Schwerpunkte können auch auf wenig Fläche viel bewirken. Wichtig ist, nicht zu viele Nutzungen gleichzeitig unterzubringen. Wir besprechen mit Ihnen, welche Bereiche Priorität haben und wo vorhandene Flächen besser verbunden werden können.' },
      { question: 'Wie lässt sich der spätere Pflegeaufwand berücksichtigen?', answer: 'Teilen Sie früh mit, wie viel Zeit Sie regelmäßig investieren möchten. Pflanzenauswahl, Beetgröße, Wegeführung und Erreichbarkeit lassen sich daran ausrichten. Ganz ohne Pflege kommt ein lebendiger Garten nicht aus; entscheidend ist ein für Sie passender Umfang.' },
      { question: 'Muss die Umgestaltung auf einmal erfolgen?', answer: 'Das ist nicht in jedem Fall notwendig. Bei geeigneten Vorhaben können einzelne Bereiche nacheinander umgesetzt werden. Ein gemeinsames Grundkonzept hilft dabei, Anschlüsse, Zugänge und spätere Arbeitsschritte bereits bei der ersten Etappe mitzudenken.' },
      { question: 'Können bestehende Pflanzen bleiben?', answer: 'Das wird anhand von Zustand, Größe, Standort und Ihren Wünschen besprochen. Erhaltenswerte Pflanzen können einer neuen Gestaltung Charakter geben. Ob ein Umsetzen möglich und sinnvoll ist, lässt sich dagegen nicht allein aus einem Foto verbindlich beurteilen.' },
    ],
  },
  aussenreinigung: {
    importanceTitle: 'Gepflegte Oberflächen verdienen die passende Behandlung.',
    importance: [
      'Terrassen, Einfahrten und Wege verändern sich durch Regen, Laub, Staub und die tägliche Nutzung. Ablagerungen können die ursprüngliche Farbe verdecken; in schattigen oder feuchten Bereichen entstehen häufig andere Verschmutzungen als auf offenen Flächen. Eine Reinigung setzt deshalb nicht bei einer bestimmten Maschine an, sondern bei dem Material und seinem tatsächlichen Zustand.',
      'Regelmäßige Aufmerksamkeit erleichtert es, Verschmutzungen und Veränderungen auseinanderzuhalten. Ein dunkler Belag ist etwas anderes als eine Verfärbung im Stein, eine offene Fuge etwas anderes als oberflächlicher Schmutz. Diese Unterscheidung ist wichtig für ein realistisches Ziel: Eine gereinigte Fläche darf ihre natürliche Alterung behalten und muss nicht wie neu aussehen, um wieder gepflegt zu wirken.',
    ],
    benefits: [
      { title: 'Die Oberfläche kommt wieder zur Geltung', text: 'Durch die Entfernung geeigneter Ablagerungen können Struktur und Farbe des Materials wieder deutlicher sichtbar werden. Wie stark sich das Erscheinungsbild verändert, hängt vom Ausgangszustand ab.' },
      { title: 'Materialbezogene Ausführung', text: 'Verfahren, Intensität und Arbeitsweise werden an die Fläche angepasst. Empfindliche Materialien, Beschichtungen und Fugen verdienen dabei besondere Aufmerksamkeit.' },
      { title: 'Ein einladender Außenbereich', text: 'Ein sauberer Zugang und eine gepflegte Terrasse prägen den Eindruck des gesamten Hauses. Gerade häufig genutzte Bereiche profitieren von einem übersichtlichen Reinigungsplan.' },
      { title: 'Klarheit über den Zustand', text: 'Nach der Reinigung werden vorhandene Unebenheiten oder Veränderungen oft besser sichtbar. Falls zusätzlicher Handlungsbedarf auffällt, kann er getrennt vom Reinigungsauftrag besprochen werden.' },
    ],
    processTitle: 'Sorgfältig prüfen. Passend reinigen.',
    processIntro: 'Eine gleichmäßige Reinigung braucht eine passende Vorbereitung. Der Ablauf richtet sich nach Oberfläche, Zugang und dem vereinbarten Ergebnis.',
    steps: [
      { title: 'Material und Verschmutzung einordnen', text: 'Wir klären die Art des Belags, erkennbare Schäden, vorhandene Beschichtungen und das Reinigungsziel. Fotos helfen bei der Vorbereitung; empfindliche oder unbekannte Flächen benötigen eine nähere Prüfung.' },
      { title: 'Umgebung und Verfahren vorbereiten', text: 'Möbel, Pflanzen, angrenzende Bauteile sowie Wasser- und Stromzugänge werden berücksichtigt. An geeigneter Stelle kann eine Probefläche zeigen, wie das Material auf das vorgesehene Verfahren reagiert.' },
      { title: 'Flächen systematisch bearbeiten', text: 'Die vereinbarten Bereiche werden in einer abgestimmten Reihenfolge gereinigt. Dabei werden Intensität, Fugen und Übergänge beachtet; starke Verschmutzung bedeutet nicht automatisch, dass mehr Druck die richtige Lösung ist.' },
      { title: 'Ergebnis gemeinsam einordnen', text: 'Nach Abschluss werden das Resultat und erkennbare Grenzen besprochen. Eventuelle Fugenarbeiten, Reparaturen oder weitere Behandlungen sind gesonderte Maßnahmen und werden nur nach Vereinbarung eingeplant.' },
    ],
    careTitle: 'Sauber halten beginnt zwischen den Reinigungsterminen.',
    careIntro: 'Ein sinnvoller Turnus hängt unter anderem von Schatten, Feuchtigkeit, Pflanzen in der Umgebung und der Nutzung ab. Eine pauschale jährliche Intensivreinigung ist nicht für jede Fläche erforderlich.',
    care: [
      { title: 'Im Alltag', text: 'Lose Verschmutzungen und Laub regelmäßig zu entfernen, hält Nutzflächen übersichtlich. Welche einfache Zwischenpflege geeignet ist, hängt vom vorhandenen Material ab.' },
      { title: 'Bei sichtbaren Ablagerungen', text: 'Neue Beläge oder auffällige Stellen sollten gezielt betrachtet werden. So lässt sich entscheiden, ob eine begrenzte Reinigung ausreicht oder eine größere Fläche einbezogen werden sollte.' },
      { title: 'Vor einer intensiveren Reinigung', text: 'Witterung, empfindliche Nachbarflächen und vorhandene Schäden werden erneut geprüft. Bei unbekannten Beschichtungen sind Herstellerangaben oder frühere Unterlagen besonders hilfreich.' },
    ],
    preparation: ['Material, ungefähre Fläche und bekannte Beschichtungen nennen.', 'Übersichts- und Detailfotos von Belägen, Fugen und Schäden ergänzen.', 'Wasseranschluss, Zugang und angrenzende Pflanzen oder Bauteile angeben.', 'Mitteilen, ob Möbel bewegt werden müssen und welche Bereiche frei bleiben sollen.'],
    consideration: 'Eine Reinigung ersetzt keine Reparatur. Tief sitzende Verfärbungen, Verwitterung und beschädigte Oberflächen können auch nach einer passenden Behandlung sichtbar bleiben.',
    faq: [
      { question: 'Verschwinden sämtliche Flecken vollständig?', answer: 'Das lässt sich vorab nicht pauschal zusagen. Oberflächliche Ablagerungen, eingezogene Flecken und materialbedingte Farbunterschiede reagieren verschieden. Das gewünschte Ergebnis wird deshalb nach Betrachtung der Fläche besprochen; eine Probefläche kann bei der Einschätzung helfen.' },
      { question: 'Werden Pflanzen und angrenzende Bauteile berücksichtigt?', answer: 'Ja, die Umgebung gehört zur Vorbereitung. Bitte weisen Sie auf empfindliche Bepflanzung, elektrische Installationen, offene Fugen und andere Besonderheiten hin. Welche Schutzmaßnahmen und Zugänge benötigt werden, wird passend zum vorgesehenen Verfahren abgestimmt.' },
      { question: 'Sind Fugenarbeiten im Reinigungsauftrag enthalten?', answer: 'Nur wenn dies ausdrücklich vereinbart wurde. Reinigung, Nachverfugung und Reparatur sind unterschiedliche Arbeiten. Der Zustand der Fugen sollte bereits vor Beginn betrachtet werden, damit notwendige zusätzliche Leistungen nicht erst nach der Ausführung überraschend entstehen.' },
      { question: 'Wann kann die gereinigte Fläche wieder genutzt werden?', answer: 'Das hängt von Material, Verfahren, Witterung und möglichen Zusatzarbeiten ab. Die weitere Nutzung wird zum Auftrag passend besprochen. Eine nasse Fläche ist nicht automatisch wieder uneingeschränkt nutzbar; Hinweise zu Trocknung und Nachbehandlung sollten beachtet werden.' },
    ],
  },
  'baum-und-heckenpflege': {
    importanceTitle: 'Wachstum begleiten. Den Charakter erhalten.',
    importance: [
      'Hecken gliedern Grundstücke, schaffen Sichtschutz und geben dem Garten einen grünen Rahmen. Gehölze bringen Höhe, Schatten und Veränderung im Jahresverlauf. Gleichzeitig entwickeln sie sich über die ursprünglich gedachte Fläche hinaus. Eine geeignete Pflege berücksichtigt deshalb nicht allein die gewünschte Form, sondern auch Pflanzenart, Alter, Zustand und die Möglichkeiten am Standort.',
      'Regelmäßige Beobachtung hilft, den Pflegebedarf nachvollziehbar zu besprechen. Muss eine Hecke in ihrer Breite begrenzt werden? Verdecken Zweige einen Weg? Soll eine natürliche Wuchsform erhalten bleiben? Je genauer das Ziel formuliert ist, desto besser lässt sich der Umfang einordnen. Ein starker Rückschnitt ist dabei nicht automatisch die richtige Antwort auf lange ausgebliebene Pflege.',
    ],
    benefits: [
      { title: 'Passende Proportionen', text: 'Ein abgestimmter Pflegeschnitt kann helfen, Hecken und Sträucher in die vorhandene Gartenstruktur einzubinden. Höhe, Breite und der gewünschte Sichtschutz werden gemeinsam betrachtet.' },
      { title: 'Nutzbare Wege und Übergänge', text: 'Wo Pflanzen in Zugänge oder Aufenthaltsbereiche hineinwachsen, können gezielte Maßnahmen besprochen werden. Das Ziel ist eine sinnvolle Verbindung von Pflanzenentwicklung und Grundstücksnutzung.' },
      { title: 'Pflege nach Pflanzenart', text: 'Nicht jedes Gehölz reagiert gleich auf einen Schnitt. Art, Wuchs und Ausgangszustand sind deshalb wichtiger als eine pauschale Vorgabe für alle Pflanzen im Garten.' },
      { title: 'Bewusster Umgang mit Lebensräumen', text: 'Hecken und Gehölze sind auch Rückzugsräume für Tiere. Bei der Planung müssen der vorhandene Bestand, mögliche Nistplätze und die jeweiligen Rahmenbedingungen berücksichtigt werden.' },
    ],
    processTitle: 'Zuerst den Bestand verstehen, dann den Umfang festlegen.',
    processIntro: 'Beschreiben Sie Ihr Anliegen möglichst genau. Welche Arbeiten übernommen werden können, wird vor einer verbindlichen Vereinbarung geprüft.',
    steps: [
      { title: 'Pflanzen und Anliegen erfassen', text: 'Art, ungefähre Höhe, Länge und gewünschte Veränderung werden gesammelt. Bilder des gesamten Bestands und der näheren Umgebung sind hilfreicher als ausschließlich einzelne Nahaufnahmen.' },
      { title: 'Zugang und Voraussetzungen prüfen', text: 'Wir betrachten erreichbare Arbeitsbereiche, angrenzende Wege, Gebäude und Grundstücksgrenzen. Erforderliche Abklärungen und die verfügbare Ausrüstung müssen zum gewünschten Arbeitsumfang passen.' },
      { title: 'Geeigneten Umfang abstimmen', text: 'Schnittziel, Zeitpunkt und Ausführung werden anhand des Bestands eingeordnet. Wenn bestimmte Tätigkeiten nicht übernommen werden können, werden sie nicht als Bestandteil des Angebots zugesagt.' },
      { title: 'Abschluss und weitere Pflege besprechen', text: 'Die vereinbarten Arbeiten werden mit der abgestimmten Behandlung des Schnittguts abgeschlossen. Anschließend lässt sich besprechen, welche weitere Beobachtung oder spätere Pflege sinnvoll sein könnte.' },
    ],
    careTitle: 'Der richtige Zeitpunkt ist Teil der Pflege.',
    careIntro: 'Bei Gehölzen gibt es keinen einzigen passenden Termin für jede Art und jede Maßnahme. Pflanzenentwicklung, Witterung und bestehende Vorgaben müssen zusammen betrachtet werden.',
    care: [
      { title: 'Vor dem geplanten Schnitt', text: 'Ziel und Zustand des Bestands werden geprüft. Auffällige Schäden, unbekannte Pflanzenarten oder mögliche Nistplätze sollten bereits bei der Anfrage genannt werden.' },
      { title: 'Während der Entwicklung', text: 'Bei regelmäßig gepflegten Hecken richtet sich der weitere Bedarf nach dem tatsächlichen Zuwachs und der gewünschten Form. Ein starrer Turnus kann deshalb eine individuelle Betrachtung nicht ersetzen.' },
      { title: 'Bei auffälligen Veränderungen', text: 'Abgestorbene Bereiche, ungewöhnliche Verfärbungen oder sichtbare Schäden sollten gesondert beurteilt werden. Eine allgemeine Pflegeanfrage ersetzt keine fachliche Baumkontrolle oder Begutachtung.' },
    ],
    preparation: ['Pflanzenart, ungefähre Höhe und Heckenlänge angeben, soweit bekannt.', 'Den gewünschten Umfang und erhaltenswerten Sichtschutz beschreiben.', 'Fotos mit Wegen, Gebäuden, Grenzen und Zugang ergänzen.', 'Bekannte Schäden, Nistplätze und Vorgaben zum Grundstück mitteilen.'],
    consideration: 'Spezialisierte Baumarbeiten sind keine pauschal zugesagte Leistung. Qualifikation, Ausrüstung, örtliche Bedingungen und gegebenenfalls notwendige Freigaben müssen zuvor geprüft und bestätigt werden.',
    faq: [
      { question: 'Kann eine sehr breite Hecke stark zurückgeschnitten werden?', answer: 'Das hängt insbesondere von Pflanzenart und Zustand ab. Nicht jedes Gehölz verträgt einen starken Eingriff in gleicher Weise. Beschreiben Sie die gewünschte Endgröße und zeigen Sie den gesamten Bestand. Erst danach lässt sich der mögliche Umfang sinnvoll besprechen.' },
      { question: 'Wie bereite ich Fotos für eine Einschätzung vor?', answer: 'Zeigen Sie die Hecke oder das Gehölz möglichst vollständig, zusätzlich den Zugang und den Bereich darunter. Eine bekannte Größe im Bild erleichtert die Orientierung. Detailfotos sind besonders hilfreich, wenn Sie auf Schäden oder einzelne auffällige Stellen hinweisen möchten.' },
      { question: 'Kann eine Pflege den bisherigen Sichtschutz erhalten?', answer: 'Der gewünschte Sichtschutz sollte ausdrücklich Teil der Anfrage sein. Je nach Pflanze und Ausgangszustand können verschiedene Ziele miteinander in Konflikt stehen, etwa eine deutliche Verkleinerung und ein weiterhin dichter Abschluss. Diese Erwartungen werden vorab miteinander abgeglichen.' },
      { question: 'Was ist bei Gehölzen an einer Grundstücksgrenze wichtig?', answer: 'Bitte nennen Sie Eigentumsverhältnisse, Zugänge und bereits vorhandene Absprachen. Arbeiten auf fremden Flächen oder über Grundstücksgrenzen hinweg müssen vorher geklärt sein. Welche weiteren Voraussetzungen gelten, wird für den konkreten Standort geprüft.' },
    ],
  },
  'garten-und-landschaftsbau': {
    importanceTitle: 'Eine gute Außenanlage beginnt unter der Oberfläche.',
    importance: [
      'Ein Weg soll angenehm verbinden, eine Terrasse Raum zum Verweilen schaffen und eine Einfassung dem Garten Struktur geben. Sichtbar sind später vor allem Form und Material. Für eine passende Lösung müssen jedoch auch Untergrund, Anschlüsse, Wasserführung und die vorgesehene Nutzung betrachtet werden. Diese Fragen gehören an den Anfang des Projekts und nicht erst in die Ausführung.',
      'Auch nach der Fertigstellung bleibt die Außenanlage Teil eines sich verändernden Grundstücks. Pflanzen wachsen, Flächen werden anders genutzt und Materialien sind der Witterung ausgesetzt. Eine nachvollziehbare Planung und spätere Pflege helfen dabei, Veränderungen einzuordnen. So lässt sich frühzeitig besprechen, ob eine einfache Pflegemaßnahme genügt oder ein baulicher Bereich näher geprüft werden sollte.',
    ],
    benefits: [
      { title: 'Funktion im Alltag', text: 'Wegebreiten, Übergänge und Aufenthaltsflächen werden auf die geplante Nutzung abgestimmt. Ein guter Außenbereich lässt sich dadurch nicht nur betrachten, sondern auch angenehm nutzen.' },
      { title: 'Ein klarer Projektrahmen', text: 'Eine verständliche Beschreibung von Flächen, Materialien und einzelnen Arbeitsschritten erleichtert Entscheidungen. Ebenso wichtig ist festzuhalten, welche Leistungen nicht zum vereinbarten Umfang gehören.' },
      { title: 'Materialien mit Zusammenhang', text: 'Beläge und Einfassungen können an Haus, Garten und vorhandene Bauteile anknüpfen. Farbe, Oberfläche und Pflegebedarf werden dabei gemeinsam mit der gewünschten Wirkung betrachtet.' },
      { title: 'Entwicklung mitgedacht', text: 'Eine Planung kann spätere Nutzung und Pflege berücksichtigen. Wenn weitere Bauabschnitte vorgesehen sind, lassen sich sinnvolle Übergänge und notwendige Zugänge frühzeitig besprechen.' },
    ],
    processTitle: 'Von der Nutzungsidee zur abgestimmten Ausführung.',
    processIntro: 'Jedes bauliche Vorhaben hat eigene Voraussetzungen. Die folgenden Schritte helfen, Gestaltung und praktische Anforderungen zusammenzuführen.',
    steps: [
      { title: 'Vorhaben und Grundstück kennenlernen', text: 'Wir besprechen die gewünschte Nutzung, vorhandene Flächen, Zugänge und bekannte Besonderheiten. Bestehende Pläne, Leitungsinformationen und Fotos bilden eine wichtige Grundlage für die weitere Abstimmung.' },
      { title: 'Technische Fragen vorab klären', text: 'Untergrund, Höhen, Anschlüsse und die vorgesehene Wasserführung werden betrachtet. Erforderliche Fachplanungen, Freigaben oder zusätzliche Prüfungen müssen vor Beginn passend zum Vorhaben geklärt sein.' },
      { title: 'Material und Umfang festlegen', text: 'Flächengrößen, Materialauswahl, Ausführung und gegebenenfalls mehrere Bauabschnitte werden beschrieben. Logistik, Lagerflächen und die Nutzung des Grundstücks während der Arbeiten gehören ebenfalls dazu.' },
      { title: 'Ausführen und Nutzung übergeben', text: 'Die vereinbarten Arbeiten werden mit den abgestimmten Anschlüssen und Abschlüssen umgesetzt. Zum Abschluss werden die weitere Nutzung, geeignete Pflege und mögliche zusätzliche Schritte besprochen.' },
    ],
    careTitle: 'Die neue Fläche langfristig im Blick behalten.',
    careIntro: 'Der Pflegebedarf richtet sich nach Material, Aufbau, Nutzung und Umgebung. Die Hinweise zur jeweiligen Ausführung sind dabei der Ausgangspunkt.',
    care: [
      { title: 'Nach der Fertigstellung', text: 'Nutzung, Belastung und die erste Pflege werden passend zur Ausführung besprochen. Nicht jede neu angelegte Fläche ist unmittelbar auf dieselbe Weise nutzbar.' },
      { title: 'Im laufenden Gebrauch', text: 'Lose Verschmutzung, Bewuchs und der Zustand von Übergängen können regelmäßig betrachtet werden. Reinigungsverfahren sollten zum Material und zu vorhandenen Fugen passen.' },
      { title: 'Bei erkennbaren Veränderungen', text: 'Neue Unebenheiten, offene Anschlüsse oder auffällige Wasseransammlungen sind ein Anlass zur näheren Prüfung. Eine reine Reinigung löst mögliche bauliche Ursachen nicht.' },
    ],
    preparation: ['Vorhaben, ungefähre Maße und geplante Nutzung beschreiben.', 'Fotos, vorhandene Pläne und bekannte Leitungsverläufe bereithalten.', 'Zufahrt, Durchgangsbreiten und mögliche Lagerflächen nennen.', 'Materialwünsche, Budgetrahmen und gewünschten Zeitraum angeben.'],
    consideration: 'Arbeiten an technischen Anlagen und andere spezialisierte Tätigkeiten benötigen die jeweils passenden Voraussetzungen. Eine Darstellung von Gestaltungsmöglichkeiten ist noch keine Zusage für jede Einzelleistung.',
    faq: [
      { question: 'Wie wird das passende Material ausgewählt?', answer: 'Neben der Optik zählen Nutzung, Umgebung, Oberflächeneigenschaften und der gewünschte Pflegeaufwand. Muster oder genaue Produktangaben sind hilfreicher als ein einzelnes Inspirationsfoto. Auch die Anschlüsse an vorhandene Flächen sollten in die Auswahl einbezogen werden.' },
      { question: 'Warum sind Zugang und Lagerfläche so wichtig?', answer: 'Material muss zum Arbeitsbereich gelangen und vorhandener Boden oder Belag gegebenenfalls abtransportiert werden. Schmale Durchgänge, Treppen und fehlende Abstellflächen beeinflussen die Organisation. Mit frühen Angaben dazu lässt sich der Aufwand nachvollziehbarer einschätzen.' },
      { question: 'Was passiert, wenn der Untergrund anders ist als erwartet?', answer: 'Unbekannte Verhältnisse können zusätzliche Abstimmungen erforderlich machen. Solche Punkte sollten im Projektverlauf angesprochen werden, bevor daraus weitere Arbeiten entstehen. Eine Beschreibung des sichtbaren Bestands ersetzt deshalb nicht in jedem Fall eine nähere Prüfung.' },
      { question: 'Kann der Garten während der Arbeiten genutzt werden?', answer: 'Das hängt vom Arbeitsbereich, den Zugängen und den einzelnen Bauabschnitten ab. Teilen Sie wichtige Wege, Haustierbereiche oder regelmäßig benötigte Zugänge vorher mit. Welche Bereiche zeitweise frei bleiben müssen, wird für das konkrete Vorhaben abgestimmt.' },
    ],
  },
  gebaeudereinigung: {
    importanceTitle: 'Sauberkeit entsteht durch passende Abläufe.',
    importance: [
      'Ein Treppenhaus wird anders genutzt als ein Büro, eine Glasfläche anders beansprucht als ein Boden im Eingangsbereich. Daher beginnt eine gute Gebäudereinigung mit einem genauen Blick auf das Objekt. Nutzungsintensität, Materialien, Zugangszeiten und besondere Bereiche bestimmen, welche Aufgaben wie häufig sinnvoll sind. Eine einzige Standardliste wird diesen Unterschieden selten gerecht.',
      'Regelmäßige Reinigung trägt zu einem gepflegten Umfeld bei und macht die Betreuung einer Immobilie besser planbar. Dabei sollte klar sein, welche Flächen zur laufenden Unterhaltsreinigung gehören und welche Arbeiten gesondert anfallen. Mit einem verständlichen Leistungsverzeichnis können Eigentümer, Nutzer und Reinigungsteam dieselben Erwartungen an Umfang und Ablauf entwickeln.',
    ],
    benefits: [
      { title: 'Ein angenehmes Umfeld', text: 'Gepflegte Eingänge, gemeinschaftlich genutzte Bereiche und Arbeitsflächen tragen zu einem guten Eindruck bei. Der Reinigungsumfang lässt sich auf die tatsächlich genutzten Bereiche konzentrieren.' },
      { title: 'Rücksicht auf Oberflächen', text: 'Bodenbeläge, Glas, Rahmen und andere Materialien benötigen passende Verfahren. Bekannte Pflegehinweise und Beschichtungen werden deshalb bereits bei der Abstimmung berücksichtigt.' },
      { title: 'Weniger Abstimmungsaufwand', text: 'Klar beschriebene Aufgaben und vereinbarte Zeitfenster erleichtern die Organisation. Veränderungen in der Nutzung können gezielt angesprochen werden, statt den gesamten Ablauf neu aufzusetzen.' },
      { title: 'Nachvollziehbare Erwartungen', text: 'Ein gemeinsamer Leistungsumfang macht deutlich, was bei einem Termin vorgesehen ist. Sonderreinigungen, zusätzliche Räume oder andere Aufgaben können darauf aufbauend gesondert vereinbart werden.' },
    ],
    processTitle: 'Das Objekt verstehen. Die Reinigung darauf abstimmen.',
    processIntro: 'Für eine passende Betreuung werden Flächen und Nutzungsabläufe gemeinsam betrachtet, bevor ein regelmäßiger oder einmaliger Einsatz vereinbart wird.',
    steps: [
      { title: 'Flächen und Anforderungen erfassen', text: 'Wir besprechen die Nutzungsart, ungefähre Größe, vorhandene Materialien und besonders beanspruchte Bereiche. Informationen zu Sanitärbereichen, Glasflächen oder Bauverschmutzungen helfen bei der Einordnung.' },
      { title: 'Leistungsumfang und Rhythmus definieren', text: 'Die gewünschten Aufgaben werden einzelnen Bereichen zugeordnet. Dabei wird zwischen wiederkehrender Reinigung, gelegentlichen Zusatzarbeiten und einem einmaligen größeren Reinigungsbedarf unterschieden.' },
      { title: 'Zugang und Ablauf organisieren', text: 'Zeitfenster, Ansprechpartner, Schlüssel, Alarmanlagen und empfindliche Bereiche werden vorher geklärt. So lässt sich die Ausführung mit der Nutzung durch Beschäftigte, Besucher oder Bewohner abstimmen.' },
      { title: 'Ausführen und Rückmeldung aufnehmen', text: 'Die vereinbarten Bereiche werden entsprechend dem Leistungsumfang bearbeitet. Rückmeldungen und veränderte Nutzungen werden besprochen, damit ein künftiger Turnus bei Bedarf angepasst werden kann.' },
    ],
    careTitle: 'Der passende Turnus folgt der Nutzung.',
    careIntro: 'Besucherzahl, Witterung, Arbeitsabläufe und Materialien beeinflussen den Reinigungsbedarf. Eine individuelle Aufteilung ist aussagekräftiger als ein pauschales Intervall für das gesamte Gebäude.',
    care: [
      { title: 'Regelmäßig genutzte Bereiche', text: 'Eingänge, Treppenhäuser und häufig beanspruchte Flächen werden entsprechend ihrer Nutzung eingeplant. Bei wechselnder Auslastung kann ein angepasster Rhythmus sinnvoll sein.' },
      { title: 'Ergänzende Arbeiten', text: 'Glasflächen, schwerer zugängliche Stellen oder andere Zusatzaufgaben können einen eigenen Turnus erhalten. Die genaue Abgrenzung sollte im Leistungsverzeichnis erkennbar sein.' },
      { title: 'Besondere Anlässe', text: 'Nach Umbauten, einem Nutzerwechsel oder einer Veranstaltung können andere Arbeiten nötig sein als im Alltag. Solche Einsätze werden anhand des tatsächlichen Zustands gesondert besprochen.' },
    ],
    preparation: ['Nutzungsart, ungefähre Fläche und Anzahl der Bereiche nennen.', 'Bodenbeläge, Glasflächen und besondere Pflegehinweise beschreiben.', 'Gewünschte Reinigungszeiten und Zugangsbedingungen mitteilen.', 'Regelmäßige Aufgaben von einmaligen Sonderwünschen unterscheiden.'],
    consideration: 'Allgemeine Gebäudereinigung ist nicht mit einer zugesagten Desinfektion oder spezialisierten Hygieneversorgung gleichzusetzen. Besondere Anforderungen müssen ausdrücklich benannt und geprüft werden.',
    faq: [
      { question: 'Was unterscheidet Unterhalts- und Grundreinigung?', answer: 'Unterhaltsreinigung bezeichnet wiederkehrende, vereinbarte Aufgaben im laufenden Betrieb. Bei einer Grundreinigung geht es um einen gesondert abgestimmten, intensiveren Reinigungsbedarf. Welche Flächen und Verfahren im konkreten Fall enthalten sind, sollte unabhängig von der Bezeichnung genau festgehalten werden.' },
      { question: 'Sind Reinigungsmittel und Verbrauchsartikel enthalten?', answer: 'Das wird im Angebot unterschieden. Materialien für die vereinbarten Reinigungsarbeiten und Verbrauchsartikel für die Nutzer eines Gebäudes sind nicht automatisch dieselbe Leistung. Bitte nennen Sie besondere Produktvorgaben oder gewünschte Zusatzleistungen bereits in Ihrer Anfrage.' },
      { question: 'Wie werden Schlüssel und Alarmanlagen berücksichtigt?', answer: 'Zugang, Schlüsselübergabe und notwendige Einweisungen werden vor dem ersten Einsatz besprochen. Bitte benennen Sie eine zuständige Kontaktperson und relevante Zeitfenster. Persönliche Zugangsdaten oder Codes gehören nicht in ein öffentliches Textfeld.' },
      { question: 'Können einzelne Räume oder Flächen ausgenommen werden?', answer: 'Ja, der vereinbarte Reinigungsumfang kann bestimmte Bereiche einschließen oder ausschließen. Eine klare Raum- oder Flächenliste ist dafür hilfreich. Empfindliche Gegenstände, Unterlagen und besondere Nutzungsbereiche sollten zusätzlich vor dem ersten Termin angesprochen werden.' },
    ],
  },
  winterdienst: {
    importanceTitle: 'Im Winter helfen klare Vereinbarungen.',
    importance: [
      'Schnee und Glätte verändern die Nutzung eines Grundstücks oft innerhalb kurzer Zeit. Eingänge, Wege, Treppen und Stellflächen haben dabei unterschiedliche Anforderungen. Deshalb beginnt eine sinnvolle Winterbetreuung mit der Vorbereitung: Welche Flächen gehören zum vereinbarten Umfang, wie werden sie genutzt und welche Voraussetzungen gelten am jeweiligen Objekt?',
      'Ein nachvollziehbarer Plan erleichtert die Zusammenarbeit zwischen Eigentümern, Verwaltung und Dienstleister. Er beschreibt Zuständigkeiten, Erreichbarkeit und die Bedingungen eines Einsatzes. Eine Anfrage allein begründet noch keine Betreuung. Erst die ausdrücklich vereinbarten Leistungen und Einsatzbedingungen bilden den Rahmen, auf den sich alle Beteiligten im Winter beziehen können.',
    ],
    benefits: [
      { title: 'Vorbereitung vor dem Wetterwechsel', text: 'Flächen, Zugänge und örtliche Besonderheiten können in Ruhe erfasst werden. Das ist besonders hilfreich, wenn ein Objekt mehrere Eingänge oder unterschiedlich genutzte Bereiche besitzt.' },
      { title: 'Klar benannte Zuständigkeiten', text: 'Ein definierter Umfang zeigt, welche Aufgaben übernommen werden sollen und welche beim Eigentümer oder anderen Beteiligten verbleiben. Das erleichtert auch die Abstimmung bei mehreren Dienstleistern.' },
      { title: 'Objektnutzung berücksichtigt', text: 'Wohnanlagen, Kundenparkplätze und private Zugänge werden zu unterschiedlichen Zeiten genutzt. Diese Informationen gehören deshalb ebenso in die Planung wie die Größe der Flächen.' },
      { title: 'Bessere Organisation', text: 'Festgelegte Ansprechpartner, Zugangsmöglichkeiten und vereinbarte Informationswege schaffen eine verständliche Grundlage für Rückfragen und veränderte Bedingungen während der Saison.' },
    ],
    processTitle: 'Den Winterdienst vor der Saison konkret machen.',
    processIntro: 'Verfügbarkeit und Leistungsumfang werden für den jeweiligen Standort geprüft. Eine pauschale Sofortverfügbarkeit oder vollständige Glättefreiheit wird nicht vorausgesetzt.',
    steps: [
      { title: 'Objekt und Flächen aufnehmen', text: 'Wir erfassen die zu betreuenden Wege, Eingänge, Treppen und weiteren Bereiche. Ein Lageplan oder markierte Fotos helfen, die Flächen eindeutig voneinander abzugrenzen.' },
      { title: 'Bedingungen und Zuständigkeiten klären', text: 'Nutzungszeiten, Zugänge, örtliche Voraussetzungen und die gewünschte Betreuung werden besprochen. Auch Ablagebereiche für Schnee und Einschränkungen bei Material oder Verfahren gehören dazu.' },
      { title: 'Betreuung ausdrücklich vereinbaren', text: 'Zeitraum, Einsatzbedingungen, Aufgaben und Ansprechpartner werden im Angebot konkret beschrieben. Die tatsächliche Beauftragung erfolgt erst nach Klärung des Umfangs und der verfügbaren Kapazität.' },
      { title: 'Änderungen während der Saison abstimmen', text: 'Geänderte Zugänge, Baustellen oder neue Nutzungszeiten sollten zeitnah mitgeteilt werden. So lässt sich prüfen, ob der vereinbarte Umfang oder die Organisation angepasst werden müssen.' },
    ],
    careTitle: 'Vorbereiten, begleiten und sauber abschließen.',
    careIntro: 'Winterdienst lässt sich nicht allein über einen festen Besuchsrhythmus beschreiben. Die vereinbarten Einsatzbedingungen und die tatsächlichen Verhältnisse am Objekt sind entscheidend.',
    care: [
      { title: 'Vor Saisonbeginn', text: 'Flächen werden abgegrenzt, Hindernisse benannt und Zugänge abgestimmt. Bekannte Schäden oder empfindliche Beläge sollten dabei bereits berücksichtigt werden.' },
      { title: 'Während der Winterzeit', text: 'Die Betreuung richtet sich nach der getroffenen Vereinbarung. Bei veränderten Objektbedingungen oder besonderen Ereignissen sind klare Kontaktwege wichtig.' },
      { title: 'Nach der Saison', text: 'Ein abschließender Blick auf die betreuten Flächen kann sinnvoll sein. Die Entfernung verbliebener Streumaterialien oder weitere Reinigungsarbeiten werden bei Bedarf ausdrücklich mit vereinbart.' },
    ],
    preparation: ['Adresse und eindeutig markierte zu betreuende Flächen angeben.', 'Nutzungszeiten, Treppen, Gefälle und Engstellen beschreiben.', 'Mögliche Schneeablageflächen und Materialvorgaben nennen.', 'Gewünschten Zeitraum sowie einen erreichbaren Ansprechpartner mitteilen.'],
    consideration: 'Räum- und Streupflichten sowie zulässige Verfahren hängen von den örtlichen Vorgaben und der konkreten Vereinbarung ab. Eine individuelle rechtliche Prüfung oder eine Garantie gegen jede Glätte ist nicht Bestandteil dieser allgemeinen Beschreibung.',
    faq: [
      { question: 'Wie wird festgelegt, welche Flächen dazugehören?', answer: 'Am besten anhand eines Lageplans oder markierter Fotos mit nachvollziehbaren Grenzen. Gehwege, private Zugänge, Treppen und Stellflächen sollten einzeln benannt werden. So ist erkennbar, welche Bereiche angefragt sind und wo andere Zuständigkeiten bestehen.' },
      { question: 'Wird bei jeder Wetterlage automatisch ein Einsatz ausgelöst?', answer: 'Die Auslöser und Bedingungen werden im konkreten Auftrag festgehalten. Sie hängen vom vereinbarten Umfang und den Voraussetzungen am Standort ab. Eine allgemeine Anfrage oder die Darstellung auf dieser Seite ist noch keine Zusage für einen bestimmten Einsatz.' },
      { question: 'Welches Streumaterial wird verwendet?', answer: 'Das geeignete und zulässige Material muss zum Belag, zur Umgebung und zu den örtlichen Vorgaben passen. Bitte teilen Sie bekannte Einschränkungen mit, etwa bei empfindlichen Oberflächen oder angrenzenden Pflanzflächen. Eine pauschale Materialwahl wird deshalb nicht für alle Objekte zugesagt.' },
      { question: 'Was sollte die Hausverwaltung vor Saisonbeginn vorbereiten?', answer: 'Hilfreich sind eine Flächenübersicht, die gewünschten Zuständigkeiten und aktuelle Kontaktdaten. Bewohner und andere Dienstleister sollten wissen, welche Zugänge frei bleiben müssen. Auch Änderungen durch Baustellen oder neue Nutzungszeiten sollten in die Abstimmung einfließen.' },
    ],
  },
  objektpflege: {
    importanceTitle: 'Viele kleine Aufgaben. Ein gemeinsamer Überblick.',
    importance: [
      'Eine Immobilie wird nicht nur durch ihre Fassade wahrgenommen. Zugänge, Grünflächen, Wege und gemeinschaftlich genutzte Außenbereiche prägen ebenso den Alltag von Bewohnern, Beschäftigten und Besuchern. Dort fallen unterschiedliche Aufgaben an: Manche wiederholen sich regelmäßig, andere entstehen durch Wachstum, Laubfall oder veränderte Nutzung. Eine abgestimmte Objektpflege bringt diese Aufgaben in einen übersichtlichen Zusammenhang.',
      'Besonders bei mehreren Beteiligten ist eine klare Aufteilung hilfreich. Was übernimmt die Verwaltung, was erledigen Bewohner oder andere Dienstleister, und welche Aufgaben gehören zum Pflegeauftrag? Ein beschriebenes Leistungsverzeichnis schafft eine gemeinsame Grundlage. Auffälligkeiten können anschließend gezielt angesprochen werden, ohne dass jede Beobachtung automatisch einen zusätzlichen Arbeitsauftrag auslöst.',
    ],
    benefits: [
      { title: 'Das gesamte Grundstück im Blick', text: 'Grünflächen, Eingänge und Wege werden in ihrem Zusammenhang betrachtet. So können wiederkehrende und saisonale Aufgaben sinnvoll miteinander abgestimmt werden.' },
      { title: 'Übersichtliche Zuständigkeiten', text: 'Ein klarer Leistungsumfang erleichtert die Zusammenarbeit mit Eigentümern, Verwaltung und weiteren Beteiligten. Aufgaben, Grenzen und Ansprechpartner lassen sich nachvollziehbar festhalten.' },
      { title: 'Planbare wiederkehrende Pflege', text: 'Ein abgestimmter Turnus reduziert den Aufwand, einzelne Termine immer wieder neu zu organisieren. Saisonale Ergänzungen können rechtzeitig besprochen werden.' },
      { title: 'Ein gepflegter gemeinsamer Raum', text: 'Einladende Außenflächen unterstützen die tägliche Nutzung einer Immobilie. Bei Wohnanlagen können dabei unterschiedliche Interessen von Bewohnern und Verwaltung berücksichtigt werden.' },
    ],
    processTitle: 'Aus einzelnen Aufgaben wird ein klarer Pflegeumfang.',
    processIntro: 'Die Betreuung wird an den Flächen und der Nutzung Ihres Objekts ausgerichtet. Ein Hausmeisterservice umfasst nur die ausdrücklich vereinbarten Tätigkeiten.',
    steps: [
      { title: 'Objekt und Beteiligte kennenlernen', text: 'Wir besprechen Grundstücksflächen, Nutzung, bestehende Abläufe und Ansprechpartner. Bei mehreren Immobilien wird jedes Objekt mit seinen Besonderheiten erfasst.' },
      { title: 'Aufgaben und Grenzen beschreiben', text: 'Wiederkehrende Pflege, saisonale Ergänzungen und mögliche Sonderaufgaben werden unterschieden. Ebenso wird geklärt, welche Tätigkeiten bei anderen Dienstleistern oder dem Eigentümer verbleiben.' },
      { title: 'Turnus und Kommunikation abstimmen', text: 'Zeitfenster, Zugang, Rückmeldungen und der Umgang mit zusätzlichen Anfragen werden vereinbart. Bei gemeinschaftlich genutzten Anlagen gehören wichtige Nutzungszeiten in die Planung.' },
      { title: 'Betreuung bei Bedarf weiterentwickeln', text: 'Verändert sich die Nutzung oder der Pflegebedarf, kann der Leistungsumfang gemeinsam geprüft werden. Zusätzliche Arbeiten werden vor einer Ausführung abgestimmt und gesondert beschrieben.' },
    ],
    careTitle: 'Regelmäßige Aufgaben mit der Saison verbinden.',
    careIntro: 'Der passende Rhythmus hängt von Fläche, Nutzung und gewünschtem Zustand ab. Nicht jede Aufgabe muss bei jedem Besuch ausgeführt werden.',
    care: [
      { title: 'Wiederkehrende Pflege', text: 'Vereinbarte Aufgaben an Grünflächen und Nutzbereichen erhalten einen nachvollziehbaren Turnus. Häufig genutzte Eingänge können dabei andere Aufmerksamkeit benötigen als ruhigere Grundstücksteile.' },
      { title: 'Saisonale Schwerpunkte', text: 'Wachstum, Laubfall und die Vorbereitung auf die kalte Jahreszeit verändern den Bedarf. Diese Aufgaben können ergänzend zum laufenden Pflegeplan beschrieben werden.' },
      { title: 'Besondere Anlässe', text: 'Ein Nutzerwechsel, Bauarbeiten oder eine längere Pflegepause können zusätzliche Maßnahmen erfordern. Solche Arbeiten werden anhand des konkreten Zustands gesondert vereinbart.' },
    ],
    preparation: ['Standort, Grundstücksgröße und Nutzungsart nennen.', 'Gewünschte Aufgaben und bereits bestehende Dienstleister auflisten.', 'Fotos, Flächenpläne und wichtige Zugänge ergänzen.', 'Ansprechpartner, bevorzugten Rhythmus und besondere Zeitfenster mitteilen.'],
    consideration: 'Technische Wartung, fachliche Prüfungen und zulassungspflichtige Arbeiten gehören nicht automatisch zur allgemeinen Objektpflege. Entsprechende Anliegen müssen gesondert benannt und die erforderlichen Voraussetzungen geprüft werden.',
    faq: [
      { question: 'Was gehört zu einem Leistungsverzeichnis?', answer: 'Es sollte die Flächen, einzelnen Aufgaben, den gewünschten Rhythmus und die Zuständigkeiten verständlich beschreiben. Auch Zugang, Ansprechpartner und ausdrücklich ausgeschlossene Tätigkeiten sind hilfreich. Je konkreter die Beschreibung, desto leichter lässt sich der Auftrag im Alltag nachvollziehen.' },
      { question: 'Können saisonale Arbeiten ergänzt werden?', answer: 'Ja, zusätzliche Aufgaben können bei passendem Leistungsangebot gesondert angefragt werden. Wichtig ist, sie rechtzeitig zu benennen und vom bestehenden Umfang abzugrenzen. Eine laufende Betreuung bedeutet nicht automatisch, dass jede saisonale oder kurzfristige Aufgabe bereits enthalten ist.' },
      { question: 'Wie werden Auffälligkeiten am Objekt behandelt?', answer: 'Der gewünschte Informationsweg sollte vor Beginn vereinbart werden. Eine Beobachtung kann dann an die benannte Kontaktperson weitergegeben werden. Daraus folgt noch keine automatische Reparatur oder fachliche Prüfung; notwendige weitere Schritte werden gesondert entschieden.' },
      { question: 'Kann die Pflege an mehrere Ansprechpartner angepasst werden?', answer: 'Bei Eigentümergemeinschaften und Verwaltungen ist eine klare Hauptansprechperson besonders hilfreich. Weitere Beteiligte können in die Abstimmung einbezogen werden. Wer zusätzliche Arbeiten beauftragen darf und wer Rückmeldungen erhält, sollte vorab eindeutig festgelegt sein.' },
    ],
  },
}

// Background checks for general horticultural and material-care statements:
// https://www.rhs.org.uk/garden-design/low-maintenance-gardening
// https://www.rhs.org.uk/plants/types/hedges/pruning-hedges
// https://www.rhs.org.uk/lawns/mowing
// https://www.kaercher.com/int/professional/know-how/facade-cleaning.html
// https://www.stihl.co.uk/en/garden-ideas-and-advice/outdoor-cleaning/exterior-house-cleaning/cleaning-paving-stones
