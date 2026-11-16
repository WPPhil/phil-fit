/* =========================================================
   coach.js – Coach Kalle: trockener, frecher Humor
   Regel: Sprüche gehen um Faulheit und Ausreden,
   niemals um den Körper.
   late / missed sind in 5 Stufen sortiert (1 = mild, 5 = scharf).
   ========================================================= */

export const COACH_NAME = 'Coach Kalle';

export const LINES = {
  greet: [
    'Guten Morgen. Die Matte hat schon nach dir gefragt.',
    'Aufstehen ist der schwerste Satz des Tages. Den hast du schon.',
    'Kaffee später. Erst ich.',
    'Heute sind es nur ein paar Minuten. Das schafft sogar dein innerer Schweinehund.',
    'Du bist wach. Ich bin beeindruckt. Weiter so.',
    'Morgens um halb sieben ist die Welt noch ehrlich. Zeig ihr was.',
    'Ich hab die Übungen schon warm gemacht. Du musst nur noch kommen.',
    'Ein Tag mehr auf dem Konto. Lass uns einzahlen.',
    'Kein Publikum, kein Druck, nur du und der Teppich.',
    'Der Wecker hat seinen Job gemacht. Jetzt du.',
  ],
  countdown: [
    'Die Uhr tickt. Sie wartet nicht auf deine Ausrede.',
    'Noch Zeit. Aber nicht ewig.',
    'Jede Minute, die du hier liest, fehlt dir gleich auf der Matte.',
    'Tippen. Starten. Fertig. So einfach.',
    'Das Zeitfenster ist kleiner als deine Lust auf Ausreden.',
    'Du hast genau so viel Zeit wie jeder Olympiasieger heute früh.',
    'Nicht scrollen. Starten.',
    'Ich zähle runter. Du zählst Wiederholungen. Deal?',
  ],
  late: {
    1: [
      'Zu spät, aber da. Halbe Punkte, ganzer Respekt. Na ja, halber.',
      'Pünktlichkeit ist auch eine Übung. Die hast du heute ausgelassen.',
      'Später Vogel fängt auch Würmer. Nur halb so viele.',
      'Der Wecker hat geklingelt. Du hast verhandelt. Er hat verloren.',
      'Nachgeholt zählt. Aber ich hab dich um halb sieben vermisst.',
      'Spät dran. Ich tue so, als wäre es Absicht gewesen.',
    ],
    2: [
      'Zweimal zu spät. Die Snooze-Taste schreibt schon deine Biografie.',
      'Dein Zeitmanagement trainiert offenbar woanders.',
      'Du bist so pünktlich wie die Bahn. Das ist kein Kompliment.',
      'Ich hab um 6:30 gewartet. Mit Kaffee. Der ist jetzt kalt. Wie meine Hoffnung.',
      'Wieder nachgeholt. Langsam wird „später" dein zweiter Vorname.',
      'Halbe Punkte. Mehr gibt es für halbe Disziplin nicht.',
    ],
    3: [
      'Drei Tage zu spät. Die Ausrede-Abteilung macht Überstunden.',
      'Wenn Verschlafen olympisch wäre, hättest du Gold.',
      'Deine Snooze-Taste hat inzwischen mehr Bewegung als du am Morgen.',
      'Ich hab dir ein Zeitfenster gegeben. Du hast ein Rollo draus gemacht.',
      'Du kommst so spät, ich hab schon Mittagspause geplant.',
      'Pünktlich sein ist kein Gerücht. Frag mal den Rest der Welt.',
    ],
    4: [
      'Vier Mal. Ich lasse dich jetzt von der Kirchturmuhr wecken.',
      'Du verwechselst „morgens trainieren" mit „irgendwann mal".',
      'Dein Bett hat dich besser im Griff als jeder Trainer der Welt.',
      'Ausreden-Weltmeister. Ich lass dir eine Urkunde drucken. Auf halbe Punkte.',
      'Selbst Faultiere haben pünktlichere Morgenroutinen.',
      'Ich bin ein Programm und hab trotzdem mehr Morgen-Disziplin als du.',
    ],
    5: [
      'Fünfter Zuspät-Tag. Ich schreibe deinen Wecker jetzt als vermisst.',
      'Du bist nicht spät dran. Du bist ein eigenes Zeitalter.',
      'Ich hab aufgehört zu warten. Ich habe angefangen zu meditieren.',
      'Deine Bettdecke sollte Miete an mich zahlen. Sie hat dich häufiger als ich.',
      'Wenn Ausreden Wiederholungen wären, könntest du Häuser stemmen.',
      'Glückwunsch: Du hast „pünktlich" erfolgreich aus deinem Wortschatz gestrichen.',
    ],
  },
  missed: {
    1: [
      'Gestern nichts. Ich bin nicht sauer. Nur enttäuscht. Und ein bisschen sauer.',
      'Ein Tag Pause ohne Plan ist kein Ruhetag. Das ist ein Schwänztag.',
      'Der Streak ist weg. Er hat dich geliebt.',
      'Gestern hat die Matte einsam am Boden gelegen. Wie peinlich für euch beide.',
      'Ausgefallen. Ich schreib „krank" ins Klassenbuch. Wir wissen beide, dass es Faulheit war.',
      'Okay, gestern ging daneben. Heute ist die Revanche.',
    ],
    2: [
      'Zwei Tage verschwunden. Hast du dich in der Bettdecke verlaufen?',
      'Das Sofa ruft an und fragt, ob du da einziehst.',
      'Deine Ausreden sind besser trainiert als deine Bauchmuskeln.',
      'Ich hab eine Vermisstenanzeige aufgegeben. Beschreibung: „Wollte eigentlich trainieren."',
      'Zwei Tage nichts. Selbst dein Wecker hat inzwischen aufgegeben.',
      'Ich habe Geduld. Aber keine unendliche. Und die Matte auch nicht.',
    ],
    3: [
      'Drei Tage weg. Die Matte hat schon einen neuen Freund. Den Staubsauger.',
      'Du bist der Grund, warum es „Montag fange ich an" gibt.',
      'Faulheit ist auch eine Leistung. Aber keine, für die es Punkte gibt.',
      'Wenn „Morgen" ein Ort wäre, hättest du dort schon ein Ferienhaus.',
      'Drei Tage. Selbst Netflix fragt, ob du noch da bist.',
      'Deine Ausreden-Sammlung ist größer als meine Spruch-Datenbank. Und die ist riesig.',
    ],
    4: [
      'Vier Tage. Ich hab angefangen, mit dem Handtuch zu trainieren. Es ist motivierter als du.',
      'Du machst Pause so konsequent, du könntest Pausen-Coach werden.',
      'Ich schreibe gerade ein Buch: „Wie man eine Fitness-App ignoriert". Du bist Kapitel 1 bis 4.',
      'Deine Couch hat dich so oft gesehen, sie kennt deinen Lieblingssong.',
      'Vier Tage weg und immer noch keine gute Ausrede. Nur viele schlechte.',
      'Ich hab mehr Aufrufe vom Ladekabel als von dir.',
    ],
    5: [
      'Fünf Tage. Ich hab dir einen Platz im Faulheits-Museum reserviert. Ausstellungsstück, natürlich.',
      'Wenn Rumliegen trainieren würde, wärst du Weltmeister in allen Klassen.',
      'Du hast so lange pausiert, die Übungen haben sich gegenseitig vorgestellt.',
      'Ich bin nur ein Programm. Aber selbst ich habe mehr Morgen-Antrieb als du gerade.',
      'Ausreden-Level: legendär. Trainings-Level: Pausenbild.',
      'Ich gebe nicht auf. Ich bin nur leicht beleidigt. Und unfassbar laut ab jetzt. LOS.',
    ],
  },
  praise: [
    'Erledigt. Ich muss mich kurz setzen, das war zu stark.',
    'Das war so gut, ich würde dir einen Pokal basteln. Habe nur keine Hände.',
    'Ich bin offiziell beeindruckt. Und ich bin schwer zu beeindrucken.',
    'Applaus aus allen Ecken. Also aus meiner. Aber laut.',
    'So sieht Disziplin aus. Ich lass es einrahmen.',
    'Legenden trainieren um halb sieben. Jetzt weißt du warum.',
    'Wenn Motivation eine Aktie wäre: Du hast sie gerade nach oben geschossen.',
    'Respekt. Dein Schweinehund ist heulend nach Hause gegangen.',
    'Du hast heute mehr geschafft als 90 % der Leute vor ihrem ersten Kaffee.',
    'Ich schreib das in die Chronik: Heute war ein Heldentag.',
    'Sauber. Ich hab Gänsehaut. Digital, aber echt.',
    'Wieder einer im Kasten. Die Ausreden haben heute frei.',
    'Ganz ehrlich: Das war Champions-League-Niveau für einen Dienstagmorgen. Egal welcher Tag ist.',
    'Ich wollte meckern. Ging nicht. Zu gut.',
    'Das Universum hat gerade kurz anerkennend genickt.',
  ],
  praiseBig: [
    'STREAK! Du bist ein Uhrwerk. Ein sehr gut gelauntes Uhrwerk.',
    'Level-Up! Ich würde dich hochheben, aber du trainierst ja schon selbst.',
    'Boss besiegt. Er hat geweint. Ich hab’s gesehen.',
    'Eine ganze Woche pünktlich. Ich habe nichts mehr zu meckern. Das ist mir unangenehm.',
    'Das ist kein Training mehr, das ist eine Legende in Arbeit.',
    'Neues Abzeichen! Häng es dir an den Kühlschrank. Gedanklich.',
    'Ich habe meine Spruch-Datenbank geprüft. Für das hier gibt es kein Wort. Wahnsinn.',
    'Neue Stufe freigeschaltet. Die alte Übung vermisst dich jetzt.',
    'Wenn das so weitergeht, muss ich mir einen härteren Job suchen.',
    'Mythos bestätigt: Du kannst es wirklich.',
  ],
  rest: [
    'Ruhetag. Das heißt nicht Ausrede-Tag, das heißt Erholungs-Tag.',
    'Heute nichts Pflicht. 5 Minuten Mobilisation tun trotzdem gut.',
    'Muskeln wachsen in der Pause. Also: Pausieren, aber mit Stil.',
    'Ich hab heute frei. Du auch. Fast.',
    'Kleiner Tipp für den Ruhetag: Viel trinken, gut essen, Schultern runter.',
    'Ruhetag. Ich schaue trotzdem, wie du sitzt.',
  ],
  photo: [
    'Foto, sonst zählt es nicht. Ich bin da streng. Wie ein Türsteher.',
    'Klick. In 12 Wochen wirst du mir für dieses Foto danken.',
    'Gleiche Stelle, gleiches Licht, gleiche Pose. Wie ein Profi.',
    'Ohne Beweisfoto glaube ich gar nichts.',
    'Lächeln ist optional. Das Foto nicht.',
  ],
  abort: [
    'Abbrechen? Ernsthaft? Die Übung hatte gerade angefangen, dich zu mögen.',
    'Okay. Aber merk dir: Abbrechen ist auch nur eine Ausrede mit Knopf.',
    'Schmerz ist ein guter Grund. Faulheit nicht. Du weißt, was es war.',
    'Pause ist erlaubt. Aufgeben nicht. Das hier speichere ich nicht.',
    'Ich sage nichts. Ich schaue nur sehr enttäuscht.',
  ],
  boss: [
    'Freitag. Boss-Tag. Er ist groß, er ist gemein, er hat nicht mit dir gerechnet.',
    'Der Boss hat gehört, du kommst. Er hat sich krankgemeldet. Hat nicht geklappt.',
    'Letzte Runde. Alles, was du hast. Dann Wochenende.',
    'Boss-Challenge: Zeig ihm, wer hier wohnt.',
    'Der Boss wartet. Und er hat keine Geduld. Du hast mehr.',
  ],
  pain: [
    'Schmerzwerte sind hoch. Ich habe sanftere Übungen eingesetzt. Heute zählt Bewegung, nicht Heldentum.',
    'Bei Schmerz bin ich ausnahmsweise nett: Wir machen es heute sanft.',
    'Dein Körper meldet sich. Ich höre zu. Sanfte Variante aktiviert.',
  ],
};

/** Liefert einen zufälligen Spruch, möglichst nicht den zuletzt gezeigten */
let lastLine = '';
export function pick(list) {
  if (!list || !list.length) return '';
  let s; let i = 0;
  do { s = list[Math.floor(Math.random() * list.length)]; i++; } while (s === lastLine && i < 5);
  lastLine = s;
  return s;
}

/** Spruch passend zur Eskalationsstufe (1–5) */
export function roast(kind, heat) {
  const lvl = Math.max(1, Math.min(5, heat));
  return pick(LINES[kind][lvl]);
}

export function countLines() {
  let n = 0;
  for (const v of Object.values(LINES)) {
    if (Array.isArray(v)) n += v.length; else for (const x of Object.values(v)) n += x.length;
  }
  return n;
}

/* Coach-Avatar als SVG mit freischaltbaren Outfits */
export function coachSVG(outfit = 'stirnband', mood = 'smug') {
  const mouth = mood === 'happy' ? '<path d="M38 66 Q50 78 62 66" class="cm"/>'
    : mood === 'angry' ? '<path d="M38 72 Q50 64 62 72" class="cm"/>'
      : '<path d="M38 68 Q52 74 62 64" class="cm"/>';
  const brows = mood === 'angry' ? '<path d="M30 38 L44 44 M70 38 L56 44" class="cm"/>' : '<path d="M30 40 Q37 36 44 40 M56 38 Q63 34 70 39" class="cm"/>';
  const items = {
    stirnband: '<rect x="18" y="24" width="64" height="9" rx="4" fill="var(--accent)"/>',
    cap: '<path d="M18 30 Q50 0 82 30 Z" fill="var(--accent)"/><rect x="50" y="26" width="40" height="7" rx="3" fill="var(--accent)"/>',
    pfeife: '<rect x="18" y="24" width="64" height="9" rx="4" fill="var(--accent)"/><path d="M62 70 L74 84" stroke="#ddd" stroke-width="2"/><circle cx="78" cy="88" r="6" fill="#ccc"/>',
    brille: '<rect x="18" y="24" width="64" height="9" rx="4" fill="var(--accent)"/><rect x="26" y="42" width="20" height="12" rx="4" fill="#111"/><rect x="54" y="42" width="20" height="12" rx="4" fill="#111"/><path d="M46 47 H54" stroke="#111" stroke-width="3"/>',
    bart: '<rect x="18" y="24" width="64" height="9" rx="4" fill="var(--accent)"/><path d="M34 62 Q42 56 50 62 Q58 56 66 62 Q58 66 50 63 Q42 66 34 62Z" fill="#3b2a1a"/>',
    krone: '<path d="M24 30 L30 8 L42 22 L50 4 L58 22 L70 8 L76 30 Z" fill="#ffd166" stroke="#b8860b" stroke-width="2"/>',
    party: '<path d="M38 26 L50 -6 L62 26 Z" fill="var(--accent)"/><circle cx="50" cy="-6" r="4" fill="#fff"/>',
  };
  const eyes = outfit === 'brille' ? '' : '<circle cx="38" cy="48" r="4" fill="#111"/><circle cx="62" cy="48" r="4" fill="#111"/>';
  return `<svg viewBox="0 -10 100 110" class="coach-svg" aria-hidden="true">
    <circle cx="50" cy="52" r="34" fill="#f2c9a0"/>
    ${eyes}${brows}${mouth}${items[outfit] || items.stirnband}</svg>`;
}

export const OUTFITS = [
  { id: 'stirnband', name: 'Stirnband', how: 'Start' },
  { id: 'cap', name: 'Cap', how: 'Level 2' },
  { id: 'pfeife', name: 'Trillerpfeife', how: 'Level 3' },
  { id: 'brille', name: 'Sonnenbrille', how: 'Level 4' },
  { id: 'bart', name: 'Schnurrbart', how: 'Level 6' },
  { id: 'party', name: 'Partyhut', how: 'Überraschungskiste' },
  { id: 'krone', name: 'Krone', how: '3 Bosse besiegt' },
];
