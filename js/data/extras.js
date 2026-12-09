/* =========================================================
   extras.js – Zusatzinfos pro Übung
   feel:  wo man die Übung spüren sollte
   tips:  was hilft, wenn man es noch nicht spürt
   TEMPO: Sekunden pro Wiederholung (Takt der Zählstimme)
   ========================================================= */

export const FEEL = {
  katzekuh: { feel: 'Sanfte Bewegung entlang der ganzen Wirbelsäule, vom Becken bis zum Nacken.', tips: ['Starte die Bewegung bewusst im Becken, der Kopf folgt zuletzt.', 'Langsamer werden und tief ausatmen, wenn du rund machst.'] },
  offenesbuch: { feel: 'Dehnung in Brust und vorderer Schulter, Drehung im oberen Rücken.', tips: ['Knie fest übereinander lassen, sonst dreht nur die Hüfte.', 'Beim Öffnen ausatmen und den Arm schwer werden lassen.'] },
  armkreisen: { feel: 'Wärme rund um die Schultergelenke.', tips: ['Kreise größer machen und Schultern bewusst unten halten.'] },
  hueftkreisen: { feel: 'Lockere Bewegung in Hüfte und unterem Rücken.', tips: ['Oberkörper ruhig halten, nur das Becken bewegt sich.'] },
  marschieren: { feel: 'Wärme in den Beinen, Puls geht leicht hoch.', tips: ['Knie höher und Arme aktiv mitschwingen.'] },
  beckenkippen: { feel: 'Unterer Bauch arbeitet, unterer Rücken wird lang.', tips: ['Hand unter den unteren Rücken: Drück sie sanft in die Matte.', 'Stell dir vor, du ziehst den Bauchnabel Richtung Wirbelsäule.'] },
  beckenkippen_stand: { feel: 'Po und unterer Bauch spannen an, der untere Rücken wird flacher.', tips: ['Erst den Po fest anspannen, dann bewegt sich das Becken fast von allein.', 'Vor einen Spiegel stellen und von der Seite schauen.'] },
  kinntuck: { feel: 'Leichter Zug im oberen Nacken am Hinterkopf, vorne arbeiten tiefe Halsmuskeln.', tips: ['Finger aufs Kinn legen und es waagerecht nach hinten schieben.', 'Mit dem Hinterkopf an die Wand: Kopf gegen die Wand drücken.'] },
  wandengel: { feel: 'Zwischen den Schulterblättern und an der Rückseite der Schultern.', tips: ['Kleinerer Bewegungsweg, dafür Arme an der Wand lassen.', 'Unteren Rücken bewusst zur Wand drücken.'] },
  schulterblatt: { feel: 'Zwischen und unter den Schulterblättern.', tips: ['Stell dir vor, du klemmst einen Stift zwischen den Schulterblättern ein.', 'Schultern erst nach hinten, dann nach unten ziehen.'] },
  hueftscharnier: { feel: 'Dehnung an der Rückseite der Oberschenkel, Po arbeitet beim Aufrichten.', tips: ['Po wirklich nach hinten schieben, als würdest du eine Tür mit dem Po schließen.', 'Knie nur leicht gebeugt lassen.'] },
  lst_wand: { feel: 'Brust und Rückseite der Oberarme.', tips: ['Einen Schritt weiter von der Wand weg.', 'Unten kurz pausieren, dann kräftig wegdrücken.'] },
  lst_schraeg: { feel: 'Brust, Oberarme und vordere Schultern.', tips: ['Langsam runter, 3 Sekunden.', 'Hände etwas breiter als schulterbreit.'] },
  lst_knie: { feel: 'Brust, Oberarme, Schultern und etwas Bauch.', tips: ['Langsamer runter und Brust wirklich nah an den Boden.', 'Hände etwas breiter setzen.'] },
  lst: { feel: 'Brust, Oberarme, Schultern und der ganze Rumpf.', tips: ['Po und Bauch fest, damit die Kraft in die Brust geht.'] },
  handtuchdruck: { feel: 'Brust, vor allem in der Mitte.', tips: ['Ellbogen etwas höher nehmen und fester drücken.', 'Bewusst ausatmen und dabei mehr Druck geben.'] },
  pike: { feel: 'Schultern und Rückseite der Oberarme.', tips: ['Po noch höher, damit mehr Gewicht auf den Schultern liegt.'] },
  schultertippen: { feel: 'Bauch, vor allem seitlich, und Schultern.', tips: ['Langsamer tippen und Hüfte absolut ruhig halten.'] },
  tuerrudern: { feel: 'Zwischen den Schulterblättern und im Bizeps.', tips: ['Füße näher an den Rahmen, stärker zurücklehnen.', 'Oben 2 Sekunden die Schulterblätter zusammendrücken.'] },
  tischrudern_knie: { feel: 'Oberer Rücken, hintere Schultern und Bizeps.', tips: ['Brust zur Tischkante führen, nicht das Kinn.', 'Oben kurz halten.'] },
  tischrudern: { feel: 'Oberer Rücken, Bizeps und der ganze Rumpf.', tips: ['Ellbogen nah am Körper nach hinten ziehen.'] },
  handtuchzug: { feel: 'Zwischen den Schulterblättern und hinten an den Schultern.', tips: ['Fester ziehen, als wolltest du das Handtuch zerreißen.'] },
  handtuchlat: { feel: 'Seitlich am Rücken unter den Achseln.', tips: ['Ellbogen bewusst Richtung Hosentaschen ziehen.', 'Handtuch die ganze Zeit straff halten.'] },
  prone_w: { feel: 'Zwischen den Schulterblättern.', tips: ['Daumen zur Decke drehen.', 'Erst Schulterblätter zusammen, dann die Arme heben.'] },
  prone_t: { feel: 'Hinten an den Schultern und zwischen den Schulterblättern.', tips: ['Daumen nach oben, Arme nur wenige Zentimeter heben.'] },
  prone_y: { feel: 'Unter den Schulterblättern, im unteren Teil des Trapezmuskels.', tips: ['Schultern weg von den Ohren ziehen, dann heben.'] },
  superman: { feel: 'Langer Rückenstrecker und Po.', tips: ['Po zuerst anspannen, dann klein abheben.'] },
  schneeengel: { feel: 'Oberer Rücken und hintere Schultern.', tips: ['Langsamer und die Arme in der Luft lassen.'] },
  stuhlaufstehen: { feel: 'Vorne an den Oberschenkeln und im Po.', tips: ['Über die Fersen hochdrücken, Zehen dürfen fast abheben.', 'Oben den Po kurz fest anspannen.'] },
  kniebeuge: { feel: 'Oberschenkel vorne und Po.', tips: ['Po weiter nach hinten schieben.', '3 Sekunden langsam runter.'] },
  wandsitzen: { feel: 'Vorne in den Oberschenkeln, es brennt nach einiger Zeit.', tips: ['Etwas tiefer gehen, aber nur schmerzfrei.'] },
  glutebridge: { feel: 'Im Po, nicht im unteren Rücken.', tips: ['Vorher Becken kippen und unteren Rücken flach machen.', 'Fersen in den Boden drücken, Zehen leicht anheben.', 'Oben den Po 2 Sekunden fest anspannen.'] },
  glutebridge_1: { feel: 'Im Po des Standbeins.', tips: ['Ferse fest in den Boden, Becken gerade halten.'] },
  beinheben: { feel: 'Seitlich am Po, oben an der Hüfte.', tips: ['Fußspitze leicht nach unten drehen, Ferse führt.', 'Bein leicht nach hinten nehmen.'] },
  muschel: { feel: 'Seitlich und hinten am Po.', tips: ['Becken nach vorn kippen und nicht nach hinten rollen lassen.', 'Oben 2 Sekunden halten.'] },
  wadenheben: { feel: 'In den Waden.', tips: ['Oben 2 Sekunden halten, langsam absenken.'] },
  wadenheben_1: { feel: 'In der Wade des Standbeins.', tips: ['Ganz hoch auf den Ballen drücken.'] },
  kickback: { feel: 'Im Po des arbeitenden Beins.', tips: ['Fußsohle zur Decke drücken, Rücken nicht ins Hohlkreuz.'] },
  hydrant: { feel: 'Seitlich am Po.', tips: ['Langsamer und oben halten.'] },
  abduktion: { feel: 'Seitlich an der Hüfte und am Po.', tips: ['Fußspitze nach vorn lassen und Oberkörper gerade.'] },
  deadbug_ferse: { feel: 'Tief im unteren Bauch.', tips: ['Unteren Rücken in die Matte drücken und ausatmen, wenn das Bein runtergeht.'] },
  deadbug: { feel: 'Tiefe Bauchmuskeln, der untere Rücken bleibt am Boden.', tips: ['Langsamer, und das Bein nur so tief, wie der Rücken liegen bleibt.'] },
  vogelhund: { feel: 'Rücken, Po und Bauch, die zusammen das Gleichgewicht halten.', tips: ['Stell dir ein Glas Wasser auf dem Rücken vor.', 'Ferse nach hinten schieben, nicht nach oben.'] },
  plank_knie: { feel: 'Bauch und Schultern.', tips: ['Becken leicht einrollen und Po anspannen.'] },
  plank: { feel: 'Bauch, Schultern und Po.', tips: ['Ellbogen Richtung Füße ziehen, ohne sie zu bewegen.', 'Po fest und Becken einrollen.'] },
  seitstuetz_knie: { feel: 'Seitlicher Bauch und seitliche Hüfte.', tips: ['Becken etwas höher schieben.'] },
  seitstuetz: { feel: 'Seitlicher Bauch, Hüfte und Schulter.', tips: ['Körper in einer Linie, Hüfte nach vorne schieben.'] },
  baerenstand: { feel: 'Bauch, Schultern und vorne in den Oberschenkeln.', tips: ['Knie nur 2–3 cm heben und ruhig atmen.'] },
  reversecrunch: { feel: 'Unterer Bauch.', tips: ['Becken einrollen, nicht nur die Knie heranziehen.'] },
  fersengleiten: { feel: 'Tiefer unterer Bauch.', tips: ['Langsamer und unteren Rücken in die Matte drücken.'] },
  hueftbeuger: { feel: 'Vorne an der Hüfte des hinteren Beins, eventuell bis in den Oberschenkel.', tips: ['Po vom hinteren Bein anspannen und Becken einrollen. Das ist der wichtigste Trick.', 'Nicht nach vorn lehnen, aufrecht bleiben.'] },
  hueftbeuger_stand: { feel: 'Vorne an der Hüfte des hinteren Beins.', tips: ['Po anspannen und Becken einrollen, dann erst nach vorne schieben.'] },
  quadseite: { feel: 'Vorne am Oberschenkel und an der Hüfte.', tips: ['Hüfte nach vorne schieben und Po anspannen.'] },
  nadeloehr: { feel: 'Zwischen den Schulterblättern und in der hinteren Schulter.', tips: ['Weiter durchschieben und ausatmen.'] },
  hueft9090: { feel: 'Tief in der Hüfte und am Po.', tips: ['Aufrecht bleiben und langsam wechseln.'] },
  schulterdurchzug: { feel: 'Vorne an Schultern und Brust.', tips: ['Etwas enger greifen, aber immer schmerzfrei.'] },
  brusttuer: { feel: 'Vorne an der Brust und an der vorderen Schulter.', tips: ['Einen kleinen Schritt weiter nach vorn.', 'Arm etwas höher oder tiefer, bis es zieht.'] },
  kindhaltung: { feel: 'Unterer und mittlerer Rücken werden lang.', tips: ['Tief in den Rücken atmen und Hände weiter nach vorn schieben.'] },
  beinrueckseite: { feel: 'Rückseite des Oberschenkels.', tips: ['Fußspitze zu dir ziehen.'] },
  figur4: { feel: 'Im Po des oberen Beins.', tips: ['Unteres Bein näher zur Brust ziehen.'] },
  wadendehnung: { feel: 'In der Wade des hinteren Beins.', tips: ['Ferse fest am Boden und Schritt etwas größer.'] },
  nacken: { feel: 'Seitlich am Hals.', tips: ['Gegenüberliegende Schulter aktiv nach unten ziehen.'] },
  atmung: { feel: 'Bauch und Rippen bewegen sich, Schultern bleiben ruhig.', tips: ['Länger ausatmen als einatmen.'] },
  bwsstuhl: { feel: 'Im oberen Rücken über der Stuhllehne.', tips: ['Brustbein nach oben, Bauch bleibt leicht fest.'] },
};

/* Sekunden pro Wiederholung: Takt, in dem die Stimme mitzählt */
export const TEMPO = {
  beckenkippen: 4, beckenkippen_stand: 5, kinntuck: 4, wandengel: 4, schulterblatt: 4, bwsstuhl: 4, schulterdurchzug: 4,
  prone_w: 4, prone_t: 4, prone_y: 4, superman: 4, schneeengel: 4, vogelhund: 5, deadbug: 4, kniebeuge: 4,
  muschel: 3, glutebridge: 3, glutebridge_1: 3, schultertippen: 2, marschieren: 2,
};
export const tempoOf = id => TEMPO[id] || 3;

/* Sekunden zum Seitenwechsel: am Boden länger, im Stand kürzer */
const FLOOR_SWITCH = ['offenesbuch', 'beinheben', 'muschel', 'seitstuetz', 'seitstuetz_knie', 'quadseite', 'hueftbeuger',
  'nadeloehr', 'figur4', 'beinrueckseite', 'glutebridge_1', 'kickback', 'hydrant', 'vogelhund', 'fersengleiten'];
export const switchOf = id => (FLOOR_SWITCH.includes(id) ? 10 : 6);
