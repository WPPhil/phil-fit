/* =========================================================
   content.js – Texte: Alltagstipps, Ernährung, Quests,
   Abzeichen, Themes, iPhone-Einrichtung
   ========================================================= */

export const TIPS = [
  { icon: '⏱️', title: 'Sitzpausen', items: [
    'Alle 30–45 Minuten kurz aufstehen und 1 Minute bewegen.',
    'Stell dir dafür einen Wiederholungs-Timer in der Uhr-App oder eine Erinnerung.',
    'Mini-Programm: 5 Chin Tucks, 5 Schulterblätter zusammenziehen, 10 Fersen heben.',
    'Telefonate im Stehen oder Gehen führen.',
  ] },
  { icon: '🪑', title: 'Sitzhaltung', items: [
    'Füße flach auf dem Boden, Knie etwa auf Hüfthöhe.',
    'Po ganz nach hinten auf den Stuhl, Lehne nutzen.',
    'Bildschirm-Oberkante auf Augenhöhe, damit der Kopf nicht nach vorn wandert.',
    'Handy auf Augenhöhe heben statt den Kopf zu senken.',
    'Die beste Haltung ist die nächste: Position oft wechseln.',
  ] },
  { icon: '🛏️', title: 'Schlafposition', items: [
    'Rückenlage: kleines Kissen unter die Knie, das entlastet den unteren Rücken bei nach vorn gekipptem Becken.',
    'Seitenlage: Kissen zwischen die Knie, damit Hüfte und Knie gerade liegen.',
    'Kopfkissen so hoch, dass der Kopf in Verlängerung der Wirbelsäule liegt.',
    'Bauchlage möglichst vermeiden, sie belastet Nacken und unteren Rücken.',
  ] },
  { icon: '🦵', title: 'Knie nach langem Sitzen', items: [
    'Vor dem Aufstehen 10× die Füße kreisen und die Beine kurz strecken.',
    'Beim Aufstehen Knie in Richtung Fußspitzen, nicht nach innen.',
    'Nicht lange mit stark angewinkelten oder übereinandergeschlagenen Beinen sitzen.',
    'Kräftige seitliche Hüfte (Muschel, Beinheben) entlastet das Knie oft spürbar.',
    'Seitlicher Knieschmerz hat verschiedene Ursachen. Lass ihn bei Physio oder Arzt anschauen.',
  ] },
  { icon: '🧍', title: 'Haltung im Alltag', items: [
    'Stehen: Gewicht auf beiden Füßen, Po leicht anspannen und das Becken unten sanft einrollen.',
    'Nicht ins Hohlkreuz fallen: Gürtelschnalle zeigt eher Richtung Bauchnabel als zum Boden.',
    'Langes Sitzen verkürzt die Hüftbeuger und kippt das Becken nach vorn. Deshalb jeden Tag Hüftbeuger dehnen.',
    'Schultern sanft nach hinten unten, Brustbein leicht nach oben.',
    'Kinn leicht zurück, als würde ein Faden den Hinterkopf nach oben ziehen.',
    'Taschen abwechselnd auf beiden Seiten tragen.',
  ] },
  { icon: '🚶', title: 'Mehr Bewegung', items: [
    'Jeden Tag ein Spaziergang, ideal 20 Minuten.',
    'Treppe statt Aufzug, wenn das Knie mitspielt.',
    'Kurze Wege zu Fuß oder mit dem Rad.',
  ] },
];

export const BREAKFAST = [
  { name: 'Overnight Oats Deluxe', desc: 'Haferflocken, Milch, Skyr, Erdnussbutter, Banane. Abends ansetzen, morgens löffeln.' },
  { name: 'Rührei-Brot', desc: '3 Eier als Rührei mit Käse auf 2 Scheiben Vollkornbrot.' },
  { name: 'Skyr-Bowl', desc: 'Skyr mit Müsli, Nüssen, Honig und Beeren.' },
  { name: 'Shake zum Mitnehmen', desc: 'Milch, Haferflocken, Banane, Erdnussbutter, Kakao. Alles in den Mixer.' },
  { name: 'Quark-Brötchen', desc: 'Vollkornbrötchen mit Kräuterquark und Schinken oder Lachs.' },
  { name: 'Porridge mit Ei', desc: 'Haferbrei mit Milch, ein Ei unterrühren, mit Zimt und Apfel.' },
  { name: 'Hüttenkäse-Toast', desc: 'Toast mit Hüttenkäse, Tomate, Olivenöl und Pfeffer.' },
  { name: 'Bananen-Pancakes', desc: '2 Eier, 1 Banane, 4 EL Haferflocken. Mit Joghurt servieren.' },
  { name: 'Joghurt-Nuss-Becher', desc: 'Griechischer Joghurt, Walnüsse, Rosinen, Haferflocken.' },
  { name: 'Brot mit Avocado und Ei', desc: 'Vollkornbrot, Avocado, zwei Spiegeleier.' },
];

export const NUTRITION_TIPS = [
  'Zum Zunehmen brauchst du einen kleinen Kalorien-Überschuss. Iss regelmäßig, lieber 4–5 Mahlzeiten.',
  'Zu jeder Mahlzeit eine Protein-Portion: Ei, Quark, Skyr, Fleisch, Fisch, Tofu, Linsen, Käse.',
  'Nüsse, Öl, Erdnussbutter und Haferflocken sind einfache Energie-Booster.',
  'Wasser über den Tag verteilen. Ein Glas direkt nach dem Aufstehen.',
  'Für einen persönlichen Plan: Ernährungsberatung oder Hausarzt fragen.',
];

export const PROTEIN_GOAL = 5;   // Portionen pro Tag
export const WATER_GOAL = 8;     // Gläser à 250 ml

/* ---------- Wochen-Quests (3 pro Woche) ---------- */
export const QUEST_POOL = [
  { id: 'ontime3', name: '3× trainieren', goal: 3, xp: 80, icon: '⏰' },
  { id: 'ontime5', name: '5× trainieren', goal: 5, xp: 150, icon: '🏆' },
  { id: 'ontime7', name: 'Jeden Tag trainieren', goal: 7, xp: 250, icon: '💎' },
  { id: 'water5', name: 'An 5 Tagen Wasserziel', goal: 5, xp: 60, icon: '💧' },
  { id: 'protein4', name: 'An 4 Tagen Proteinziel', goal: 4, xp: 60, icon: '🥚' },
  { id: 'mobility2', name: 'Beide Mobility-Tage am Wochenende', goal: 2, xp: 60, icon: '🧘' },
  { id: 'posture1', name: 'Haltungstest machen', goal: 1, xp: 40, icon: '📏' },
  { id: 'body1', name: 'Körpermaße eintragen', goal: 1, xp: 40, icon: '📐' },
  { id: 'reps300', name: '300 Wiederholungen', goal: 300, xp: 80, icon: '🔁' },
  { id: 'boss1', name: 'Den Boss besiegen', goal: 1, xp: 70, icon: '👹' },
  { id: 'easy2', name: '2× Feedback „leicht"', goal: 2, xp: 40, icon: '😎' },
  { id: 'tips1', name: 'Einen Alltagstipp lesen', goal: 1, xp: 20, icon: '💡' },
];

/* ---------- Abzeichen ---------- */
export const BADGES = [
  { id: 'first', icon: '🎉', name: 'Erster Schritt', desc: 'Erstes Training geschafft' },
  { id: 'test', icon: '🧪', name: 'Vermessen', desc: 'Einstufungstest gemacht' },
  { id: 'streak3', icon: '🔥', name: 'Funke', desc: '3 Tage Streak' },
  { id: 'streak7', icon: '🔥', name: 'Lagerfeuer', desc: '7 Tage Streak' },
  { id: 'streak15', icon: '🌋', name: 'Vulkan', desc: '15 Tage Streak' },
  { id: 'streak30', icon: '☄️', name: 'Komet', desc: '30 Tage Streak' },
  { id: 'early', icon: '🐦', name: 'Frühaufsteher', desc: 'Vor 6:40 Uhr gestartet' },
  { id: 'perfect', icon: '💎', name: 'Perfekte Woche', desc: '7 Tage in einer Woche trainiert' },
  { id: 'boss1', icon: '👹', name: 'Boss-Bezwinger', desc: 'Ersten Boss besiegt' },
  { id: 'boss5', icon: '🐉', name: 'Drachentöter', desc: '5 Bosse besiegt' },
  { id: 's10', icon: '💪', name: 'Zehner', desc: '10 Trainings' },
  { id: 's25', icon: '🦾', name: 'Maschine', desc: '25 Trainings' },
  { id: 's50', icon: '🏅', name: 'Halbe Hundert', desc: '50 Trainings' },
  { id: 'xp1000', icon: '⭐', name: 'Tausender', desc: '1000 Punkte' },
  { id: 'xp5000', icon: '🌟', name: 'Sternschnuppe', desc: '5000 Punkte' },
  { id: 'posture4', icon: '📏', name: 'Haltungs-Detektiv', desc: '4 Haltungstests' },
  { id: 'water7', icon: '💧', name: 'Hydriert', desc: '7 Tage Wasserziel' },
  { id: 'backup', icon: '💾', name: 'Sicher ist sicher', desc: 'Erste Datensicherung' },
  { id: 'levelup', icon: '📈', name: 'Aufsteiger', desc: 'Erste Übungsstufe freigeschaltet' },
  { id: 'phase2', icon: '🚀', name: 'Aufbau', desc: 'Phase 2 erreicht' },
  { id: 'phase3', icon: '🛸', name: 'Steigerung', desc: 'Phase 3 erreicht' },
  { id: 'done12', icon: '👑', name: '12 Wochen', desc: 'Plan durchgezogen' },
  { id: 'quests', icon: '🗺️', name: 'Quest-Held', desc: 'Alle Quests einer Woche' },
  { id: 'lucky', icon: '🍀', name: 'Glückspilz', desc: 'Überraschungskiste geöffnet' },
];

/* ---------- Themes ---------- */
export const THEMES = [
  { id: 'morgen', name: 'Frischer Morgen', how: 'Start', level: 1 },
  { id: 'neon', name: 'Neon', how: 'Start', level: 1 },
  { id: 'lava', name: 'Lava', how: 'Level 3', level: 3 },
  { id: 'ozean', name: 'Ozean', how: 'Level 5', level: 5 },
  { id: 'violett', name: 'Violett', how: 'Level 7', level: 7 },
  { id: 'gold', name: 'Gold', how: 'Level 10', level: 10 },
];

/* ---------- Überraschungen ---------- */
export const FUN_FACTS = [
  'Muskeln wachsen nicht beim Training, sondern danach in der Erholung.',
  'Schon 2 Wochen regelmäßiges Training verändern, wie dein Gehirn Bewegung steuert.',
  'Dein Kopf wiegt etwa 5 kg. Nach vorn geneigt fühlt er sich für den Nacken viel schwerer an.',
  'Regelmäßigkeit schlägt Intensität. Immer.',
  'Gute Haltung ist keine Pose, sondern Kraft plus Gewohnheit.',
  'Wasser trinken verbessert nachweislich die Konzentration.',
  'Nach etwa 66 Tagen fühlt sich eine neue Gewohnheit im Schnitt automatisch an.',
];

/* ---------- iPhone-Einrichtung ---------- */
export const SETUP_STEPS = [
  { title: 'App in Safari öffnen', text: 'Öffne die Adresse deiner App (z. B. https://deinname.github.io/phil-fit/) in Safari. Nicht in Chrome, nur Safari kann die App richtig installieren.' },
  { title: 'Zum Home-Bildschirm', text: 'Tippe unten auf das Teilen-Symbol (Quadrat mit Pfeil). Wähle „Zum Home-Bildschirm" und tippe auf „Hinzufügen". Ab jetzt immer über dieses Icon öffnen.' },
  { title: 'Wecker stellen', text: 'Optional als Erinnerung: Uhr-App → Wecker → „+". Zeit nach Wunsch, Wiederholen: Täglich, Name „Phil Fit". Sichern.' },
  { title: 'Automation anlegen', text: 'Kurzbefehle-App → unten „Automation" → „+" (bzw. „Neue Automation"). Wähle „Wecker" → „Wird ausgeschaltet" → deinen Wecker „Phil Fit" auswählen. Stelle „Sofort ausführen" ein.' },
  { title: 'Aktion „App öffnen"', text: 'Tippe auf „Neue leere Automation" bzw. „Aktion hinzufügen". Suche „App öffnen" und wähle „Phil Fit". Erscheint die Web-App dort nicht, nimm die Aktion „URL öffnen" mit deiner App-Adresse (siehe Hinweis unten).' },
  { title: 'Testen', text: 'Stell einen Testwecker auf in 2 Minuten, schalte ihn aus und prüfe, ob die App aufgeht. Den Testwecker danach löschen.' },
  { title: 'Bildschirmsperre', text: 'Falls der Bildschirm im Training ausgeht: Einstellungen → Anzeige & Helligkeit → Automatische Sperre auf 5 Minuten.' },
  { title: 'Ton & Sprache', text: 'Lautlos-Schalter aus, Lautstärke hoch. Für die Ansage: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch, eine Stimme laden.' },
];

export const SETUP_NOTE = 'Hinweis: Safari und die Home-Bildschirm-App speichern Daten getrennt. Öffnet die Automation nur Safari, trainiere entweder immer in Safari oder übertrage deine Daten mit Export und Import.';
