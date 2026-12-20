# GeoKing – Gestaltung

## Alle sechs Kontinente im Dark Mode

Die Startansichten der sechs Flaggenpfade folgen [15 / Europa](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-139), [16 / Asien](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-404), [17 / Afrika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-669), [18 / Nordamerika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-934), [19 / Südamerika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1199) und [20 / Ozeanien](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1464) mit jeweils 390 × 844 logischen Einheiten. Die Werte in Figma zeigen einen Beispielstand. Die App verwendet den lokalen Spielstand und die Missionszahl des gewählten Pfads.

### Aufbau und Bedienung

- Die Kopfzeile ist bei normaler Schrift 60 hoch. Links öffnet GeoKing die Lernpfadauswahl. Rechts öffnen Flamme, Level und Herz die bisherigen Detailfenster. Die Symbole messen 22 für die Marke und 19 für die Statuswerte.
- Die Kontinentkarte beginnt bei (17, 76), misst 356 × 148 und hat Radius 21. Die ganze Karte öffnet die Kontinentauswahl als modales Popup (angelehnt an [Kontinentauswahl](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1729) mit dunklem Dialog, rundem Schließen-Button und farbigen Kontinentkarten samt jeweiligem Panorama-Ausschnitt, Missionsstand und Akzent-Rahmen für die aktive Auswahl). Der Balken misst 165 × 6 mit Radius 3 und zeigt den Anteil abgeschlossener Missionen.
- Rechts in der Karte zeigt das gemeinsame Panorama je nach Ausschnitt „Alpen & Burg“, „Fuji & Kirschblüten“, „Savanne & Akazien“, „Grand Canyon“, „Regenwald & Anden“ oder „Inselwelt“. Der horizontale Verlauf in der Kartenfarbe hat bei 0, 18, 48, 76 und 100 Prozent die Deckkraft 100, 97, 46, 0 und 0 Prozent. Der Rand ist 1 breit mit #FFFFFF24. Der Schatten hat 5 Versatz nach unten, 9 Weichzeichnung und die Farbe #03051047.
- Die erste Mission ist bei (195, 301) zentriert. Die Mittelpunkte folgen einer Sinuskurve mit Amplitude 82, sechs Stationen pro Periode und 98 Höhenabstand. Die Punkte dazwischen haben 3,6 Durchmesser.
- Europa zeigt Paris und die Windmühle über 44 Missionen. Die Schwierigkeit wechselt nach Mission 18 und 30. In Asien begleiten eine Pagode mit Kirschblüten und Bambus mit Laterne die 48 Missionen. Die Schwierigkeit wechselt nach Mission 12 und 28. In Afrika wechseln sich Pyramiden und eine Akazie mit Giraffen über 54 Missionen ab. Die Schwierigkeit wechselt nach Mission 11 und 29.
- Nordamerika zeigt die Skyline mit Hängebrücke und die Felsen mit Kaktus. Die 23 Missionen verteilen sich auf „Einfach“ (1–5), „Mittel“ (6–12) und „Schwer“ (13–23). Südamerika zeigt Inka-Ruinen in den Anden und Regenwald mit Tukan. Die 12 Missionen verteilen sich auf „Einfach“ (1–4), „Mittel“ (5–8) und „Schwer“ (9–12). Ozeanien zeigt ein Korallenriff mit Clownfisch und eine Insel mit Palmen. Die 14 Missionen verteilen sich auf „Einfach“ (1–3), „Mittel“ (4–8) und „Schwer“ (9–14). Vor jedem Schwierigkeitswechsel führt die gepunktete Linie bis kurz vor die nächste Überschrift.
- Die aktuelle Mission startet über die nummerierte Station mit Durchmesser 94, Außenring 92 und Kern 70. Erledigte Stationen sind wiederholbar, gesperrte bleiben inaktiv. Beide messen 60 mit einem Kern von 48 und tragen ihre Nummer außen.
- Die feste Navigation beginnt bei y = 770. Die vier gleich breiten Ziele verwenden 22 große Icons. Ein 50 × 3 großer Akzent markiert „Start“ am oberen Rand.

### Farbrollen

| Rolle | Europa | Asien | Afrika | Nordamerika | Südamerika | Ozeanien |
| --- | --- | --- | --- | --- | --- | --- |
| Hintergrund | #11132E | #20142B | #271B22 | #0E1A31 | #0C2327 | #0A2036 |
| Navigation und Trennlinie | #1E2041 und #343961 | #30203E und #343961 | #36252A und #343961 | #182941 und #343961 | #133134 und #343961 | #112F47 und #343961 |
| Haupttext und Nebenwerte | #FAF7FF und #B2B7E2 | #FAF7FF und #DDC1DC | #FAF7FF und #E2C7B4 | #FAF7FF und #BDCEEB | #FAF7FF und #B2D5CB | #FAF7FF und #BCD8E4 |
| Kontinentkarte und Kartentext | #37356D und #FFFFFF | #5F2F54 und #FFFFFF | #733926 und #FFFFFF | #243F66 und #FFFFFF | #195145 und #FFFFFF | #16486A und #FFFFFF |
| Aktive Mission, Fortschritt und gewählter Tab | #FFB27F | #FFA7C7 | #FFC268 | #86CBFF | #7CE1AB | #64E2DE |
| Offene Wegpunkte | #8182C9 | #AA7EAB | #AE8271 | #638EB9 | #62A895 | #629DBA |
| Abgeschlossen, Kern und Ring | #193B49 und #61EACA | #193B49 und #61EACA | #193B49 und #61EACA | #193B49 und #61EACA | #193B49 und #61EACA | #193B49 und #61EACA |
| Gesperrt, Kern und Ring | #22274C und #575C89 | #372443 und #755679 | #452D33 und #805D57 | #1B3453 und #466B99 | #163C3C und #437672 | #183954 und #3A718F |

### Schriften und Ressourcen

Alle drei Schriftfamilien werden lokal in Stärke 700 geladen. Space Grotesk wird für GeoKing (20), Kontinent (25 für Nordamerika, 26 für Südamerika, sonst 31), Missionsstand (15), aktive Nummer (25) und Navigation (12) verwendet. Inter (14) zeigt die Statuswerte. IBM Plex Mono kennzeichnet Schwierigkeit und XP (12) sowie außenstehende Missionsnummern (13).

Die Originale aus Figma liegen in `assets/design/europe`, `assets/design/asia`, `assets/design/africa`, `assets/design/north-america`, `assets/design/south-america` und `assets/design/oceania`. Alle sechs Pfade teilen sich das Panorama und fünf identische Icons aus dem Europa-Ordner. `src/journey/artwork.tsx` ordnet die SVGs den Icons und den einzelnen Ebenen der Illustrationen zu. Texte, Fortschritt und Bedienelemente bleiben eigenständige Komponenten.

### Varianten und Bildschirmgrößen

`src/journey/theme.ts` trennt die Farbrollen für Light und Dark Mode von den Akzenten und Grafiken der sechs Kontinente. Neue Varianten werden mit ihrer Pfad-ID und ihrem Modus registriert. Bis zur Freigabe einer Variante gilt das bisherige Layout mit `src/theme.ts`. Aktiv sind alle sechs Kontinente im Dark Mode.

Die Referenzmaße gelten innerhalb der sicheren Bildschirmbereiche. Kopfzeile und Navigation bleiben stehen, Karte und Pfad scrollen gemeinsam. Auf breiten Displays ist die Spalte zentriert und maximal 480 breit. Die Wegkurve und ihre Illustrationen skalieren mit der Spaltenbreite. Die Berührungsflächen bleiben mindestens 48 × 48 groß. Auf schmalen Displays rücken die Statuswerte zusammen.

## Lernrunde und Geräteprüfung

- Die Lernrunde verwendet weiter das helle Design. Flaggen behalten ihre Farben und Proportionen. Vier Antworten stehen im 2 × 2-Raster, lange Namen dürfen umbrechen.
- Die Auswahl wird sofort ausgewertet. Richtige und falsche Antworten erhalten ihre bisherigen Farben. Screenreader sollen die Auflösung ansagen, die Flaggenbeschreibung darf die Lösung vorher nicht verraten.
- Prüfe, dass schnelles Doppeltippen nur einmal wertet, „Weiter“ die nächste Frage öffnet und Wiederholungsfragen keine XP geben.
- Prüfe auf iOS und Android mit großer Schrift, VoiceOver und TalkBack die Lesereihenfolge, die sicheren Ränder und die Erreichbarkeit aller Stationen. Achte auf mindestens 4,5 zu 1 Kontrast für normalen Text und 3 zu 1 für wichtige Bedienelemente. Respektiere reduzierte Bewegung.
