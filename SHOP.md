# GeoKing-Shop einrichten

Der Avatar-Shop verwendet die vorhandenen Goldmünzen und funktioniert offline. Die Echtgeldpakete sind ohne Store-Konfiguration gesperrt. Die Webversion bietet keine Zahlungen an.

## Produkte für iOS und Android

In `app.json` die registrierten Werte für `ios.bundleIdentifier` und `android.package` eintragen. In App Store Connect sowie der Google Play Console die folgenden verbrauchbaren Einmalkäufe mit jeweils einer Einheit pro Kauf einrichten und die Preise festlegen. Der Shop lädt den Preis direkt vom jeweiligen Store.

| Produkt-ID | Gutschrift |
| --- | --- |
| `geoking_gold_100` | 100 Gold |
| `geoking_gold_500` | 500 Gold |
| `geoking_gold_1200` | 1.200 Gold |
| `geoking_hearts_1` | 1 Herz |
| `geoking_hearts_5` | 5 Herzen |

## Kaufprüfung und Test

1. Beide Stores für die [Kaufprüfung mit IAPKit](https://www.openiap.dev/docs/features/validation) konfigurieren. Nur den öffentlichen Schlüssel mit Präfix `openiap-kit_pk_` als `EXPO_PUBLIC_IAPKIT_PUBLISHABLE_KEY` in `.env.local` oder der Build-Umgebung setzen. Private Store-Zugangsdaten bleiben beim Prüfdienst.
2. Einen [nativen Expo-Build](https://docs.expo.dev/guides/in-app-purchases/) mit dem registrierten Plugin `expo-iap` erstellen. Expo Go reicht dafür nicht aus.
3. Mit Apple-Sandbox und Google-Play-Testkonten die angezeigten Preise, Bestätigung, Abbruch, ausstehende Zahlung und erfolgreichen Kauf prüfen. Bei vollen Herzen müssen alle gekauften Herzen im Vorrat landen.
4. Eine Unterbrechung zwischen Zahlung und Abschluss testen. Nach dem Neustart oder über „Store und offene Käufe prüfen“ darf derselbe Kauf nur einmal gutgeschrieben werden. Der [Kaufabschluss](https://www.openiap.dev/docs/lifecycle) erfolgt nach dem Speichern der Gutschrift und der Transaktions-ID.

## Grenzen vor der Veröffentlichung

Guthaben, Inventar und Transaktions-IDs liegen im lokalen Spielstand dieses Geräts. Alle Nutzer der Vorschau teilen ihn. Verbrauchte Käufe können nach Löschen der App-Daten oder Gerätewechsel verloren gehen. Für geräteübergreifende Wiederherstellung, Schutz vor manipulierten Spielständen und die Abwicklung von Rückerstattungen vor dem Livebetrieb eine kontogebundene serverseitige Buchführung ergänzen.
