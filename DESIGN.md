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

- Beim Drücken verkleinern sich Schaltflächen auf 96 Prozent und federn beim Loslassen zurück. Ansichten blenden sich kurz ein. Die aktive Mission und der Pokal erscheinen mit einem kurzen Zoom. Bei reduzierter Bewegung entfallen die Übergänge und der Farbwechsel bleibt erhalten.

## Alle sechs Kontinente im Dark Mode

Die Startansichten der sechs Flaggenpfade folgen [15 / Europa](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-139), [16 / Asien](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-404), [17 / Afrika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-669), [18 / Nordamerika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-934), [19 / Südamerika](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1199) und [20 / Ozeanien](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1464) mit jeweils 390 × 844 logischen Einheiten. Die Werte in Figma zeigen einen Beispielstand. Die App verwendet den lokalen Spielstand und die Missionszahl des gewählten Pfads.

### Aufbau und Bedienung

- Die Kopfzeile ist bei normaler Schrift 60 hoch. Links öffnet GeoKing die Lernpfadauswahl. Rechts öffnen Flamme, Level, Münzen und Herzen die Detailfenster. Bei wenig Platz zeigt die Levelkrone nur die Zahl. Auf sehr schmalen Geräten bleibt die goldene Markenkrone ohne Schriftzug sichtbar.
- Die Kontinentkarte beginnt bei (17, 76), misst 356 × 148 und hat Radius 21. Kontinentname, Missionsstand und Fortschrittsbalken sind als Gruppe vertikal zentriert. Die ganze Karte öffnet die [Kontinentauswahl](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=30-1729) im Vollbild. Der Balken misst 165 × 6 mit Radius 3 und zeigt den Anteil abgeschlossener Missionen.
- Rechts in der Karte zeigt ein Scherenschnitt bei Tageslicht das jeweilige Kontinentmotiv „Alpen & Burg“, „Fuji & Kirschblüten“, „Savanne mit Elefant“, „Grand Canyon“, „Regenwald mit Wasserfall“ oder „Inselwelt“. Die Illustration ist rechts oben ausgerichtet und maximal 190 breit. Die linke Hälfte verläuft von #202A3D zum Kontinentfarbton. Dieser liegt rechts über dem Panorama mit 100, 96, 66, 8, 0 und 0 Prozent Deckkraft bei 0, 14, 34, 63, 88 und 100 Prozent. Der Rand ist 1 breit mit #E3EDFF1F. Der Schatten hat 5 Versatz nach unten, 9 Weichzeichnung und die Farbe #03051047.
- In der Auswahl bleibt die Kopfzeile sichtbar. Darunter stehen „Kontinent wählen“ bei (21, 88) und der runde Zurück-Button bei (319, 82) mit Durchmesser 48. Die sechs Karten beginnen bei (19, 157), messen 352 × 95 mit Radius 17 und haben 14 Abstand. Der Bildausschnitt links ist 119 × 95 und geht bei 0, 54, 74, 92 und 100 Prozent mit 0, 0, 27, 88 und 100 Prozent Deckkraft in die Kartenfarbe über. Alle Karten zeigen den Namen und einen Pfeil. Screenreader erhalten zusätzlich Auswahlzustand und Fortschritt. Die Liste scrollt ohne untere Navigation.
- Die erste Mission ist bei (195, 301) zentriert. Die Mittelpunkte folgen einer Sinuskurve mit Amplitude 82, sechs Stationen pro Periode und 98 Höhenabstand. Die Punkte dazwischen haben 3,6 Durchmesser.
- Europa zeigt auf 44 Missionen 15 unterschiedliche 3D-Miniaturen im Stil von Santorini und London aus Entwurf 2. Die Motive haben matte Oberflächen, abgerundete Kanten und dezente Farbakzente. In `assets/design/europe` liegt für jede vollständige Wegkurve ein transparentes Bildpaar. Die linke Bildhälfte erscheint rechts am Pfad, die rechte weiter unten links. Die Folge läuft über die Wechsel nach Mission 18 und 30 hinweg bis zum einzelnen isländischen Wasserfall weiter. Bei einer Spaltenbreite von 390 sind die Motive links 148 und rechts 166 Einheiten breit, der Wasserfall 150.
- Asien zeigt 16 verschiedene 3D-Miniaturen im selben Stil und in derselben Größe wie Europa. Acht transparente Bildpaare in `assets/design/asia` begleiten die 48 Missionen von Kyoto bis Bagan. Die drei Abschnitte zeigen 4, 5 und 7 Motive. Nach Mission 12 und 28 beginnt die Wegkurve wieder rechts, während die Motivfolge weiterläuft. Bagan nutzt am Ende die kompakte Größe des europäischen Wasserfalls.
- Afrika zeigt 18 unterschiedliche 3D-Miniaturen im Stil von Europa und Asien. Neun transparente Bildpaare in `assets/design/africa` begleiten die 54 Missionen von Gizeh bis Mauritius. Die Abschnitte zeigen 4, 6 und 8 Motive. Nach Mission 11 und 29 wechselt die Schwierigkeit und die Motivfolge läuft auf der rechten Seite weiter.
- Nordamerika zeigt acht verschiedene 3D-Miniaturen im Stil von Europa, Asien und Afrika. Vier transparente Bildpaare in `assets/design/north-america` begleiten die 23 Missionen von New York bis St. Lucia. Auf „Einfach“ (1–5) und „Mittel“ (6–12) entfallen jeweils zwei Motive, auf „Schwer“ (13–23) vier.
- Südamerika zeigt auf 12 Missionen vier 3D-Miniaturen aus zwei transparenten Bildpaaren in `assets/design/south-america`. Auf „Einfach“ (1–4) ist Rio de Janeiro zu sehen, auf „Mittel“ (5–8) Machu Picchu und Cartagena und auf „Schwer“ (9–12) der Salar de Uyuni. Nach Freischaltung von „Mittel“ steht Cartagena kompakt links über dem nächsten Abschnitt.
- Ozeanien zeigt fünf 3D-Miniaturen im Stil von Santorini und London mit matten Oberflächen und abgerundeten, türkisfarbenen Wassersockeln. In `assets/design/oceania` liegen zwei transparente Bildpaare und ein Einzelmotiv. „Einfach“ (1–3) zeigt den Hafen von Sydney, „Mittel“ (4–8) ein samoanisches Fale und die Felseninseln von Palau, „Schwer“ (9–14) Nan Madol und ein Korallenriff mit Clownfisch.
- Die ersten fünf Stationen bilden eine durchgehende Vorschau. Bei weniger als fünf einfachen Missionen erscheint die erste Abschnittsüberschrift, sobald „Mittel“ freigeschaltet ist.
- Die aktuelle Mission startet über die nummerierte Station mit Durchmesser 94, Außenring 92 und Kern 70. Erledigte Stationen sind wiederholbar, gesperrte bleiben inaktiv. Beide messen 60 mit einem Kern von 48 und tragen ihre Nummer außen.
- Die feste Navigation beginnt bei y = 770. Von links nach rechts stehen „Start“, „Missionen“, „Duell“, „Shop“ und „Konto“. Die fünf gleich breiten Ziele verwenden 22 große Icons. Ein 50 × 3 großer Akzent markiert den aktiven Tab am oberen Rand.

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

Alle drei Schriftfamilien werden lokal in Stärke 700 geladen. Space Grotesk wird für GeoKing (20), Auswahltitel (28), Kartennamen in der Auswahl (20), Kontinent (25 für Nordamerika, 26 für Südamerika, sonst 31), Missionsstand (15), aktive Nummer (25) und Navigation (12) verwendet. Inter (14) zeigt die Statuswerte. IBM Plex Mono kennzeichnet die Missionsbereiche an den Abschnittswechseln (12) sowie außenstehende Missionsnummern (13).

Jeder Kontinent hat seine eigene `daylight.png` in `assets/design/europe`, `assets/design/asia`, `assets/design/africa`, `assets/design/north-america`, `assets/design/south-america` oder `assets/design/oceania`. `src/journey/Panorama.tsx` verwendet die Motive auf dem Pfad, in der Kontinentauswahl und im Duell mit jeweils passendem Verlauf. Das gemeinsame Panorama `alps-castle.png` bleibt für den Willkommensscreen erhalten. `src/journey/artwork.tsx` ordnet den Pfaden die Motive, Icons und Miniaturen zu. Texte, Fortschritt und Bedienelemente bleiben eigenständige Komponenten.

### Varianten und Bildschirmgrößen

`src/journey/theme.ts` trennt die Farbrollen für Light und Dark Mode von den Akzenten und Grafiken der sechs Kontinente. Neue Varianten werden mit ihrer Pfad-ID und ihrem Modus registriert. Bei einem Schriftladefehler bleibt das Pfadlayout mit Systemschrift erhalten. Aktiv sind alle sechs Kontinente im Dark Mode.

Die Referenzmaße gelten innerhalb der sicheren Bildschirmbereiche. Kopfzeile und Navigation bleiben stehen, Karte und Pfad scrollen gemeinsam. Auf breiten Displays ist die Spalte zentriert und maximal 480 breit. Die Wegkurve und ihre Illustrationen skalieren mit der Spaltenbreite. Die Berührungsflächen bleiben mindestens 48 × 48 groß. Auf schmalen Displays rücken die Statuswerte zusammen.

## Tagesmissionen und Status

- [06 / Missionspass](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=177-715) nutzt die gemeinsame Kopf- und Fußleiste mit Münzen und Duell. Unter „Tagesmissionen“ zählt „Neu in“ bis zur lokalen Mitternacht. Bei 393 × 852 beginnt der Pass bei (20, 156) und misst 353 × 519 mit Radius 22. Die perforierte Karte verläuft von #2C3550 über #181F2F zu #1C263C. Bei längeren Aufgaben wächst sie mit dem Inhalt.
- Die drei täglich wechselnden Aufgaben aus dem Pool von 16 erhalten nummerierte Doppelringe. Abgeschlossene Stempel tragen einen Haken. Krone, Haken und Pokal stammen aus dem Figma-Frame und liegen in `assets/design/pass`. „Flaggenquiz starten“ öffnet bei ausstehendem Reiseziel die passende Station.
- Der dritte Stempel färbt den ganzen Pass bis Mitternacht gold. Über „Abholen“ werden die 5, 10 und 15 XP der Stempel gemeinsam als 30 XP zusammen mit 30 Münzen einmalig gutgeschrieben. Die Münzen fliegen geräuschlos zur Guthabenanzeige. Bei reduzierter Bewegung wechselt nur der Status auf „Abgeholt“. Der Pass bleibt nach der Abholung und nach einem Neustart gold.
- Der Zähler für die Lernzeit läuft im Vordergrund bei offenen Fragen im Einzelspiel. Er pausiert nach der Auswahl. Die Tageswerte beginnen um Mitternacht neu. Der gesamte Lernfortschritt bleibt erhalten.
- Die Statusfenster verwenden die Symbole der Kopfzeile, eine abgedunkelte Umgebung und eine abgerundete Karte mit farbigem Verlauf. Die Schaltfläche „Schließen“ bleibt beim Scrollen sichtbar.
- Orange markiert die Besuchstage im Flammenkalender. Ein violetter Ring zeigt den Fortschritt im aktuellen Level. Die Herzen erscheinen in Korallrot mit einem Countdown, solange Herzen fehlen.

## Münzen

- Die goldene Kronenmünze in der Kopfzeile öffnet den genauen Kontostand. Das Guthaben startet bei null, gilt für alle Kontinente und wird mit dem Spielstand lokal gespeichert.
- Jede abgeschlossene Mission im Lernpfad bringt 10 Münzen, auch beim erneuten Spielen. Die Gutschrift erfolgt bei der letzten Antwort einschließlich möglicher Wiederholungsfragen. Das Ergebnis zeigt den Verdienst neben den XP. Abbrüche vor dem Abschluss und Duelle bringen keine Münzen.

## Flaggenduell

- Zwei Personen spielen lokal an einem Gerät. Die Startseite zeigt das Profil und einen Gast in zwei farblich getrennten Karten mit editierbaren Namen. Die Panoramakarte öffnet die Kontinentauswahl.
- Jede Person beantwortet fünf Fragen mit derselben Verteilung der Schwierigkeitsstufen. Alle zehn Flaggen sind verschieden. Die Übergabe blendet den Kartenstapel aus, bis die zweite Person bereit ist.
- Jede richtige Antwort gibt einen Duellpunkt. Das Ergebnis zeigt beide Punktzahlen, Sieg oder Gleichstand und die Option zur Revanche. Ein Duell verändert weder XP und Herzen noch Missionen oder Abzeichen.

## Shop

- „Avatar“, „Gold“ und „Herzen“ teilen sich eine feste Auswahlleiste unter dem Titel und dem Goldstand. Gold entspricht den bisherigen Missionsmünzen.
- Der Avatar zeigt den ausgewählten Pixelbegleiter in der Vorschau. Die Sammlung darunter hat drei Spalten, unter 360 Punkten zwei. Die Auswahl bringt die Vorschau wieder ins Bild. Ein Kauf zeigt vor der Bestätigung den Restbetrag und rüstet den Begleiter direkt aus. Wechseln und Ablegen sind kostenlos.
- Gold und Herzen verwenden die Symbole und Farben der Statusleiste. Die Paketzeilen zeigen den lokalisierten Store-Preis oder „Nicht verfügbar“. Jeder Echtgeldkauf erfordert eine Bestätigung. Überzählige Herzen bleiben im Vorrat und können im Shop oder im Herz-Popup einzeln eingesetzt werden.

## Konto und Avatar

- „Mein Profil“ folgt dem Figma-Frame „01 / Medaillen“ (168:376, 393 × 852). Die Kopfzeile und die Akzentfarbe kommen vom aktiven Kontinent. In der Navigation ist „Konto“ hervorgehoben.
- Die Spielerkarte hat 20 Punkte Seitenabstand, 22 Punkte Eckenradius und einen Verlauf von #2E3453 zu #181F2F. Das freigestellte Pixelporträt ragt oben über die Karte und endet an der Schaltfläche „Avatar bearbeiten“. Links stehen Level, Gesamt-XP und der Fortschritt bis zum nächsten Level.
- Im Profil und im Editor blinzeln die offenen Augen alle sieben Sekunden. Bei reduzierter Bewegung und im Hintergrund pausiert das Blinzeln.
- „Meine Abzeichen“ zeigt die letzten drei erreichten Abzeichen, das neueste links. Eine höhere Stufe rückt die Reihe wieder nach vorn. Ohne Medaille erscheint ein Hinweis zur ersten Quizrunde.
- „Alle ansehen“ zeigt nur die sechs Medaillen im Raster, jeweils in der höchsten erreichten Stufe. Gesperrte Medaillen erscheinen in Graublau. Antippen öffnet die Anforderungen und den eigenen Fortschritt.
- Für Bronze, Silber und Gold zählen bei „Flammen“ 10/30/100 Besuchstage in Folge, bei „Quizprofi“ 1/25/100 abgeschlossene Runden und bei „Fehlerfrei“ 1/10/50 perfekte Runden. Wiederholungen zählen für beide Rundenabzeichen.
- „Aufsteiger“ belohnt 3/30/150 verschiedene Missionen, „Entdecker“ die erste abgeschlossene Mission auf 2/4/6 Kontinenten und „XP-Profi“ 100/500/2000 XP.
- „Nächste Ziele“ zeigt bis zu drei Ziele mit dem höchsten prozentualen Fortschritt. Bei Flammen zählt für das nächste Ziel die laufende Serie, für verdiente Stufen der Rekord. Zielwerte verwenden IBM Plex Mono Bold.
- Die große Vorschau und die sechs Symbole für Aussehen, Gesicht, Frisur, Kopfbedeckung, Brillen und Bärte bleiben beim Scrollen sichtbar. Nur im Reiter „Frisur“ zeigen alle Vorschauen die Haare ohne Kopfbedeckung. Die gewählte Kopfbedeckung bleibt gespeichert.
- Im Editor stehen die Porträts auf Hellgrau (#E5E9F0). Gesichtsausdrücke kombinieren Mund, Blick und Brauen. Die Bärte verwenden fünf Farbstufen für Kontur, Schatten und einzelne Haarsträhnen. Farben erscheinen als Farbfelder, die übrigen Optionen als Bildausschnitte des aktuellen Entwurfs. Die Auswahl trägt die Akzentfarbe des Kontinents. Alle Bedienelemente haben deutsche Screenreader-Beschriftungen.
- Die elf Auswahlen enthalten insgesamt 164 Optionen. Je 13 gibt es für Frisur, Kopfbedeckung, Hautfarbe, Wangen und Oberteil, je 16 für Augenfarbe, Brille, Rahmenfarbe, Bart und Bartfarbe sowie 19 für den Gesichtsausdruck.
- Die Hauttöne entstehen durch Mischen der drei Originalporträts. Für die neuen Frisuren zeigen separate Seitensträhnen, wie das Haar unter einer Kopfbedeckung fällt. Krone, Stirnband und Kopfhörer lassen die ganze Frisur sichtbar.
- Die Ebenen aus `assets/avatar` und die neuen Gesichtsmerkmale teilen ein Raster von 336 × 336. Die Brille liegt über den Lidern. Nur die große Vorschau blinzelt im Editor. Der Haken speichert lokal, das Kreuz verwirft den Entwurf.

## Lernrunde und Geräteprüfung

- [04 / Kartenstapel](https://www.figma.com/design/sw6qMQTcrbnsn143wgYnZU/Untitled?node-id=117-330) verwendet bei 393 × 852 den dunklen Hintergrund #101522. Fortschritt und XP sind goldfarben (#FFCC86). Der Zurück-Pfeil führt zum Lernpfad, das Herz öffnet die Herzdetails.
- Hinter der 224 × 175 großen Vorderkarte liegen zwei um jeweils 11 Grad gedrehte Karten. Die Flagge passt proportional in 192 × 120. Unter der Frage stehen vier Antworten im 2 × 2-Raster mit A bis D in IBM Plex Mono Bold und Ländernamen in Space Grotesk Bold. Lange Namen dürfen umbrechen.
- Nach der Auswahl bleibt die Flagge sichtbar. Nur die Antwortfelder wechseln die Farbe. Erst bei „Weiter“ schiebt sich die bisherige Karte in 420 ms hinter den Stapel, während die nächste Flagge nach vorn kommt. Alle Karten behalten ihre Größe. Bei reduzierter Bewegung wechselt die Karte sofort.
- Die Auswahl wird sofort ausgewertet. Richtige und falsche Antworten erhalten ihre bisherigen Farben. Screenreader sollen die Auflösung ansagen, die Flaggenbeschreibung darf die Lösung vorher nicht verraten.
- Prüfe, dass schnelles Doppeltippen nur einmal wertet, „Weiter“ die nächste Frage öffnet und Wiederholungsfragen keine XP geben.
- Prüfe auf iOS und Android mit großer Schrift, VoiceOver und TalkBack die Lesereihenfolge, die sicheren Ränder und die Erreichbarkeit aller Stationen. Achte auf mindestens 4,5 zu 1 Kontrast für normalen Text und 3 zu 1 für wichtige Bedienelemente. Respektiere reduzierte Bewegung.
