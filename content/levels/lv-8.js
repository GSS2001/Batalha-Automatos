/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-25T16:58:20.397Z",
 "generator": "Modo Desenvolvedor",
 "levels": [
  {
   "name": "Nível 3",
   "category": {
    "kind": "campaign",
    "ref": null
   },
   "description": "",
   "difficulty": 1,
   "rules": {
    "player": {
     "block": {
      "troop:sniper": true,
      "troop:devastator": true,
      "weapon:sniper": true,
      "weapon:devastator": true,
      "block:reload": true,
      "block:compare": true
     },
     "max": {}
    },
    "enemy": {
     "block": {
      "weapon:devastator": true,
      "weapon:sniper": true,
      "troop:devastator": true,
      "troop:sniper": true
     },
     "max": {}
    }
   },
   "mult": {},
   "stats": {},
   "ai": {
    "format": "batalha-automatos",
    "version": 1,
    "programs": {
     "player": {},
     "enemy": {
      "tower": {
       "id": "enemy.tower",
       "ctx": "tower",
       "cls": null,
       "version": 1,
       "nextId": 1,
       "nextE": 14,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "ec",
         "type": "enemiesCnt",
         "x": -108,
         "y": 118,
         "p": {
          "region": "own",
          "r": 11,
          "op": ">=",
          "v": 2
         }
        },
        {
         "id": "dg",
         "type": "towerDanger",
         "x": 24,
         "y": 366,
         "p": {
          "which": "own",
          "unit": "pct",
          "op": "<",
          "v": 60
         }
        },
        {
         "id": "d1",
         "type": "spawn",
         "x": -240,
         "y": 366,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "d2",
         "type": "spawn",
         "x": -240,
         "y": 614,
         "p": {
          "cls": "shotgun",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "rs",
         "type": "res",
         "x": 24,
         "y": 614,
         "p": {
          "op": ">=",
          "v": 11
         }
        },
        {
         "id": "h1",
         "type": "spawn",
         "x": -108,
         "y": 810,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "h2",
         "type": "spawn",
         "x": -108,
         "y": 1006,
         "p": {
          "cls": "gun",
          "variant": "mg",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "h3",
         "type": "spawn",
         "x": -108,
         "y": 1228,
         "p": {
          "cls": "shotgun",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "h4",
         "type": "spawn",
         "x": -108,
         "y": 1450,
         "p": {
          "cls": "sword",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "wr",
         "type": "waitRes",
         "x": 156,
         "y": 810,
         "p": {
          "v": 7,
          "tmo": 6
         }
        },
        {
         "id": "l1",
         "type": "spawn",
         "x": 156,
         "y": 1006,
         "p": {
          "cls": "sword",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "l2",
         "type": "spawn",
         "x": 156,
         "y": 1228,
         "p": {
          "cls": "gun",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "ec"
        },
        {
         "id": "e2",
         "from": "ec",
         "port": "true",
         "to": "d1"
        },
        {
         "id": "e3",
         "from": "ec",
         "port": "false",
         "to": "dg"
        },
        {
         "id": "e4",
         "from": "dg",
         "port": "true",
         "to": "d1"
        },
        {
         "id": "e5",
         "from": "d1",
         "port": "out",
         "to": "d2"
        },
        {
         "id": "e6",
         "from": "dg",
         "port": "false",
         "to": "rs"
        },
        {
         "id": "e7",
         "from": "rs",
         "port": "true",
         "to": "h1"
        },
        {
         "id": "e8",
         "from": "h1",
         "port": "out",
         "to": "h2"
        },
        {
         "id": "e9",
         "from": "h2",
         "port": "out",
         "to": "h3"
        },
        {
         "id": "e10",
         "from": "h3",
         "port": "out",
         "to": "h4"
        },
        {
         "id": "e11",
         "from": "rs",
         "port": "false",
         "to": "wr"
        },
        {
         "id": "e12",
         "from": "wr",
         "port": "out",
         "to": "l1"
        },
        {
         "id": "e13",
         "from": "l1",
         "port": "out",
         "to": "l2"
        }
       ]
      },
      "towerGun": {
       "id": "enemy.towerGun",
       "ctx": "tower",
       "cls": null,
       "version": 1,
       "nextId": 1,
       "nextE": 11,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "ec",
         "type": "enemiesCnt",
         "x": -108,
         "y": 118,
         "p": {
          "region": "own",
          "r": 10,
          "op": ">=",
          "v": 1
         }
        },
        {
         "id": "d",
         "type": "tDetect",
         "x": -240,
         "y": 366,
         "p": {
          "vis": 0
         }
        },
        {
         "id": "l",
         "type": "tLos",
         "x": -372,
         "y": 536,
         "p": {}
        },
        {
         "id": "f",
         "type": "tFire",
         "x": -372,
         "y": 680,
         "p": {}
        },
        {
         "id": "w1",
         "type": "wait",
         "x": -108,
         "y": 536,
         "p": {
          "s": 0.12
         }
        },
        {
         "id": "w2",
         "type": "wait",
         "x": 24,
         "y": 366,
         "p": {
          "s": 0.4
         }
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "ec"
        },
        {
         "id": "e2",
         "from": "ec",
         "port": "true",
         "to": "d"
        },
        {
         "id": "e3",
         "from": "ec",
         "port": "false",
         "to": "w2"
        },
        {
         "id": "e4",
         "from": "d",
         "port": "true",
         "to": "l"
        },
        {
         "id": "e5",
         "from": "d",
         "port": "false",
         "to": "w1"
        },
        {
         "id": "e6",
         "from": "l",
         "port": "true",
         "to": "f"
        },
        {
         "id": "e7",
         "from": "l",
         "port": "false",
         "to": "w1"
        },
        {
         "id": "e8",
         "from": "f",
         "port": "out",
         "to": "d"
        },
        {
         "id": "e9",
         "from": "w1",
         "port": "out",
         "to": "d"
        },
        {
         "id": "e10",
         "from": "w2",
         "port": "out",
         "to": "ec"
        }
       ]
      },
      "sword": {
       "id": "enemy.sword",
       "ctx": "robot",
       "cls": "sword",
       "version": 1,
       "nextId": 1,
       "nextE": 67,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "av",
         "type": "avoid",
         "x": -108,
         "y": 118,
         "p": {
          "d": 0.9
         }
        },
        {
         "id": "lo",
         "type": "hpPct",
         "x": -108,
         "y": 262,
         "p": {
          "who": "self",
          "op": "<",
          "v": 36
         }
        },
        {
         "id": "tk",
         "type": "hpPct",
         "x": -240,
         "y": 484,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 28
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 706,
         "p": {
          "r": 2.2
         }
        },
        {
         "id": "hc",
         "type": "compare",
         "x": -165,
         "y": 902,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "et",
         "type": "compare",
         "x": 24,
         "y": 1136,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 14
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 244,
         "y": 1416,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 442,
         "y": 1638,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 178,
         "y": 1638,
         "p": {
          "d": 7,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "uaR",
         "type": "underAttack",
         "x": 2,
         "y": 1852,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 266,
         "y": 1852,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "gh",
         "type": "goHeal",
         "x": -240,
         "y": 1136,
         "p": {
          "stop": 0.5,
          "none": "skip",
          "tmo": 5,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gb",
         "type": "goBase",
         "x": 530,
         "y": 1852,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gbF",
         "type": "goBase",
         "x": -1142,
         "y": 1638,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "wr",
         "type": "waitRecover",
         "x": -284,
         "y": 1416,
         "p": {
          "v": 92,
          "stops": [
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rOk",
         "type": "hpPct",
         "x": -20,
         "y": 1416,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 87
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -429,
         "y": 902,
         "p": {
          "who": "self",
          "op": "<",
          "v": 18
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -768,
         "y": 1136,
         "p": {
          "d": 16,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rUa",
         "type": "underAttack",
         "x": -1076,
         "y": 1416,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -504,
         "y": 1136,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -548,
         "y": 1416,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rgC",
         "type": "inRange",
         "x": -504,
         "y": 706,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -957,
         "y": 902,
         "p": {
          "hits": 2
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -693,
         "y": 902,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -614,
         "y": 1638,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "selL",
         "type": "select",
         "x": 24,
         "y": 484,
         "p": {
          "crit": "lowHp",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 288,
         "y": 706,
         "p": {
          "who": "any",
          "r": 0
         }
        },
        {
         "id": "selF",
         "type": "select",
         "x": 627,
         "y": 902,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "er",
         "type": "enemyRetreat",
         "x": 363,
         "y": 902,
         "p": {}
        },
        {
         "id": "ec",
         "type": "enemiesCnt",
         "x": 288,
         "y": 1136,
         "p": {
          "region": "unit",
          "r": 6,
          "op": ">=",
          "v": 3
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 24,
         "y": 706,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 99,
         "y": 902,
         "p": {
          "hits": 2,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 18
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 552,
         "y": 1136,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 36
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           },
           {
            "c": "enemiesCnt",
            "p": {
             "region": "unit",
             "r": 4,
             "op": ">=",
             "v": 3
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "wHold",
         "type": "wait",
         "x": 508,
         "y": 1416,
         "p": {
          "s": 0.3
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 816,
         "y": 1136,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 36
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "av"
        },
        {
         "id": "e2",
         "from": "av",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e3",
         "from": "lo",
         "port": "true",
         "to": "tk"
        },
        {
         "id": "e4",
         "from": "tk",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e5",
         "from": "tk",
         "port": "false",
         "to": "cl"
        },
        {
         "id": "e6",
         "from": "cl",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e7",
         "from": "cl",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e8",
         "from": "hc",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e9",
         "from": "hc",
         "port": "false",
         "to": "et"
        },
        {
         "id": "e10",
         "from": "et",
         "port": "true",
         "to": "selC"
        },
        {
         "id": "e11",
         "from": "et",
         "port": "false",
         "to": "thR"
        },
        {
         "id": "e12",
         "from": "thR",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e13",
         "from": "thR",
         "port": "false",
         "to": "ua0"
        },
        {
         "id": "e14",
         "from": "ua0",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e15",
         "from": "ua0",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e16",
         "from": "ret",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e17",
         "from": "ret",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e18",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e19",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e20",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e21",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e22",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e23",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e24",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e25",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e26",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e27",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e28",
         "from": "wr",
         "port": "out",
         "to": "selL"
        },
        {
         "id": "e29",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e30",
         "from": "rOk",
         "port": "true",
         "to": "selL"
        },
        {
         "id": "e31",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e32",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e33",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e34",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e35",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e36",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e37",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e38",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e39",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e40",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e41",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e42",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e43",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "true",
         "to": "atC"
        },
        {
         "id": "e45",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e46",
         "from": "meC",
         "port": "out",
         "to": "atC"
        },
        {
         "id": "e47",
         "from": "lo",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e48",
         "from": "selL",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e49",
         "from": "fa",
         "port": "false",
         "to": "selF"
        },
        {
         "id": "e50",
         "from": "selF",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e51",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e52",
         "from": "rg",
         "port": "false",
         "to": "er"
        },
        {
         "id": "e53",
         "from": "er",
         "port": "true",
         "to": "ec"
        },
        {
         "id": "e54",
         "from": "ec",
         "port": "true",
         "to": "wHold"
        },
        {
         "id": "e55",
         "from": "wHold",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e56",
         "from": "ec",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e57",
         "from": "er",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e58",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e59",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e60",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e61",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "selL",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e63",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e64",
         "from": "selF",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e65",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e66",
         "from": "at",
         "port": "out",
         "to": "lo"
        }
       ]
      },
      "shield": {
       "id": "enemy.shield",
       "ctx": "robot",
       "cls": "shield",
       "version": 1,
       "nextId": 1,
       "nextE": 71,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "av",
         "type": "avoid",
         "x": -108,
         "y": 118,
         "p": {
          "d": 0.9
         }
        },
        {
         "id": "lo",
         "type": "hpPct",
         "x": -108,
         "y": 262,
         "p": {
          "who": "self",
          "op": "<",
          "v": 32
         }
        },
        {
         "id": "tk",
         "type": "hpPct",
         "x": -240,
         "y": 484,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 28
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 706,
         "p": {
          "r": 2.2
         }
        },
        {
         "id": "hc",
         "type": "compare",
         "x": -165,
         "y": 902,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "et",
         "type": "compare",
         "x": -223,
         "y": 1124,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 14
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 85,
         "y": 1404,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 283,
         "y": 1626,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 19,
         "y": 1626,
         "p": {
          "d": 7,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "uaR",
         "type": "underAttack",
         "x": -157,
         "y": 1840,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 107,
         "y": 1840,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "gh",
         "type": "goHeal",
         "x": -487,
         "y": 1124,
         "p": {
          "stop": 0.5,
          "none": "skip",
          "tmo": 5,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gb",
         "type": "goBase",
         "x": 371,
         "y": 1840,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gbF",
         "type": "goBase",
         "x": -1301,
         "y": 1626,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "wr",
         "type": "waitRecover",
         "x": -443,
         "y": 1404,
         "p": {
          "v": 92,
          "stops": [
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rOk",
         "type": "hpPct",
         "x": -179,
         "y": 1404,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 87
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -429,
         "y": 902,
         "p": {
          "who": "self",
          "op": "<",
          "v": 18
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -1015,
         "y": 1124,
         "p": {
          "d": 16,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rUa",
         "type": "underAttack",
         "x": -1235,
         "y": 1404,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -751,
         "y": 1124,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -707,
         "y": 1404,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rgC",
         "type": "inRange",
         "x": -504,
         "y": 706,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -957,
         "y": 902,
         "p": {
          "hits": 2
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -693,
         "y": 902,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -773,
         "y": 1626,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "selL",
         "type": "select",
         "x": 24,
         "y": 484,
         "p": {
          "crit": "towerThreat",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 288,
         "y": 706,
         "p": {
          "who": "any",
          "r": 0
         }
        },
        {
         "id": "selF",
         "type": "select",
         "x": 627,
         "y": 902,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "er",
         "type": "enemyRetreat",
         "x": 363,
         "y": 902,
         "p": {}
        },
        {
         "id": "ec",
         "type": "enemiesCnt",
         "x": 569,
         "y": 1124,
         "p": {
          "region": "unit",
          "r": 6,
          "op": ">=",
          "v": 3
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 24,
         "y": 706,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 305,
         "y": 1124,
         "p": {
          "hits": 2,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 18
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 833,
         "y": 1124,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 32
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           },
           {
            "c": "enemiesCnt",
            "p": {
             "region": "unit",
             "r": 4,
             "op": ">=",
             "v": 3
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "wHold",
         "type": "wait",
         "x": 349,
         "y": 1404,
         "p": {
          "s": 0.3
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 1097,
         "y": 1124,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 32
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "sh",
         "type": "shPct",
         "x": 99,
         "y": 902,
         "p": {
          "who": "self",
          "op": "<",
          "v": 55
         }
        },
        {
         "id": "df",
         "type": "defend",
         "x": 41,
         "y": 1124,
         "p": {
          "s": 1.8,
          "stops": [
           {
            "c": "enemyDead",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "shPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 85
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "av"
        },
        {
         "id": "e2",
         "from": "av",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e3",
         "from": "lo",
         "port": "true",
         "to": "tk"
        },
        {
         "id": "e4",
         "from": "tk",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e5",
         "from": "tk",
         "port": "false",
         "to": "cl"
        },
        {
         "id": "e6",
         "from": "cl",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e7",
         "from": "cl",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e8",
         "from": "hc",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e9",
         "from": "hc",
         "port": "false",
         "to": "et"
        },
        {
         "id": "e10",
         "from": "et",
         "port": "true",
         "to": "selC"
        },
        {
         "id": "e11",
         "from": "et",
         "port": "false",
         "to": "thR"
        },
        {
         "id": "e12",
         "from": "thR",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e13",
         "from": "thR",
         "port": "false",
         "to": "ua0"
        },
        {
         "id": "e14",
         "from": "ua0",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e15",
         "from": "ua0",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e16",
         "from": "ret",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e17",
         "from": "ret",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e18",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e19",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e20",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e21",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e22",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e23",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e24",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e25",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e26",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e27",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e28",
         "from": "wr",
         "port": "out",
         "to": "selL"
        },
        {
         "id": "e29",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e30",
         "from": "rOk",
         "port": "true",
         "to": "selL"
        },
        {
         "id": "e31",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e32",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e33",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e34",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e35",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e36",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e37",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e38",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e39",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e40",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e41",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e42",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e43",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "true",
         "to": "atC"
        },
        {
         "id": "e45",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e46",
         "from": "meC",
         "port": "out",
         "to": "atC"
        },
        {
         "id": "e47",
         "from": "lo",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e48",
         "from": "selL",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e49",
         "from": "fa",
         "port": "false",
         "to": "selF"
        },
        {
         "id": "e50",
         "from": "selF",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e51",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e52",
         "from": "rg",
         "port": "false",
         "to": "er"
        },
        {
         "id": "e53",
         "from": "er",
         "port": "true",
         "to": "ec"
        },
        {
         "id": "e54",
         "from": "ec",
         "port": "true",
         "to": "wHold"
        },
        {
         "id": "e55",
         "from": "wHold",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e56",
         "from": "ec",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e57",
         "from": "er",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e58",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e59",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e60",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e61",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "selL",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e63",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e64",
         "from": "selF",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e65",
         "from": "rg",
         "port": "true",
         "to": "sh"
        },
        {
         "id": "e66",
         "from": "sh",
         "port": "true",
         "to": "df"
        },
        {
         "id": "e67",
         "from": "df",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e68",
         "from": "df",
         "port": "stop",
         "to": "at"
        },
        {
         "id": "e69",
         "from": "sh",
         "port": "false",
         "to": "at"
        },
        {
         "id": "e70",
         "from": "at",
         "port": "out",
         "to": "lo"
        }
       ]
      },
      "shotgun": {
       "id": "enemy.shotgun",
       "ctx": "robot",
       "cls": "shotgun",
       "version": 1,
       "nextId": 1,
       "nextE": 72,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "av",
         "type": "avoid",
         "x": -108,
         "y": 118,
         "p": {
          "d": 0.9
         }
        },
        {
         "id": "lo",
         "type": "hpPct",
         "x": -108,
         "y": 262,
         "p": {
          "who": "self",
          "op": "<",
          "v": 36
         }
        },
        {
         "id": "tk",
         "type": "hpPct",
         "x": -240,
         "y": 484,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 28
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 706,
         "p": {
          "r": 2.2
         }
        },
        {
         "id": "hc",
         "type": "compare",
         "x": -165,
         "y": 946,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "et",
         "type": "compare",
         "x": -99,
         "y": 1186,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 14
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 222,
         "y": 1446,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 380,
         "y": 1706,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 116,
         "y": 1706,
         "p": {
          "d": 7,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "uaR",
         "type": "underAttack",
         "x": -60,
         "y": 1920,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 204,
         "y": 1920,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "gh",
         "type": "goHeal",
         "x": -363,
         "y": 1186,
         "p": {
          "stop": 0.5,
          "none": "skip",
          "tmo": 5,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gb",
         "type": "goBase",
         "x": 468,
         "y": 1920,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gbF",
         "type": "goBase",
         "x": -1204,
         "y": 1706,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "wr",
         "type": "waitRecover",
         "x": -306,
         "y": 1446,
         "p": {
          "v": 92,
          "stops": [
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rOk",
         "type": "hpPct",
         "x": -42,
         "y": 1446,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 87
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -429,
         "y": 946,
         "p": {
          "who": "self",
          "op": "<",
          "v": 22
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -891,
         "y": 1186,
         "p": {
          "d": 16,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rUa",
         "type": "underAttack",
         "x": -1098,
         "y": 1446,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -627,
         "y": 1186,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -570,
         "y": 1446,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rgC",
         "type": "inRange",
         "x": -504,
         "y": 706,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -957,
         "y": 946,
         "p": {
          "hits": 1
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -693,
         "y": 946,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -676,
         "y": 1706,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "selL",
         "type": "select",
         "x": 24,
         "y": 484,
         "p": {
          "crit": "lowHp",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 288,
         "y": 706,
         "p": {
          "who": "any",
          "r": 0
         }
        },
        {
         "id": "selF",
         "type": "select",
         "x": 627,
         "y": 946,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "er",
         "type": "enemyRetreat",
         "x": 693,
         "y": 1186,
         "p": {}
        },
        {
         "id": "ec",
         "type": "enemiesCnt",
         "x": 486,
         "y": 1446,
         "p": {
          "region": "unit",
          "r": 8,
          "op": ">=",
          "v": 3
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 363,
         "y": 946,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 429,
         "y": 1186,
         "p": {
          "hits": 2,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 22
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 750,
         "y": 1446,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 2.4,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 36
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "wHold",
         "type": "wait",
         "x": 644,
         "y": 1706,
         "p": {
          "s": 0.3
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 957,
         "y": 1186,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 36
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "nr",
         "type": "dist",
         "x": 24,
         "y": 706,
         "p": {
          "bands": 1,
          "op": "<",
          "v": 5
         }
        },
        {
         "id": "rl",
         "type": "reload",
         "x": 165,
         "y": 1186,
         "p": {}
        },
        {
         "id": "kd",
         "type": "keepDist",
         "x": 99,
         "y": 946,
         "p": {
          "d": 3,
          "s": 0.5,
          "stops": [
           {
            "c": "enemyDead",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "av"
        },
        {
         "id": "e2",
         "from": "av",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e3",
         "from": "lo",
         "port": "true",
         "to": "tk"
        },
        {
         "id": "e4",
         "from": "tk",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e5",
         "from": "tk",
         "port": "false",
         "to": "cl"
        },
        {
         "id": "e6",
         "from": "cl",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e7",
         "from": "cl",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e8",
         "from": "hc",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e9",
         "from": "hc",
         "port": "false",
         "to": "et"
        },
        {
         "id": "e10",
         "from": "et",
         "port": "true",
         "to": "selC"
        },
        {
         "id": "e11",
         "from": "et",
         "port": "false",
         "to": "thR"
        },
        {
         "id": "e12",
         "from": "thR",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e13",
         "from": "thR",
         "port": "false",
         "to": "ua0"
        },
        {
         "id": "e14",
         "from": "ua0",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e15",
         "from": "ua0",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e16",
         "from": "ret",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e17",
         "from": "ret",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e18",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e19",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e20",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e21",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e22",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e23",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e24",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e25",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e26",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e27",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e28",
         "from": "wr",
         "port": "out",
         "to": "selL"
        },
        {
         "id": "e29",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e30",
         "from": "rOk",
         "port": "true",
         "to": "selL"
        },
        {
         "id": "e31",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e32",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e33",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e34",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e35",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e36",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e37",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e38",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e39",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e40",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e41",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e42",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e43",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "true",
         "to": "atC"
        },
        {
         "id": "e45",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e46",
         "from": "meC",
         "port": "out",
         "to": "atC"
        },
        {
         "id": "e47",
         "from": "lo",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e48",
         "from": "selL",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e49",
         "from": "fa",
         "port": "false",
         "to": "selF"
        },
        {
         "id": "e50",
         "from": "selF",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e51",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e52",
         "from": "rg",
         "port": "false",
         "to": "er"
        },
        {
         "id": "e53",
         "from": "er",
         "port": "true",
         "to": "ec"
        },
        {
         "id": "e54",
         "from": "ec",
         "port": "true",
         "to": "wHold"
        },
        {
         "id": "e55",
         "from": "wHold",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e56",
         "from": "ec",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e57",
         "from": "er",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e58",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e59",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e60",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e61",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "selL",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e63",
         "from": "fa",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e64",
         "from": "selF",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e65",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e66",
         "from": "kd",
         "port": "out",
         "to": "rl"
        },
        {
         "id": "e67",
         "from": "kd",
         "port": "stop",
         "to": "selL"
        },
        {
         "id": "e68",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e69",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e70",
         "from": "at",
         "port": "out",
         "to": "rl"
        },
        {
         "id": "e71",
         "from": "rl",
         "port": "out",
         "to": "lo"
        }
       ]
      },
      "gun": {
       "id": "enemy.gun",
       "ctx": "robot",
       "cls": "gun",
       "version": 1,
       "nextId": 1,
       "nextE": 71,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "av",
         "type": "avoid",
         "x": -108,
         "y": 118,
         "p": {
          "d": 0.9
         }
        },
        {
         "id": "lo",
         "type": "hpPct",
         "x": -108,
         "y": 262,
         "p": {
          "who": "self",
          "op": "<",
          "v": 38
         }
        },
        {
         "id": "tk",
         "type": "hpPct",
         "x": -240,
         "y": 484,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 28
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 706,
         "p": {
          "r": 4.5
         }
        },
        {
         "id": "hc",
         "type": "compare",
         "x": -165,
         "y": 946,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "et",
         "type": "compare",
         "x": 24,
         "y": 1226,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 14
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 269,
         "y": 1486,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 428,
         "y": 1766,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 164,
         "y": 1766,
         "p": {
          "d": 7,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "uaR",
         "type": "underAttack",
         "x": -12,
         "y": 1980,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 252,
         "y": 1980,
         "p": {
          "src": "healCloser",
          "bands": 1,
          "op": "==",
          "v": 1
         }
        },
        {
         "id": "gh",
         "type": "goHeal",
         "x": -240,
         "y": 1226,
         "p": {
          "stop": 0.5,
          "none": "skip",
          "tmo": 5,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gb",
         "type": "goBase",
         "x": 516,
         "y": 1980,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "gbF",
         "type": "goBase",
         "x": -1156,
         "y": 1766,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 87
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "wr",
         "type": "waitRecover",
         "x": -259,
         "y": 1486,
         "p": {
          "v": 92,
          "stops": [
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rOk",
         "type": "hpPct",
         "x": 5,
         "y": 1486,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 87
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -429,
         "y": 946,
         "p": {
          "who": "self",
          "op": "<",
          "v": 24
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -768,
         "y": 1226,
         "p": {
          "d": 16,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 2.1
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rUa",
         "type": "underAttack",
         "x": -1051,
         "y": 1486,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -504,
         "y": 1226,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -523,
         "y": 1486,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rgC",
         "type": "inRange",
         "x": -504,
         "y": 706,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -957,
         "y": 946,
         "p": {
          "hits": 2
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -693,
         "y": 946,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -628,
         "y": 1766,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "selL",
         "type": "select",
         "x": 24,
         "y": 484,
         "p": {
          "crit": "lowHp",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 288,
         "y": 706,
         "p": {
          "who": "any",
          "r": 0
         }
        },
        {
         "id": "selF",
         "type": "select",
         "x": 627,
         "y": 946,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "er",
         "type": "enemyRetreat",
         "x": 552,
         "y": 1226,
         "p": {}
        },
        {
         "id": "ec",
         "type": "enemiesCnt",
         "x": 533,
         "y": 1486,
         "p": {
          "region": "unit",
          "r": 8,
          "op": ">=",
          "v": 3
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 363,
         "y": 946,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 288,
         "y": 1226,
         "p": {
          "hits": 2,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 24
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 797,
         "y": 1486,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 5.5,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 38
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           },
           {
            "c": "threat",
            "p": {
             "r": 3
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "wHold",
         "type": "wait",
         "x": 692,
         "y": 1766,
         "p": {
          "s": 0.3
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 816,
         "y": 1226,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 38
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "nr",
         "type": "dist",
         "x": 24,
         "y": 706,
         "p": {
          "bands": 1,
          "op": "<",
          "v": 5
         }
        },
        {
         "id": "kd",
         "type": "keepDist",
         "x": 99,
         "y": 946,
         "p": {
          "d": 5.5,
          "s": 0.7,
          "stops": [
           {
            "c": "enemyDead",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 24
            },
            "neg": false,
            "g": "or"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 28
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "av"
        },
        {
         "id": "e2",
         "from": "av",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e3",
         "from": "lo",
         "port": "true",
         "to": "tk"
        },
        {
         "id": "e4",
         "from": "tk",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e5",
         "from": "tk",
         "port": "false",
         "to": "cl"
        },
        {
         "id": "e6",
         "from": "cl",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e7",
         "from": "cl",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e8",
         "from": "hc",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e9",
         "from": "hc",
         "port": "false",
         "to": "et"
        },
        {
         "id": "e10",
         "from": "et",
         "port": "true",
         "to": "selC"
        },
        {
         "id": "e11",
         "from": "et",
         "port": "false",
         "to": "thR"
        },
        {
         "id": "e12",
         "from": "thR",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e13",
         "from": "thR",
         "port": "false",
         "to": "ua0"
        },
        {
         "id": "e14",
         "from": "ua0",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e15",
         "from": "ua0",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e16",
         "from": "ret",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e17",
         "from": "ret",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e18",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e19",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e20",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e21",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e22",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e23",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e24",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e25",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e26",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e27",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e28",
         "from": "wr",
         "port": "out",
         "to": "selL"
        },
        {
         "id": "e29",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e30",
         "from": "rOk",
         "port": "true",
         "to": "selL"
        },
        {
         "id": "e31",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e32",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e33",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e34",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e35",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e36",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e37",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e38",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e39",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e40",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e41",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e42",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e43",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "true",
         "to": "atC"
        },
        {
         "id": "e45",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e46",
         "from": "meC",
         "port": "out",
         "to": "atC"
        },
        {
         "id": "e47",
         "from": "lo",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e48",
         "from": "selL",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e49",
         "from": "fa",
         "port": "false",
         "to": "selF"
        },
        {
         "id": "e50",
         "from": "selF",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e51",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e52",
         "from": "rg",
         "port": "false",
         "to": "er"
        },
        {
         "id": "e53",
         "from": "er",
         "port": "true",
         "to": "ec"
        },
        {
         "id": "e54",
         "from": "ec",
         "port": "true",
         "to": "wHold"
        },
        {
         "id": "e55",
         "from": "wHold",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e56",
         "from": "ec",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e57",
         "from": "er",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e58",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e59",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e60",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e61",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "selL",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e63",
         "from": "fa",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e64",
         "from": "selF",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e65",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e66",
         "from": "kd",
         "port": "out",
         "to": "rg"
        },
        {
         "id": "e67",
         "from": "kd",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e68",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e69",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e70",
         "from": "at",
         "port": "out",
         "to": "lo"
        }
       ]
      },
      "sniper": {
       "id": "enemy.sniper",
       "ctx": "robot",
       "cls": "sniper",
       "version": 1,
       "nextId": 1,
       "nextE": 1,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": 0,
         "y": 0,
         "p": {}
        }
       ],
       "edges": []
      },
      "devastator": {
       "id": "enemy.devastator",
       "ctx": "robot",
       "cls": "devastator",
       "version": 1,
       "nextId": 1,
       "nextE": 1,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": 0,
         "y": 0,
         "p": {}
        }
       ],
       "edges": []
      }
     }
    }
   },
   "playerAi": {
    "enabled": false,
    "ai": null
   },
   "manualProd": false,
   "modes": [],
   "modeOverrides": {},
   "econ": {
    "start": 5,
    "interval": 1.5,
    "amount": 1,
    "max": 15
   },
   "towerHp": {
    "player": 500,
    "enemy": 500
   },
   "victory": {
    "type": "tower"
   },
   "defeat": {
    "type": "tower"
   },
   "unlock": {
    "after": "lv-7"
   },
   "next": "lv-9",
   "id": "lv-8",
   "map": {
    "arena": {
     "w": 48,
     "h": 24
    },
    "obstacles": [
     [
      22,
      2,
      4,
      6
     ],
     [
      22,
      16,
      4,
      6
     ],
     [
      12,
      9,
      2,
      6
     ],
     [
      34,
      9,
      2,
      6
     ]
    ],
    "towers": {
     "player": {
      "x": 4,
      "y": 12
     },
     "enemy": {
      "x": 44,
      "y": 12
     }
    },
    "heals": [
     {
      "x": 24,
      "y": 12,
      "r": 2,
      "hp": 7,
      "shield": 9,
      "team": "any"
     }
    ],
    "spawns": [],
    "props": [
     {
      "id": "p1",
      "type": "scrap-pile",
      "x": 9.5,
      "y": 14.1,
      "name": "",
      "rot": 58,
      "scale": 1.09,
      "variant": "light"
     },
     {
      "id": "p2",
      "type": "scrap-pile",
      "x": 8.3,
      "y": 8.6,
      "name": "",
      "rot": 157,
      "scale": 0.94,
      "variant": "intact"
     },
     {
      "id": "p3",
      "type": "scrap-pile",
      "x": 8.6,
      "y": 22.6,
      "name": "",
      "rot": 261,
      "scale": 1.17,
      "variant": "intact"
     },
     {
      "id": "p4",
      "type": "scrap-pile",
      "x": 42.9,
      "y": 21.4,
      "name": "",
      "rot": 29,
      "scale": 0.98,
      "variant": "light"
     },
     {
      "id": "p5",
      "type": "scrap-pile",
      "x": 32.3,
      "y": 13.4,
      "name": "",
      "rot": 145,
      "scale": 1.17,
      "variant": "light"
     },
     {
      "id": "p6",
      "type": "robot-scrap",
      "x": 4.1,
      "y": 3.1,
      "name": "",
      "rot": 96,
      "scale": 0.82,
      "variant": "intact"
     },
     {
      "id": "p7",
      "type": "robot-scrap",
      "x": 27.2,
      "y": 6.6,
      "name": "",
      "rot": 85,
      "scale": 1.27,
      "variant": "intact"
     },
     {
      "id": "p8",
      "type": "robot-scrap",
      "x": 13.3,
      "y": 22.7,
      "name": "",
      "rot": 274,
      "scale": 0.86,
      "variant": "intact"
     },
     {
      "id": "p9",
      "type": "robot-scrap",
      "x": 14.6,
      "y": 8.2,
      "name": "",
      "rot": 353,
      "scale": 0.94,
      "variant": "intact"
     },
     {
      "id": "p10",
      "type": "robot-scrap",
      "x": 37.3,
      "y": 18.7,
      "name": "",
      "rot": 233,
      "scale": 0.96,
      "variant": "intact"
     },
     {
      "id": "p11",
      "type": "barricade",
      "x": 18.5,
      "y": 12,
      "name": "",
      "rot": 90,
      "scale": 1,
      "variant": "intact",
      "collide": true,
      "blockLos": true,
      "destructible": false,
      "hp": 200,
      "onDestroy": "remove",
      "debris": 20
     },
     {
      "id": "p12",
      "type": "barricade",
      "x": 29.5,
      "y": 12,
      "name": "",
      "rot": 90,
      "scale": 1,
      "variant": "intact",
      "collide": true,
      "blockLos": true,
      "destructible": false,
      "hp": 200,
      "onDestroy": "remove",
      "debris": 20
     }
    ],
    "leds": [
     {
      "id": "led1",
      "name": "Anel",
      "type": "poly",
      "color": "#3aa7d9",
      "width": 0.1,
      "glow": 0.8,
      "anim": "pulse",
      "speed": 1,
      "nodes": true,
      "closed": true,
      "pts": [
       [
        6,
        3
       ],
       [
        42,
        3
       ],
       [
        45,
        6
       ],
       [
        45,
        18
       ],
       [
        42,
        21
       ],
       [
        6,
        21
       ],
       [
        3,
        18
       ],
       [
        3,
        6
       ]
      ]
     },
     {
      "id": "led2",
      "name": "Eixo central 1",
      "type": "poly",
      "color": "#3aa7d9",
      "width": 0.1,
      "glow": 0.8,
      "anim": "pulse",
      "speed": 1,
      "nodes": false,
      "closed": false,
      "pts": [
       [
        24,
        3
       ],
       [
        24,
        8
       ]
      ]
     },
     {
      "id": "led3",
      "name": "Eixo central 2",
      "type": "poly",
      "color": "#3aa7d9",
      "width": 0.1,
      "glow": 0.8,
      "anim": "pulse",
      "speed": 1,
      "nodes": false,
      "closed": false,
      "pts": [
       [
        24,
        16
       ],
       [
        24,
        21
       ]
      ]
     },
     {
      "id": "led4",
      "name": "Círculo central",
      "type": "ellipse",
      "color": "#3aa7d9",
      "width": 0.1,
      "glow": 0.8,
      "anim": "pulse",
      "speed": 1,
      "nodes": false,
      "c": [
       24,
       12
      ],
      "rx": 4,
      "ry": 4,
      "rot": 0
     }
    ]
   },
   "campaign": {
    "enabled": true,
    "start": "n16",
    "nodes": [
     {
      "id": "n1",
      "kind": "mission",
      "type": "mission",
      "name": "Ataque a torre inimiga",
      "x": 280,
      "y": 180,
      "cfg": {
       "title": "Ataque a torre inimiga com o robô Centurião",
       "description": "",
       "order": "free",
       "optional": false,
       "repeat": false,
       "successMsg": "Parabéns você concluiu a primeira missão!",
       "popup": false,
       "popupSeconds": 4,
       "objectives": [
        {
         "id": "o1",
         "text": "Ataque a torre inimiga",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "attacked_tower",
            "not": false,
            "towerTeam": "enemy",
            "team": "player",
            "cls": "shotgun",
            "count": 1,
            "scope": "since"
           }
          ]
         }
        }
       ]
      },
      "next": {
       "out": "n10"
      }
     },
     {
      "id": "n3",
      "kind": "progress",
      "type": "finish",
      "name": "Concluir nível",
      "x": 770,
      "y": 200,
      "cfg": {
       "message": "",
       "requireAll": true
      },
      "next": {}
     },
     {
      "id": "n10",
      "kind": "mission",
      "type": "mission",
      "name": "Destruir a torre inimiga",
      "x": 530,
      "y": 180,
      "cfg": {
       "title": "Destrua a torre inimiga para ganhar",
       "description": "",
       "order": "free",
       "optional": false,
       "repeat": false,
       "successMsg": "",
       "popup": false,
       "popupSeconds": 4,
       "objectives": [
        {
         "id": "o1",
         "text": "",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "tower_destroyed",
            "not": false,
            "towerTeam": "enemy"
           }
          ]
         }
        }
       ]
      },
      "next": {
       "out": "n3"
      }
     },
     {
      "id": "n12",
      "kind": "mission",
      "type": "mission",
      "name": "Gere o robo Centurião",
      "x": 530,
      "y": 30,
      "cfg": {
       "title": "Gere o robô Mosqueteiro",
       "description": "",
       "order": "free",
       "optional": false,
       "repeat": false,
       "successMsg": "",
       "popup": false,
       "popupSeconds": 4,
       "objectives": [
        {
         "id": "o1",
         "text": "Gere o robô Mosqueteiro",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "robot_spawned",
            "not": false,
            "team": "player",
            "cls": "gun",
            "count": 1,
            "scope": "since"
           }
          ]
         }
        }
       ]
      },
      "next": {
       "out": "n15"
      }
     },
     {
      "id": "n14",
      "kind": "action",
      "type": "message",
      "name": "Novo Robo desbloqueado",
      "x": 280,
      "y": 30,
      "cfg": {
       "text": "Robô Mosqueteiro desbloqueado",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "",
       "advance": "none",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "none",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n12"
      }
     },
     {
      "id": "n15",
      "kind": "mission",
      "type": "mission",
      "name": "Programe o robô Centurião",
      "x": 770,
      "y": 30,
      "cfg": {
       "title": "Programe o robô Mosqueteiro",
       "description": "",
       "order": "free",
       "optional": false,
       "repeat": false,
       "successMsg": "",
       "popup": false,
       "popupSeconds": 4,
       "objectives": [
        {
         "id": "o1",
         "text": "Ataque o inimigo com o robô Centurião",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "attacked_enemy",
            "not": false,
            "team": "player",
            "cls": "gun",
            "count": 1,
            "scope": "since"
           }
          ]
         }
        }
       ]
      },
      "next": {
       "out": "n1"
      }
     },
     {
      "id": "n16",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 24,
      "y": 24,
      "cfg": {
       "text": "",
       "tone": "info",
       "seconds": 10,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "Canhão da Torre Ativado",
       "advance": "time",
       "advanceSeconds": 10,
       "mode": "normal",
       "minimizable": false,
       "pause": "none",
       "link": "",
       "nextBtn": true
      },
      "next": {
       "out": "n14"
      }
     }
    ],
    "towerEnds": true,
    "stars": {
     "enabled": false,
     "max": 3
    },
    "persist": {
     "death": "keep",
     "restart": "keep",
     "exit": "keep"
    },
    "messages": {
     "success": "",
     "failure": ""
    }
   },
   "rev": 165
  }
 ]
});
