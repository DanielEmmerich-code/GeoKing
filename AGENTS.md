# GeoKing

GeoKing ist eine Geografie-Lernapp für iOS und Android. Das Repository befindet sich in der Planung. React Native mit Expo und TypeScript ist der bisherige Vorschlag. Richte das Projekt erst ein, wenn die Umsetzung beauftragt ist.

## Arbeitsweise

- Antworte auf Deutsch und halte Zusammenfassungen kurz. Verwende englische Bezeichner im Code.
- Kläre das Ziel anhand des Auftrags. Lies gezielt die betroffenen Dateien und ihre direkten Abhängigkeiten. Lies bei UI-Aufgaben auch DESIGN.md.
- Setze kleine, eindeutige Änderungen direkt um. Beschreibe bei größeren Änderungen kurz den Plan und die wichtigsten Annahmen.
- Begrenze Änderungen auf den Auftrag. Erhalte fremde Änderungen. Vermeide großflächige Neuformatierung, unnötige Abhängigkeiten und vorgezogene Infrastruktur.
- Frage nur bei offenen Entscheidungen mit erheblichen Folgen nach. Starte keine kostenpflichtigen Dienste oder Veröffentlichungen ohne Auftrag.

## Umsetzung

- Nutze vorhandene Komponenten, Skripte und Konventionen. Bei TypeScript gilt der strikte Modus. Prüfe externe Daten an der Systemgrenze.
- Trenne Quizregeln, Darstellung und Speicherung. Halte die Auswertung unabhängig von der Oberfläche testbar.
- Verwende stabile Länder-IDs statt übersetzter Namen als Schlüssel. Halte Lerninhalte und UI-Texte getrennt.
- Plane lokale Lernrunden ohne Netzverbindung. Führe für lokale Funktionen keine Kontopflicht ein.
- Speichere keine geheimen Schlüssel im Client oder Repository.

## Abschluss

- Prüfe den Diff auf unbeabsichtigte Änderungen. Arbeite sparsam mit Credits. Prüfe bei kleinen Änderungen gezielt die betroffenen Stellen und nutze dafür nur relevante Tests, Typprüfung oder Lint. Bei gemeinsam genutzten Schnittstellen prüfe auch die betroffenen Verbraucher.
- Führe vollständige Testläufe und visuelle Vergleiche nur bei größeren Änderungen oder auf ausdrücklichen Wunsch durch. Vermeide unnötige Figma-Abrufe und wiederholte Screenshots.
- Ergänze bei geänderten Quizregeln Tests für typische Fälle und relevante Grenzen, etwa doppelte Eingaben oder die letzte Frage.
- Prüfe UI-Änderungen anhand von DESIGN.md. Unterscheide ausgeführte Tests von offenen Geräteprüfungen.
- Nenne knapp das Ergebnis, die Prüfungen und offene Punkte. Wiederhole keinen bereits gespeicherten Quellcode, außer auf Wunsch.
