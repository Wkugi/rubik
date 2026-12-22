/* Erzeugt von web_erstellen.py aus strategien.py - nicht von Hand ändern. */
"use strict";
const KAPITEL = [
 {
  "titel": "Grundlagen",
  "absaetze": [
   "Der Würfel hat drei Arten von Teilen: 6 Mittelsteine mit einer Farbe, 12 Kanten mit zwei Farben und 8 Ecken mit drei Farben.",
   "Die Mittelsteine behalten ihre Lage zueinander. Sie bestimmen, welche Farbe eine Seite bekommt: Weiß liegt gegenüber von Gelb, Grün gegenüber von Blau, Rot gegenüber von Orange.",
   "Ein Teil sitzt erst richtig, wenn alle seine Farben zu den Mittelsteinen passen. Löse deshalb nicht Seite für Seite, sondern Schicht für Schicht von unten nach oben.",
   "Diese Anleitung kommt mit wenigen kurzen Zugfolgen aus. Du brauchst damit etwa 100 bis 150 Drehungen, dafür musst du kaum etwas auswendig lernen.",
   "Haltung: Weiß unten, Gelb oben. Im Spiel drehst du den Würfel mit „Umdrehen“ auf den Kopf. Drehe den ganzen Würfel danach nur noch nach links oder rechts."
  ],
  "beispiele": [
   {
    "titel": "Haltung",
    "start": "333333333444444444222222222000000000111111111555555555",
    "phasen": [
     {
      "text": "Gelb oben, Weiß unten: So hältst du den Würfel bei allen Schritten.",
      "zuege": ""
     }
    ]
   }
  ]
 },
 {
  "titel": "Zugfolgen lesen",
  "absaetze": [
   "Jede Seite hat einen Buchstaben. Er gilt immer für die Seite, die gerade dort liegt, egal welche Farbe sie hat:",
   "- R rechts, L links",
   "- U oben (up), D unten (down)",
   "- F vorne (front), B hinten (back)",
   "Ein Buchstabe allein ist eine Vierteldrehung im Uhrzeigersinn, so als würdest du genau auf diese Seite schauen. Mit Strich (R') geht es gegen den Uhrzeigersinn, mit 2 (R2) um eine halbe Umdrehung.",
   "In den Einstellungen des Spiels kannst du die Buchstaben auf den Mittelsteinen einblenden. Sie passen sich an, wenn du den Würfel anders hältst."
  ],
  "beispiele": [
   {
    "titel": "Beispiele",
    "start": "333333333444444444222222222000000000111111111555555555",
    "phasen": [
     {
      "text": "R: rechte Seite im Uhrzeigersinn, vorne also nach oben",
      "zuege": "R"
     },
     {
      "text": "R': wieder zurück",
      "zuege": "R'"
     },
     {
      "text": "U: obere Seite im Uhrzeigersinn, vorne also nach links",
      "zuege": "U"
     },
     {
      "text": "U': wieder zurück",
      "zuege": "U'"
     },
     {
      "text": "F2: vordere Seite um eine halbe Umdrehung",
      "zuege": "F2"
     },
     {
      "text": "F2: noch einmal, und alles ist wie zuvor",
      "zuege": "F2"
     }
    ]
   }
  ]
 },
 {
  "titel": "Weiße Blüte",
  "absaetze": [
   "Ziel: Rund um den gelben Mittelstein liegen vier Kanten, deren weißes Feld nach oben zeigt. Die zweite Farbe ist noch egal.",
   "Suche eine Kante mit Weiß und halte den Würfel so wie in einem der Fälle.",
   "Wichtig: Bevor du eine Seite drehst, muss der Platz darüber frei sein. Liegt dort schon eine weiße Kante, drehe zuerst oben (U), bis ein freier Platz da ist."
  ],
  "beispiele": [
   {
    "titel": "Mitte",
    "start": "606036606666446666626620666666606666616616666656656666",
    "phasen": [
     {
      "text": "Die Kante liegt vorne rechts, Weiß zeigt nach vorne: R holt sie nach oben. Spiegelbildlich vorne links: L'.",
      "zuege": "R"
     }
    ]
   },
   {
    "titel": "Unten",
    "start": "606036606666646646626626666666600666616616666656656666",
    "phasen": [
     {
      "text": "Weiß zeigt nach unten: Eine halbe Drehung bringt die Kante nach oben.",
      "zuege": "R2"
     }
    ]
   },
   {
    "titel": "Unten seitlich",
    "start": "606630666646646666666626606616606666666616666656656666",
    "phasen": [
     {
      "text": "Die Kante liegt unten, Weiß zeigt nach vorne: F bringt sie in die Mitte, L' nach oben.",
      "zuege": "F L'"
     }
    ]
   },
   {
    "titel": "Oben seitlich",
    "start": "606036646666646666606626666666606666616616666656656666",
    "phasen": [
     {
      "text": "Die Kante liegt oben, aber Weiß zeigt nach vorne: F bringt sie in die Mitte, R nach oben.",
      "zuege": "F R"
     }
    ]
   }
  ]
 },
 {
  "titel": "Weißes Kreuz",
  "absaetze": [
   "Ziel: Die vier weißen Kanten kommen nach unten, und ihre zweite Farbe passt zum Mittelstein der Seite.",
   "- Drehe oben (U), bis die seitliche Farbe einer Kante über dem gleichfarbigen Mittelstein steht.",
   "- Drehe diese Seite um eine halbe Umdrehung. Die Kante sitzt nun unten richtig.",
   "- Wiederhole das für die übrigen drei Kanten."
  ],
  "beispiele": [
   {
    "titel": "Beispiel",
    "start": "606030606626646666616626666666606666646616666656656666",
    "phasen": [
     {
      "text": "Oben drehen, bis Grün über Grün steht, dann F2",
      "zuege": "U F2"
     },
     {
      "text": "Oben drehen, bis Orange passt, dann die rechte Seite",
      "zuege": "U R2"
     },
     {
      "text": "Ebenso Blau auf der Rückseite",
      "zuege": "U2 B2"
     },
     {
      "text": "Zuletzt Rot auf der linken Seite",
      "zuege": "U L2"
     }
    ]
   }
  ]
 },
 {
  "titel": "Weiße Ecken",
  "absaetze": [
   "Ziel: Die untere Schicht ist fertig.",
   "- Suche oben eine Ecke mit Weiß und lies ihre beiden anderen Farben ab.",
   "- Drehe oben (U), bis die Ecke genau über ihrem Platz steht, also zwischen den Seiten mit diesen beiden Farben.",
   "- Halte den Würfel so, dass dieser Platz vorne rechts ist.",
   "- Wiederhole <b>R U R' U'</b>, bis die Ecke unten richtig sitzt. Das dauert ein-, drei- oder fünfmal.",
   "Liegt keine weiße Ecke mehr oben, sitzt aber eine unten falsch, dann halte sie vorne rechts und führe die Folge einmal aus. Die Ecke kommt dadurch nach oben."
  ],
  "beispiele": [
   {
    "titel": "Weiß rechts",
    "start": "666636664066646644662626226006000000666616111666656555",
    "phasen": [
     {
      "text": "Weiß zeigt nach rechts: einmal genügt",
      "zuege": "R U R' U'"
     }
    ]
   },
   {
    "titel": "Weiß oben",
    "start": "666636660266646644664626226006000000666616111666656555",
    "phasen": [
     {
      "text": "Weiß zeigt nach oben: 1. Durchgang von 3",
      "zuege": "R U R' U'"
     },
     {
      "text": "Weiß zeigt nach oben: 2. Durchgang von 3",
      "zuege": "R U R' U'"
     },
     {
      "text": "Weiß zeigt nach oben: 3. Durchgang von 3",
      "zuege": "R U R' U'"
     }
    ]
   },
   {
    "titel": "Weiß vorne",
    "start": "666636662466646644660626226006000000666616111666656555",
    "phasen": [
     {
      "text": "Weiß zeigt nach vorne: 1. Durchgang von 5",
      "zuege": "R U R' U'"
     },
     {
      "text": "Weiß zeigt nach vorne: 2. Durchgang von 5",
      "zuege": "R U R' U'"
     },
     {
      "text": "Weiß zeigt nach vorne: 3. Durchgang von 5",
      "zuege": "R U R' U'"
     },
     {
      "text": "Weiß zeigt nach vorne: 4. Durchgang von 5",
      "zuege": "R U R' U'"
     },
     {
      "text": "Weiß zeigt nach vorne: 5. Durchgang von 5",
      "zuege": "R U R' U'"
     }
    ]
   }
  ]
 },
 {
  "titel": "Mittlere Schicht",
  "absaetze": [
   "Ziel: Die vier Kanten der mittleren Schicht sitzen, zwei Drittel sind geschafft.",
   "- Suche oben eine Kante ohne Gelb.",
   "- Drehe oben (U), bis ihre seitliche Farbe zum Mittelstein darunter passt, und halte diese Seite nach vorne.",
   "- Das obere Feld der Kante zeigt, wohin sie muss: nach rechts oder nach links.",
   "- Nach rechts: <b>U R U' R' U' F' U F</b>",
   "- Nach links: <b>U' L' U L U F U' F'</b>",
   "Haben alle Kanten oben Gelb, sitzt aber eine in der Mitte falsch, dann halte diese vorne rechts und setze mit der rechten Folge irgendeine Kante ein. Die falsche kommt dadurch nach oben."
  ],
  "beispiele": [
   {
    "titel": "Nach rechts",
    "start": "666636646666644444626226222000000000666111111666555555",
    "phasen": [
     {
      "text": "Vorne passt Grün, oben steht Orange: Die Kante muss nach rechts.",
      "zuege": "U R U' R' U' F' U F"
     }
    ]
   },
   {
    "titel": "Nach links",
    "start": "666636616666444444626622222000000000666116111666555555",
    "phasen": [
     {
      "text": "Vorne passt Grün, oben steht Rot: Die Kante muss nach links.",
      "zuege": "U' L' U L U F U' F'"
     }
    ]
   }
  ]
 },
 {
  "titel": "Gelbes Kreuz",
  "absaetze": [
   "Ziel: Oben entsteht ein gelbes Kreuz. Ob die seitlichen Farben passen, ist noch egal, und die Ecken beachtest du hier gar nicht.",
   "Die Zugfolge ist immer dieselbe: <b>F R U R' U' F'</b>",
   "- Linie: Halte sie waagrecht, die Folge führt direkt zum Kreuz.",
   "- Winkel: Halte ihn so, dass er nach hinten und links zeigt. Die Folge zweimal ausführen.",
   "- Nur der Mittelstein: Die Folge einmal ausführen, dann hast du einen Winkel."
  ],
  "beispiele": [
   {
    "titel": "Linie",
    "start": "666333666666444444636222222000000000666111111636555555",
    "phasen": [
     {
      "text": "Aus der waagrechten Linie wird das Kreuz.",
      "zuege": "F R U R' U' F'"
     }
    ]
   },
   {
    "titel": "Winkel",
    "start": "636336666636444444636222222000000000666111111666555555",
    "phasen": [
     {
      "text": "Aus dem Winkel hinten links wird eine Linie.",
      "zuege": "F R U R' U' F'"
     },
     {
      "text": "Aus der Linie wird das Kreuz.",
      "zuege": "F R U R' U' F'"
     }
    ]
   },
   {
    "titel": "Punkt",
    "start": "666636666636444444636222222000000000636111111636555555",
    "phasen": [
     {
      "text": "Es entsteht ein Winkel, hier vorne rechts.",
      "zuege": "F R U R' U' F'"
     },
     {
      "text": "Oben drehen, bis der Winkel hinten links liegt",
      "zuege": "U2"
     },
     {
      "text": "Aus dem Winkel wird eine Linie.",
      "zuege": "F R U R' U' F'"
     },
     {
      "text": "Aus der Linie wird das Kreuz.",
      "zuege": "F R U R' U' F'"
     }
    ]
   }
  ]
 },
 {
  "titel": "Gelbe Kanten ordnen",
  "absaetze": [
   "Ziel: Auch die seitlichen Farben des gelben Kreuzes passen zu den Mittelsteinen.",
   "Drehe oben (U), bis genau zwei Kanten passen. Passen alle vier, ist der Schritt schon erledigt.",
   "- Zwei benachbarte passen: Halte den Würfel so, dass sie hinten und rechts liegen. Dann <b>R U R' U R U2 R'</b> und zum Schluss noch <b>U</b>.",
   "- Zwei gegenüberliegende passen: Führe dieselbe Folge einmal aus. Danach findest du durch Drehen von U zwei benachbarte und machst wie oben weiter."
  ],
  "beispiele": [
   {
    "titel": "Benachbart",
    "start": "636333636646444444616222222000000000626111111656555555",
    "phasen": [
     {
      "text": "Hinten und rechts passt es, vorne und links wird getauscht.",
      "zuege": "R U R' U R U2 R'"
     },
     {
      "text": "Zum Schluss oben einmal weiterdrehen",
      "zuege": "U"
     }
    ]
   },
   {
    "titel": "Gegenüber",
    "start": "636333636646444444656222222000000000616111111626555555",
    "phasen": [
     {
      "text": "Links und rechts passt es. Die Folge einmal ausführen.",
      "zuege": "R U R' U R U2 R'"
     },
     {
      "text": "Oben drehen: Nun passen zwei benachbarte Kanten, hier hinten und links. Weiter wie im Fall „Benachbart“.",
      "zuege": "U2"
     }
    ]
   }
  ]
 },
 {
  "titel": "Gelbe Ecken setzen",
  "absaetze": [
   "Ziel: Jede Ecke liegt an ihrem Platz. Sie darf dabei noch verdreht sein, es zählt nur, dass ihre drei Farben zu den drei Seiten passen.",
   "- Suche eine Ecke, die schon am richtigen Platz liegt, und halte sie vorne rechts.",
   "- Führe <b>U R U' L' U R' U' L</b> aus. Die drei anderen Ecken tauschen reihum ihre Plätze.",
   "- Passt es noch nicht, führe die Folge ein zweites Mal aus, ohne den Würfel anders zu halten.",
   "Liegt keine einzige Ecke richtig, führe die Folge einmal in beliebiger Haltung aus. Danach liegt genau eine richtig."
  ],
  "beispiele": [
   {
    "titel": "Einmal",
    "start": "231333533443444444422222222000000000113111111553555555",
    "phasen": [
     {
      "text": "Die Ecke vorne rechts bleibt, die anderen drei wandern weiter.",
      "zuege": "U R U' L' U R' U' L"
     }
    ]
   },
   {
    "titel": "Zweimal",
    "start": "431333533442444444322222222000000000311111111355555555",
    "phasen": [
     {
      "text": "Nach dem ersten Mal liegen die drei Ecken noch falsch.",
      "zuege": "U R U' L' U R' U' L"
     },
     {
      "text": "Nach dem zweiten Mal sitzen sie.",
      "zuege": "U R U' L' U R' U' L"
     }
    ]
   }
  ]
 },
 {
  "titel": "Gelbe Ecken drehen",
  "absaetze": [
   "Letzter Schritt: Alle Ecken bekommen Gelb nach oben.",
   "- Halte eine verdrehte Ecke vorne rechts.",
   "- Wiederhole <b>R' D' R D</b>, bis bei dieser Ecke Gelb oben ist. Das dauert zwei- oder viermal.",
   "- Drehe nur oben (U), bis die nächste verdrehte Ecke vorne rechts liegt, und mache genauso weiter.",
   "- Sind alle Ecken gelb, drehe oben (U), bis alles passt. Fertig!",
   "Keine Sorge: Zwischendurch sieht der Rest des Würfels durcheinander aus. Das löst sich mit der letzten Ecke auf. Halte den ganzen Würfel bis dahin unverändert, und führe jede Folge vollständig zu Ende."
  ],
  "beispiele": [
   {
    "titel": "Beispiel",
    "start": "335333332343444444224222222000000000111111111455555555",
    "phasen": [
     {
      "text": "Erste Ecke: Folge zweimal, dann ist hier Gelb oben.",
      "zuege": "R' D' R D R' D' R D"
     },
     {
      "text": "Nur oben drehen: Die nächste verdrehte Ecke kommt nach vorne rechts.",
      "zuege": "U"
     },
     {
      "text": "Zweite Ecke: Hier braucht es die Folge viermal.",
      "zuege": "R' D' R D R' D' R D R' D' R D R' D' R D"
     },
     {
      "text": "Oben zurückdrehen, und der Würfel ist gelöst.",
      "zuege": "U'"
     }
    ]
   }
  ]
 },
 {
  "titel": "Merkzettel",
  "absaetze": [
   "Weiß unten, Gelb oben. Alle Folgen auf einen Blick:",
   "- Weiße Blüte und weißes Kreuz: ohne feste Folge",
   "- Weiße Ecke einsetzen: <b>R U R' U'</b> (1-, 3- oder 5-mal)",
   "- Mittlere Kante nach rechts: <b>U R U' R' U' F' U F</b>",
   "- Mittlere Kante nach links: <b>U' L' U L U F U' F'</b>",
   "- Gelbes Kreuz: <b>F R U R' U' F'</b>",
   "- Gelbe Kanten ordnen: <b>R U R' U R U2 R'</b>, dann <b>U</b> (Passendes hinten und rechts)",
   "- Gelbe Ecken setzen: <b>U R U' L' U R' U' L</b> (Passendes vorne rechts)",
   "- Gelbe Ecken drehen: <b>R' D' R D</b> (2- oder 4-mal, dann U)",
   "Zum Üben eignet sich im Menü „Üben mit gelöstem Würfel“: Führe eine Folge aus und beobachte, welche Teile sich bewegen und welche liegen bleiben.",
   "Der Knopf „Tipp“ im Spiel folgt nicht dieser Methode, sondern einer viel kürzeren Computerlösung. Deren Zwischenstände sehen durcheinander aus."
  ],
  "beispiele": []
 }
];
