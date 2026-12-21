# GeoKing – Gestaltung

## Willkommensscreen

[10 / Inselblick](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=82-297) ist der erste Bildschirm der App. Die Referenz misst 393 × 852. Die Systemleisten bleiben nativ. Das Inselmotiv reicht hinter die Statusleiste, die Aktionen halten Abstand zur unteren Safe Area.

- Der Ozeanien-Ausschnitt des gemeinsamen Panoramas beginnt bei y = −59 und geht bis y = 442 in #101522 über. Die Originalkrone aus `assets/design/welcome` misst 53 × 53 bei y = 285. Darunter steht GeoKing in Space Grotesk Bold mit Schriftgröße 66, Zeilenhöhe 74 und Laufweite −3.
- „Anmelden“ und „Als Gast fortfahren“ beginnen bei y = 606 und 676. Beide Schaltflächen messen 345 × 56 mit Radius 18. Die erste verwendet #FFB27F mit Text in #11132E, die zweite #FAF7FF mit 4 Prozent Deckkraft und einem Rand mit 22 Prozent Deckkraft. Die Beschriftung verwendet Space Grotesk Bold in Größe 17.
- Der Kontohinweis und „Registrieren“ verwenden Inter Regular und Bold in Größe 14. Anmeldung und Registrierung öffnen die jeweiligen Formulare mit dunklem Hintergrund, Krone und den Buttonfarben des Willkommensscreens. Gäste gelangen direkt zur Lernpfadauswahl. Erst beim Eintritt in die Lernpfadauswahl zählt der Besuch für die Flamme.
- Auf kurzen Bildschirmen wird das Panorama zugeschnitten. Bei Bedarf scrollt die Ansicht, damit alle Aktionen erreichbar bleiben.

## Themenauswahl

[09 / Themenauswahl](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=82-250) und [09 / Themenkarussell](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=103-62) verwenden bei 393 × 852 den Hintergrund #101522. Die Krone, Pfeile und vier Illustrationen liegen in `assets/design/topics`.

- Die Überschrift beginnt bei (24, 170) in Space Grotesk Bold mit Schriftgröße 43, Zeilenhöhe 46 und Laufweite −1,25. Die mittlere Karte beginnt bei (51, 312), misst 291 × 338 und hat Radius 26. Der Verlauf endet bei #192135. Die aktive Position ist unter der Karte mit einem goldenen Balken in #FFCA76 markiert.
- Pfeile, seitliche Karten und horizontales Wischen wechseln im Kreis zwischen Flaggen, Hauptstädten, Ländergrenzen und Wahrzeichen. Im Browser funktionieren auch die Pfeiltasten. Beim Wischen folgen die Karten dem Finger. Die mittlere Karte vergrößert sich beim Einrasten, die Positionsanzeige bewegt sich mit.
- Der Zurück-Pfeil und die Android-Zurück-Taste führen direkt zum Willkommensscreen mit dem Inselmotiv.
- Ein Tipp auf die mittlere Karte öffnet den gewählten Pfad. Beim Themenwechsel startet die Ansicht in Europa. Über die Marke im Pfad geht es zurück zum gewählten Thema. Für Hauptstädte, Ländergrenzen und Wahrzeichen gibt es bisher nur Pfadvorschauen mit gesperrten Stationen.
- Auf schmalen Geräten skalieren die Karten proportional. Auf kurzen Bildschirmen schrumpfen zuerst die Abstände, danach scrollt die Ansicht. Die Inhaltsbreite ist auf 480 begrenzt.

## Bewegung und Druckfeedback

- Beim Drücken verkleinern sich Schaltflächen auf 96 Prozent und federn beim Loslassen zurück. Ansichten und Flaggen blenden sich kurz ein. Die aktive Mission und der Pokal erscheinen mit einem kurzen Zoom. Bei reduzierter Bewegung entfallen die Übergänge und der Farbwechsel bleibt erhalten.

## Alle sechs Kontinente im Dark Mode

Die Startansichten der sechs Flaggenpfade folgen [15 / Europa](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-139), [16 / Asien](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-404), [17 / Afrika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-669), [18 / Nordamerika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-934), [19 / Südamerika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1199) und [20 / Ozeanien](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1464) mit jeweils 390 × 844 logischen Einheiten. Die Werte in Figma zeigen einen Beispielstand. Die App verwendet den lokalen Spielstand und die Missionszahl des gewählten Pfads.

### Aufbau und Bedienung

- Die Kopfzeile ist bei normaler Schrift 60 hoch. Links öffnet GeoKing die Lernpfadauswahl. Rechts öffnen Flamme, Level und Herz die bisherigen Detailfenster. Die Symbole messen 22 für die Marke und 19 für die Statuswerte.
- Die Kontinentkarte beginnt bei (17, 76), misst 356 × 148 und hat Radius 21. Die ganze Karte öffnet die [Kontinentauswahl](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1729) im Vollbild. Der Balken misst 165 × 6 mit Radius 3 und zeigt den Anteil abgeschlossener Missionen.
- Rechts in der Karte zeigt das gemeinsame Panorama je nach Ausschnitt „Alpen & Burg“, „Fuji & Kirschblüten“, „Savanne & Akazien“, „Grand Canyon“, „Regenwald & Anden“ oder „Inselwelt“. Die linke Hälfte verläuft von #202A3D zum Kontinentfarbton. Dieser liegt rechts über dem Panorama mit 100, 96, 66, 8, 0 und 0 Prozent Deckkraft bei 0, 14, 34, 63, 88 und 100 Prozent. Der Rand ist 1 breit mit #E3EDFF1F. Der Schatten hat 5 Versatz nach unten, 9 Weichzeichnung und die Farbe #03051047.
- In der Auswahl bleibt die Kopfzeile sichtbar. Darunter stehen „Kontinent wählen“ bei (21, 88) und der runde Zurück-Button bei (319, 82) mit Durchmesser 48. Die sechs Karten beginnen bei (19, 157), messen 352 × 95 mit Radius 17 und haben 14 Abstand. Der Bildausschnitt links ist 119 × 95 und geht bei 0, 54, 74, 92 und 100 Prozent mit 0, 0, 27, 88 und 100 Prozent Deckkraft in die Kartenfarbe über. Alle Karten zeigen den Namen und einen Pfeil. Screenreader erhalten zusätzlich Auswahlzustand und Fortschritt. Die Liste scrollt ohne untere Navigation.
- Die erste Mission ist bei (195, 301) zentriert. Die Mittelpunkte folgen einer Sinuskurve mit Amplitude 82, sechs Stationen pro Periode und 98 Höhenabstand. Die Punkte dazwischen haben 3,6 Durchmesser.
- Europa zeigt Paris und die Windmühle über 44 Missionen. Die Schwierigkeit wechselt nach Mission 18 und 30. In Asien begleiten eine Pagode mit Kirschblüten und Bambus mit Laterne die 48 Missionen. Die Schwierigkeit wechselt nach Mission 12 und 28. In Afrika wechseln sich Pyramiden und eine Akazie mit Giraffen über 54 Missionen ab. Die Schwierigkeit wechselt nach Mission 11 und 29.
- Nordamerika zeigt die Skyline mit Hängebrücke und die Felsen mit Kaktus. Die 23 Missionen verteilen sich auf „Einfach“ (1–5), „Mittel“ (6–12) und „Schwer“ (13–23). Südamerika zeigt Inka-Ruinen in den Anden und Regenwald mit Tukan. Die 12 Missionen verteilen sich auf „Einfach“ (1–4), „Mittel“ (5–8) und „Schwer“ (9–12). Ozeanien zeigt ein Korallenriff mit Clownfisch und eine Insel mit Palmen. Die 14 Missionen verteilen sich auf „Einfach“ (1–3), „Mittel“ (4–8) und „Schwer“ (9–14). Die ersten fünf Stationen bilden eine durchgehende Vorschau. Bei weniger als fünf einfachen Missionen erscheint die erste Abschnittsüberschrift, sobald „Mittel“ freigeschaltet ist.
- Die aktuelle Mission startet über die nummerierte Station mit Durchmesser 94, Außenring 92 und Kern 70. Erledigte Stationen sind wiederholbar, gesperrte bleiben inaktiv. Beide messen 60 mit einem Kern von 48 und tragen ihre Nummer außen.
- Die feste Navigation beginnt bei y = 770. Die vier gleich breiten Ziele verwenden 22 große Icons. Ein 50 × 3 großer Akzent markiert „Start“ am oberen Rand.

### Farbrollen

Alle sechs Pfade verwenden denselben Hintergrund (#101522), dieselbe Navigation (#181F2F mit Linie #30394E) und dieselben Textfarben (#F6F8FF, sekundär #B1BED4). Die Auswahlkarten verwenden #202A3D. Der Missionsstand ist #DEE5F3, die Balkenspur #C3CFE3 mit 23 Prozent Deckkraft.

| Kontinent | Karte und Hintergrund der aktiven Station | Akzent für aktive Station, Fortschritt und Start |
| --- | --- | --- |
| Europa | #393856 | #FFBB90 |
| Asien | #412E46 | #FFAFCC |
| Afrika | #45332C | #FFCA76 |
| Nordamerika | #283C56 | #93C6FF |
| Südamerika | #1D3E3D | #86DFB5 |
| Ozeanien | #1B3B4E | #76DFDF |

Erledigte Stationen haben einen Kern in #173633 und einen Ring in #76DFBE, gesperrte Stationen verwenden #273147 und #596883. Die Wegpunkte haben die Akzentfarbe mit 95 Prozent Deckkraft auf der zurückgelegten Strecke und #73839E mit 85 Prozent auf der offenen Strecke.

### Schriften und Ressourcen

Alle drei Schriftfamilien werden lokal in Stärke 700 geladen. Space Grotesk wird für GeoKing (20), Auswahltitel (28), Kartennamen in der Auswahl (20), Kontinent (25 für Nordamerika, 26 für Südamerika, sonst 31), Missionsstand (15), aktive Nummer (25) und Navigation (12) verwendet. Inter (14) zeigt die Statuswerte. IBM Plex Mono kennzeichnet Schwierigkeit und XP (12) sowie außenstehende Missionsnummern (13).

Die Originale aus Figma liegen in `assets/design/europe`, `assets/design/asia`, `assets/design/africa`, `assets/design/north-america`, `assets/design/south-america` und `assets/design/oceania`. Alle sechs Pfade teilen sich das Panorama und zehn identische Icons aus dem Europa-Ordner. Das Startsymbol ist je Kontinent unterschiedlich. Die Pfeile der Auswahl liegen in `assets/design/picker`. `src/journey/Panorama.tsx` verwendet getrennte Bildausschnitte und Verläufe für Pfad und Auswahl. `src/journey/artwork.tsx` ordnet die SVGs den Icons und den einzelnen Ebenen der Illustrationen zu. Texte, Fortschritt und Bedienelemente bleiben eigenständige Komponenten.

### Varianten und Bildschirmgrößen

`src/journey/theme.ts` trennt die Farbrollen für Light und Dark Mode von den Akzenten und Grafiken der sechs Kontinente. Neue Varianten werden mit ihrer Pfad-ID und ihrem Modus registriert. Bei einem Schriftladefehler bleibt das Pfadlayout mit Systemschrift erhalten. Aktiv sind alle sechs Kontinente im Dark Mode.

Die Referenzmaße gelten innerhalb der sicheren Bildschirmbereiche. Kopfzeile und Navigation bleiben stehen, Karte und Pfad scrollen gemeinsam. Auf breiten Displays ist die Spalte zentriert und maximal 480 breit. Die Wegkurve und ihre Illustrationen skalieren mit der Spaltenbreite. Die Berührungsflächen bleiben mindestens 48 × 48 groß. Auf schmalen Displays rücken die Statuswerte zusammen.

## Lernrunde und Geräteprüfung

- Die Lernrunde verwendet weiter das helle Design. Flaggen behalten ihre Farben und Proportionen. Vier Antworten stehen im 2 × 2-Raster, lange Namen dürfen umbrechen.
- Die Auswahl wird sofort ausgewertet. Richtige und falsche Antworten erhalten ihre bisherigen Farben. Screenreader sollen die Auflösung ansagen, die Flaggenbeschreibung darf die Lösung vorher nicht verraten.
- Prüfe, dass schnelles Doppeltippen nur einmal wertet, „Weiter“ die nächste Frage öffnet und Wiederholungsfragen keine XP geben.
- Prüfe auf iOS und Android mit großer Schrift, VoiceOver und TalkBack die Lesereihenfolge, die sicheren Ränder und die Erreichbarkeit aller Stationen. Achte auf mindestens 4,5 zu 1 Kontrast für normalen Text und 3 zu 1 für wichtige Bedienelemente. Respektiere reduzierte Bewegung.
