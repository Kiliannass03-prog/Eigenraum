# Eigenraum – Dein Leben. Deine Kontrolle.
**Version 0.3.0 · funktionsfähiger, lokaler Entwicklungsprototyp · 22.12.2026**

Eigenraum ist eine plattformübergreifende Progressive Web App (PWA) für ein öffentliches Publikum. Sie ist noch nicht veröffentlicht und vor einer öffentlichen Freigabe auf realen Geräten sowie durch eine unabhängige Sicherheitsprüfung zu testen. Eigenraum ist ein vorläufiger Projektname, kein geprüfter Markenname.

## Auf dem iPhone öffnen

Nach der Freischaltung von GitHub Pages [Eigenraum in Safari starten](https://kiliannass03-prog.github.io/Eigenraum/). Über das Teilen-Menü lässt sich die App zum Home-Bildschirm hinzufügen. Für den ersten Test Beispieldaten verwenden. Sicherungen und Kontaktkarten gehören nicht in dieses öffentliche Repository.

## Schnellstart am Computer

1. ZIP entpacken und in den Ordner `Eigenraum` wechseln.
2. Mit Python 3 einen lokalen Server starten:

   ```bash
   python3 -m http.server 8080
   ```

3. Im Browser `http://localhost:8080` öffnen. Einen sicheren Tresor mit mindestens zwölf Zeichen Passwort anlegen. Ein starkes, einzigartiges Passwort wird empfohlen.
4. Über Einstellungen eine verschlüsselte Sicherungsdatei exportieren.

Die separate HTML-Datei (wenn vorhanden) kann ohne Server in einem Browser getestet werden, sofern dessen Sicherheitskontext und lokaler Speicher dies zulassen. Ein Vorschaufenster oder Datei-Viewer unterstützt nicht immer JavaScript, Web Crypto und persistenten Speicher.

## iPhone, Android und Computer

Zur Bereitstellung des vollständigen PWA-Projekts alle Dateien des Ordners (außer Tests und README) unverändert auf einen **statischen HTTPS-Webserver ohne Analytics und Drittanbieter-Skripte** laden. Die PWA enthält Manifest, Icons und Service Worker. Je nach Gerät und Browser lässt sie sich über die Browser-Installationsfunktion bzw. „Zum Home-Bildschirm“ hinzufügen und nach dem Laden des App-Caches offline nutzen. Es wird keine Backend-API benötigt. Desktop-, Android- und iOS-Browser müssen noch auf realen Geräten getestet werden. Ein App-Store-Paket ist noch nicht erstellt.

Der Webserver sieht normale technische Zugriffe für das Ausliefern der App (z. B. IP-Adresse). Die App sendet keine Profile, Aufgaben, Fragen, Buchungen oder anderen Tresorinhalte an ihn. Für höchste Unabhängigkeit die App lokal betreiben.

## Funktionsumfang

- Übersicht mit fälligen Aufgaben, laufenden Zielen und Fähigkeiten
- Profil mit freiwilligen Angaben
- Aufgaben mit Lebensbereich, Datum, Priorität und Erledigt-Status
- Ziele mit Fortschritt und Beschreibung
- Fähigkeiten mit Erfahrungsstand und freiwilliger Kennzeichnung als anbietbar
- Notizen (z. B. Rezepte, Ideen, berufliche Erinnerungen)
- Manuelle Einnahmen- und Ausgabenliste mit Summen
- Kontrollierter Kontaktkartenexport mit Vorschau und Bestätigung; die Datei wird nicht automatisch gesendet
- Privates Geräteinventar; keine Smart-Home-Steuerung
- Erweiterter lokaler Kompass mit nachvollziehbarer Priorisierung nach Frist, Wichtigkeit und Zielbezug.
- Explizite Zuordnung von Aufgaben zu Zielen sowie automatische Stichwort-Vorschläge aus Fähigkeiten, Notizen, Aufgaben und freiwilligen Profilangaben.
- Änderbare Aufgabenentwürfe aus Zielen: Anlegen erst nach Klick auf Speichern. Keine selbstständige Änderung von Daten.
- Suche mit Trefferbegründungen und verlinkten Quellen, gespeicherte Rezepte, freiwillig anbietbare Fähigkeiten, Finanzsumme; kein generatives KI-Modell. Fragen und Ergebnisse werden nicht dauerhaft gespeichert.
- Verschlüsselter Tresor, automatische Sperre nach 10 Minuten ohne Interaktion, Export/Import verschlüsselter Sicherungen und bewusstes Löschen

## Neu in Version 0.3: Gesprächsmodus

- Chatverlauf mit lokalem Sitzungskontext. Die letzten 24 Nachrichten bleiben bis zum Sperren, Neuladen oder Löschen des Verlaufs im flüchtigen Arbeitsspeicher.
- Rückfragen zu Suchergebnissen, z. B. „Suche BWL“, „Zeig mir das erste“, „Mach daraus eine Aufgabe“. Die Bezugsnummern gelten für die zuletzt angezeigte Ergebnisliste.
- Dialoge zum Entwerfen von Aufgaben, Zielen und Notizen, mit Rückfragen bei fehlenden Angaben. Beispielsweise „Erinnere mich morgen daran, Material zu bestellen“, „Mein Ziel ist Meister werden“, „Notiere mir: Rezeptidee Nudeln“.
- Relative und eindeutige absolute Datumsangaben (heute, morgen, übermorgen, am Freitag, in 2 Tagen, YYYY-MM-DD oder TT.MM.JJJJ), Tages- und Wochenübersichten. Zeitangaben basieren auf dem Gerät. Es gibt keine Hintergrund- oder Push-Benachrichtigungen.
- Vorschläge „wichtig“, „ohne Termin“, „Titel: ...“ können den vorhandenen Entwurf konkretisieren. Das Anlegen im Tresor erfolgt erst nach dem Klick auf „Prüfen und speichern“ und die ausdrückliche Bestätigung im Eingabeformular. Entwürfe können verworfen werden.
- Weiterhin keine externe KI, keine automatische Datenweitergabe, keine eigenmächtigen Handlungen. Der Gesprächsmodus ist ein regelbasierter Dialog- und Suchassistent, kein generatives Modell. Er kann ungewöhnliche Formulierungen missverstehen; alle Einträge vor dem Speichern prüfen.

## Datenschutz und Grenzen

- Kein Login-Server, keine Cloud-Synchronisierung, keine Analytics, keine Drittanbieter-Ressourcen.
- Die App verschlüsselt den Tresor per Web Crypto mit AES-256-GCM. Jeder Schreibvorgang verwendet eine neue kryptografisch zufällige 96-Bit-IV. Die Schlüsselableitung erfolgt über PBKDF2-SHA-256 (600.000 Iterationen) mit zufälligem 128-Bit-Salt. Das Passwort selbst wird nicht gespeichert.
- Der verschlüsselte Datensatz liegt im lokalen Browser-Speicher. Entschlüsselte Inhalte und der Schlüssel befinden sich während der Benutzung im Prozessspeicher, nicht dauerhaft im Tresor. Eine Sperre entfernt den sichtbaren Inhalt und die gehaltenen Schlüsselreferenzen, ist aber keine Garantie für physische Speicherbereinigung.
- Wer das entsperrte Gerät kontrolliert, Schadsoftware besitzt oder kompromittierte Browser-Erweiterungen einsetzt, kann möglicherweise Zugang erhalten. Die Sicherheit hängt auch von Passwort, Browser, Betriebssystem und unverändert vertrauenswürdig ausgelieferter App ab. Der Quellcode ist noch nicht unabhängig sicherheitsgeprüft.
- Browser können lokale Daten entfernen; kein Passwort-Reset möglich. Regelmäßig eine verschlüsselte Sicherung erstellen. Der Speicher unterscheidet sich nach Browser, Profil und Webadresse, und wird nicht automatisch zwischen Geräten übertragen.
- Eine Kontaktkarte ist absichtlich unverschlüsseltes JSON und enthält nur die ausgewählten, vorhandenen Angaben. Ein Download ist keine Netzwerkübermittlung. Bei Weitergabe verlässt die Karte den privaten Tresor. Kopien außerhalb der App kann die App nicht widerrufen oder löschen.
- Kein automatischer Daten- oder Gerätezugriff. Kein echter Dienstleistungsmarktplatz. Grenzen der Plattform: zuverlässige Wecker, Push-Benachrichtigungen bei geschlossener App, Hintergrundaufgaben, lokale KI-Modelle und native Integrationen erfordern spätere Entwicklung.
- Aktualisierung und Mehrfensternutzung: Ein neuer gespeicherter Stand aus einem anderen Fenster führt zur Konfliktwarnung; keine automatische Zusammenführung. Nur einen Tresor in einem Fenster bearbeiten.

## Weiterentwicklung vor öffentlichem Start

1. Echte Browser- und Gerätetests (Safari/iOS, Chrome/Android, Edge/Windows, Safari/macOS); Tastatur- und Screenreader-Tests.
2. Abgesicherte Update-Auslieferung, unabhängige Kryptografie-/Sicherheitsprüfung, Schutz gegen Missbrauch und Dateiformat-Migrationen.
3. Native Shells bzw. signierte Pakete, lokale Geräteintegrationen und zuverlässige Erinnerungen; lokale KI nach Gerätefähigkeit. Keine externen KI-Dienste ohne Änderung des Produktgrundsatzes.
4. Freiwillige, dezentrale Vernetzung: kleine, gezielt freigegebene Angebote, sichere Identitäten und Nachrichten, Widerruf eigener Veröffentlichungen, Missbrauchsschutz, keine vollständigen Profile.
5. Veröffentlichungsprozess, rechtliche und markenrechtliche Prüfung, Datenschutzinformationen, öffentliche Dokumentation und Support.

## Test

```bash
node tests/core-test.cjs
```

Die Version 0.3 nutzt dasselbe verschlüsselte Tresorformat wie die Versionen 0.1 und 0.2. Neu ist ein optionaler Zielbezug für Aufgaben. Alte Sicherungen können über die Importfunktion geöffnet werden. Bei einer neuen Datei oder Webadresse kann es nötig sein, die Sicherung aus Version 0.1 zu importieren.

Der automatisierte Node-Test verwendet die echte Web-Crypto-Implementierung, prüft verschlüsseltes Speichern, Entschlüsselung, falsches Passwort, Manipulation, Freigabeauswahl, Finanzberechnung, Suche, HTML-Erzeugung und Speicher-Konflikte. Er simuliert den DOM und ersetzt keinen Browser-End-to-End-Test.

Version 0.2 ergänzt automatisierte Tests für nachvollziehbare Vorschläge, Verknüpfungen, unveränderte Daten während der Auswertung, Aufgabenentwürfe ohne automatische Speicherung und sicheres Escaping. Die Browser-Testautomatisierung war in der Entwicklungsumgebung nicht ausführbar, da die Browser-Binärdatei fehlte. Ein echter Gerätetest bleibt offen.

Optionaler Browser-End-to-End-Test: Playwright mit installiertem Chromium bereitstellen, den lokalen Server aus dem Projektordner auf Port 8765 starten und `node tests/browser-test.cjs` ausführen. Optional `CHROMIUM_PATH` auf das Browserprogramm setzen.

### Perspektive für ein echtes lokales Sprachmodell

Ein generatives Modell soll erst integriert werden, wenn ein geeigneter lokaler Inferenz-Runner für die jeweilige Plattform verfügbar und verifiziert ist. Geplante Architektur: native lokale Laufzeit (je nach Gerät), optional herunterladbares bzw. gebündeltes und lizenziertes Modell, keine Übermittlung von Prompt oder Profil an Server, klar abgetrennte Vorschlags-Schnittstelle mit streng validierten Aktionen. Das Modell darf niemals direkt in den Tresor schreiben oder Geräte bzw. externe Dienste aufrufen. Das aktuelle PWA-Projekt enthält noch **keine Modellgewichte und keinen Inferenz-Runner**. Alternativ bleibt der jetzige lokale Regelassistent als ressourcenschonender Modus verfügbar.

Version 0.3 erweitert die automatisierten Tests um Dialogbezug, Datumsinterpretation (inklusive Jahreswechsel und Schaltjahr), Entwürfe, deren Abbruch sowie explizites verschlüsseltes Speichern durch den Formularhandler und Verwerfen des Dialogzustands beim Sperren. Die Tests simulieren den DOM. Browser-E2E- und reale Gerätetests bleiben offen.
