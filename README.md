# Phil Fit – Haltung & Kraft (PWA fürs iPhone)

Fitness-Web-App ohne Server und ohne Konto. Alle Daten und Fotos bleiben auf dem iPhone (IndexedDB).

## Dateistruktur

```
phil-fit/
├── index.html              Grundgerüst
├── manifest.webmanifest    App-Name, Icons, Vollbild
├── sw.js                   Service Worker (offline)
├── css/style.css           Design und Themes
├── icons/                  App-Icons
└── js/
    ├── app.js              Navigation und alle Bildschirme
    ├── workout.js          Geführtes Training, Boss-Kampf, Einstufungstest
    ├── plan.js             12-Wochen-Plan, Schmerz-Ersatz, Steigerung
    ├── state.js            Zustand, Streak, Punkte, Level, Quests, Abzeichen
    ├── camera.js           Kamera, Selbstauslöser, Kompression, Zeitraffer
    ├── figures.js          Animierte Strichfiguren (SVG)
    ├── charts.js           Diagramme
    ├── audio.js            Töne, Sprachansage, Wake Lock
    ├── db.js               IndexedDB
    └── data/
        ├── exercises.js    64 Übungen + Steigerungsleitern
        ├── coach.js        127 Coach-Sprüche, Coach-Avatar
        └── content.js      Tipps, Ernährung, Quests, Abzeichen, Einrichtung
```

## Hosten mit GitHub Pages (kostenlos, HTTPS)

HTTPS ist Pflicht, sonst gehen Kamera, Service Worker und Installation nicht.

1. Auf github.com ein Konto anlegen.
2. Oben rechts „+" → „New repository", Name z. B. `phil-fit`, „Public", „Create repository".
3. „uploading an existing file" anklicken und **den Inhalt** des Ordners `phil-fit` hochladen (index.html muss ganz oben liegen, nicht in einem Unterordner). „Commit changes".
4. Im Repository: „Settings" → „Pages" → Source „Deploy from a branch", Branch `main`, Ordner `/ (root)` → „Save".
5. Nach 1–2 Minuten ist die App erreichbar unter `https://DEINNAME.github.io/phil-fit/`.

Alternative: Netlify Drop (app.netlify.com/drop) – Ordner ins Browserfenster ziehen, fertig.

**Updates:** Nach Änderungen in `sw.js` die Zeile `VERSION = 'phil-fit-v1'` hochzählen (v2, v3 …), sonst zeigt das iPhone die alte Version.

## Auf dem iPhone installieren

1. Adresse in **Safari** öffnen.
2. Teilen-Symbol → „Zum Home-Bildschirm" → „Hinzufügen".
3. Ab jetzt nur noch über das Icon öffnen.
4. In der App unter **Mehr → iPhone einrichten** steht die Anleitung für Wecker 6:30 + Kurzbefehle-Automation.

Wichtig: Safari und die Home-Bildschirm-App haben getrennte Speicher. Wenn die Automation nur Safari öffnen kann, nutze überall dieselbe Variante oder übertrage Daten per Export/Import.

## Annahmen

- Training an 7 Tagen: Mo–Fr Kraft & Haltung (15–20 Min), Sa + So Mobility & Dehnen (ca. 12 Min). Freitag ist Boss-Tag.
- Am Wochenende gelten dieselben Regeln: Zeitfenster 6:30–7:00, Foto-Pflicht, ein ausgefallener Tag bricht den Streak.
- Ausrichtung auf ein nach vorn gekipptes Becken: Becken aufrichten im Aufwärmen, Hüftbeuger jeden Tag dehnen, Po und Bauch kräftigen, Superman nicht mehr in der Steigerung.
- Start vor 6:30 zählt ebenfalls als pünktlich. Ab 7:01 halbe Punkte.
- Das allererste Training ist der Einstufungstest (auch wenn du mitten in der Woche startest).
- Das Foto muss am selben Tag gemacht werden, sonst verfällt das Training.
- Ab Schmerzwert 5 wird eine Übung, die diesen Bereich belastet, gegen eine sanftere getauscht. Ab 8 schlägt die App Mobilisation vor (zählt dann als Training).
- Gesprochenes Lob nach jedem Training und Strafen beim Öffnen der App (iPhone-Stimme). Je 1000 Kombinationen pro Stufe, kein Spruch kommt doppelt.
- Steigerung: ab 15 Wdh. bzw. 45 s kommt die nächste Variante. Woche 4, 8, 12 sind leichter (75 %).
- Nach Woche 12 läuft Phase 3 weiter.

## Hinweis

Die App ersetzt keine ärztliche Beratung. Bei anhaltenden Schmerzen bitte Arzt oder Physiotherapie.
