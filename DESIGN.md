# GeoKing – Designentwurf

Dieser erste Entwurf dient als Ausgangspunkt für Prototypen. Farbpalette, Typografie und Markenmotiv sind noch offen. Prüfe sie zuerst an einer Lernrunde auf iOS und Android.

## Gestaltung

Die aktuelle Frage steht im Mittelpunkt. Große Flaggen, klare Schrift und ruhige Flächen lassen Länder gut vergleichen. Eine kleine goldene Krone markiert persönliche Meilensteine. Während der Frage bleibt die Fläche für den Lerninhalt frei.

## Farbrollen

Verwende die Rollennamen zentral im Theme. Die Hexwerte sind Startwerte für den hellen Modus.

| Rolle | Wert | Verwendung |
| --- | --- | --- |
| background | #F7F9FC | Hintergrund |
| surface | #FFFFFF | Karten und Antwortflächen |
| text | #15213B | Überschriften und Fließtext |
| muted | #526078 | Ergänzende Hinweise |
| primary | #4361EE | Hauptaktion mit weißer Schrift |
| outline | #727F98 | Umriss interaktiver Flächen |
| success | #116B49 | Text und Haken bei richtiger Antwort |
| error | #B42335 | Text und Symbol bei falscher Antwort |
| reward | #FFBE0B | Krone und Belohnungen mit dunkler Schrift |

Prüfe vor Freigabe den tatsächlichen Kontrast für normalen Text mit mindestens 4,5 zu 1 und für wichtige grafische Bedienelemente mit mindestens 3 zu 1. Definiere für den Dunkelmodus eigene Werte je Rolle. Flaggen behalten ihre Originalfarben und Proportionen.

## Maße und Schrift

- Nutze logische Einheiten und ein Abstandsraster von 4, 8, 12, 16, 24 und 32. Beginne mit 20 Seitenabstand und 12 Abstand zwischen Antworten.
- Verwende die Systemschrift mit skalierbaren Größen. Seitentitel 28 fett, Frage 22 halbfett, Antworten 17 halbfett, Hinweise 15 regulär.
- Plane mindestens 48 × 48 für Berührungsflächen und 56 Mindesthöhe für Antwortzeilen. Radius 16 für Karten und 12 für Buttons.
- Respektiere die sicheren Bildschirmbereiche. Lass lange Ländernamen umbrechen und bei großer Schrift den Inhalt scrollen.

## Erste Lernrunde

1. **Start** zeigt das Lernziel, den bisherigen Fortschritt und die Hauptaktion „Runde starten“.
2. **Frage** zeigt „Frage 3 von 10“, die Frage „Zu welchem Land gehört diese Flagge?“, eine zentrierte Flagge und vier gleich gestaltete Antworten untereinander.
3. **Auswahl** markiert eine Antwort mit Umriss und Auswahlzeichen. Bis zum Tippen auf „Prüfen“ bleibt die Auswahl änderbar. Ohne Auswahl ist „Prüfen“ deaktiviert.
4. **Auflösung** sperrt die Antworten. Bei einem Fehler erscheint zum Beispiel „Leider falsch. Das ist die Flagge von Ghana.“ Markiere auch die richtige Zeile. „Weiter“ führt zur nächsten Frage.
5. **Ergebnis** zeigt „8 von 10 richtig“ und bietet „Fehler wiederholen“ an. Bei einer fehlerfreien Runde erscheint „Neue Runde“.

## Prüfung am Gerät

- Bleibt „Demokratische Republik Kongo“ auf einem kleinen Display mit großer Schrift vollständig lesbar?
- Sind Auswahl und Ergebnis ohne Farbe verständlich? Kündigen VoiceOver und TalkBack das Ergebnis an?
- Beschreibe Flaggen vor der Auflösung neutral, etwa „Drei waagerechte Streifen in Rot, Gelb und Grün mit schwarzem Stern in der Mitte“. Verrate die Lösung auch im zugänglichen Namen nicht.
- Halte Übergänge kurz, etwa 150 bis 220 ms. Bei reduzierter Bewegung entfallen räumliche Animationen. Ton und Vibration bleiben optional.
- Prüfe, dass schnelles Doppeltippen nur einmal wertet und die nächste Frage erst nach „Weiter“ erscheint.
