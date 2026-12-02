/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-25T16:57:53.395Z",
 "generator": "Modo Desenvolvedor",
 "levels": [
  {
   "name": "Nível 1",
   "category": {
    "kind": "campaign",
    "ref": null
   },
   "description": "",
   "difficulty": 1,
   "rules": {
    "player": {
     "block": {
      "troop:shotgun": true,
      "troop:gun": true,
      "troop:sniper": true,
      "troop:devastator": true,
      "weapon:shotgun": true,
      "weapon:gun.pistol": true,
      "weapon:gun.mg": true,
      "weapon:sniper": true,
      "weapon:devastator": true,
      "weapon:towerGun": true,
      "block:reload": true,
      "block:underAttack": true,
      "block:inRange": true,
      "block:threat": true,
      "block:baseState": true,
      "block:dist": true,
      "block:shPct": true,
      "block:res": true,
      "block:towerDanger": true,
      "block:enemiesCnt": true,
      "block:waitCond": true,
      "block:compare": true,
      "block:avoid": true,
      "block:goHeal": true,
      "block:allyDist": true,
      "block:allyClass": true,
      "block:enemyClass": true,
      "block:moving": true,
      "block:alliesCnt": true,
      "block:allyHpPct": true
     },
     "max": {}
    },
    "enemy": {
     "block": {
      "weapon:devastator": true,
      "weapon:sniper": true,
      "weapon:gun.mg": true,
      "weapon:gun.pistol": true,
      "weapon:shotgun": true,
      "troop:devastator": true,
      "troop:sniper": true,
      "troop:gun": true,
      "troop:shotgun": true,
      "weapon:towerGun": true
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
       "nextE": 7,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "dg",
         "type": "towerDanger",
         "x": -108,
         "y": 118,
         "p": {
          "which": "own",
          "unit": "pct",
          "op": "<",
          "v": 45
         }
        },
        {
         "id": "a1",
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
         "id": "a2",
         "type": "spawn",
         "x": -240,
         "y": 562,
         "p": {
          "cls": "sword",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "b1",
         "type": "spawn",
         "x": 24,
         "y": 366,
         "p": {
          "cls": "sword",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "b2",
         "type": "spawn",
         "x": 24,
         "y": 562,
         "p": {
          "cls": "sword",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "b3",
         "type": "spawn",
         "x": 24,
         "y": 758,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "wait",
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
         "to": "dg"
        },
        {
         "id": "e2",
         "from": "dg",
         "port": "true",
         "to": "a1"
        },
        {
         "id": "e3",
         "from": "a1",
         "port": "out",
         "to": "a2"
        },
        {
         "id": "e4",
         "from": "dg",
         "port": "false",
         "to": "b1"
        },
        {
         "id": "e5",
         "from": "b1",
         "port": "out",
         "to": "b2"
        },
        {
         "id": "e6",
         "from": "b2",
         "port": "out",
         "to": "b3"
        }
       ]
      },
      "towerGun": {
       "id": "enemy.towerGun",
       "ctx": "tower",
       "cls": null,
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
      "sword": {
       "id": "enemy.sword",
       "ctx": "robot",
       "cls": "sword",
       "version": 1,
       "nextId": 1,
       "nextE": 53,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "lo",
         "type": "hpPct",
         "x": -108,
         "y": 118,
         "p": {
          "who": "self",
          "op": "<",
          "v": 30
         }
        },
        {
         "id": "tk",
         "type": "hpPct",
         "x": -240,
         "y": 340,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 25
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 562,
         "p": {
          "r": 2.2
         }
        },
        {
         "id": "hc",
         "type": "compare",
         "x": -20,
         "y": 784,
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
         "x": 244,
         "y": 1044,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 13
         }
        },
        {
         "id": "rb",
         "type": "retreat",
         "x": 508,
         "y": 1304,
         "p": {
          "d": 6,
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
         "x": 442,
         "y": 1526,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 706,
         "y": 1526,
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
         "x": -20,
         "y": 1044,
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
             "v": 85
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
         "x": 706,
         "y": 1748,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 85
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
         "x": -878,
         "y": 1526,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 85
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
         "x": -20,
         "y": 1304,
         "p": {
          "v": 95,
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
         "x": 244,
         "y": 1304,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 85
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -284,
         "y": 784,
         "p": {
          "who": "self",
          "op": "<",
          "v": 18
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -548,
         "y": 1044,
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
         "x": -812,
         "y": 1304,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -284,
         "y": 1044,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -284,
         "y": 1304,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 24,
         "y": 340,
         "p": {
          "who": "any",
          "r": 0
         }
        },
        {
         "id": "sel",
         "type": "select",
         "x": 288,
         "y": 562,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 24,
         "y": 562,
         "p": {}
        },
        {
         "id": "rgC",
         "type": "inRange",
         "x": -504,
         "y": 562,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": -548,
         "y": 784,
         "p": {
          "hits": 1
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 244,
         "y": 784,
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
             "v": 30
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 25
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -812,
         "y": 784,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 508,
         "y": 784,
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
             "v": 30
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -350,
         "y": 1526,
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
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e2",
         "from": "lo",
         "port": "true",
         "to": "tk"
        },
        {
         "id": "e3",
         "from": "tk",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e4",
         "from": "tk",
         "port": "false",
         "to": "cl"
        },
        {
         "id": "e5",
         "from": "cl",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e6",
         "from": "cl",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e7",
         "from": "hc",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e8",
         "from": "hc",
         "port": "false",
         "to": "et"
        },
        {
         "id": "e9",
         "from": "et",
         "port": "true",
         "to": "selC"
        },
        {
         "id": "e10",
         "from": "et",
         "port": "false",
         "to": "rb"
        },
        {
         "id": "e11",
         "from": "rb",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e12",
         "from": "rb",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e13",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e14",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e15",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e16",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e17",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e18",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e19",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e20",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e21",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e22",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e23",
         "from": "wr",
         "port": "out",
         "to": "fa"
        },
        {
         "id": "e24",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e25",
         "from": "rOk",
         "port": "true",
         "to": "fa"
        },
        {
         "id": "e26",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e27",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e28",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e29",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e30",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e31",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e32",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e33",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e34",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e35",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e36",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e37",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e38",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e39",
         "from": "lo",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e40",
         "from": "fa",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e41",
         "from": "sel",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e42",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e43",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e45",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e46",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e47",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e48",
         "from": "meC",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e49",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e50",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e51",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e52",
         "from": "sel",
         "port": "true",
         "to": "rg"
        }
       ]
      },
      "shield": {
       "id": "enemy.shield",
       "ctx": "robot",
       "cls": "shield",
       "version": 1,
       "nextId": 1,
       "nextE": 57,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "lo",
         "type": "hpPct",
         "x": -108,
         "y": 118,
         "p": {
          "who": "self",
          "op": "<",
          "v": 30
         }
        },
        {
         "id": "tk",
         "type": "hpPct",
         "x": -240,
         "y": 340,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 25
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 562,
         "p": {
          "r": 2.2
         }
        },
        {
         "id": "hc",
         "type": "compare",
         "x": -165,
         "y": 784,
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
         "x": 47,
         "y": 1044,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 13
         }
        },
        {
         "id": "rb",
         "type": "retreat",
         "x": 311,
         "y": 1304,
         "p": {
          "d": 6,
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
         "x": 245,
         "y": 1526,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 509,
         "y": 1526,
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
         "x": -217,
         "y": 1044,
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
             "v": 85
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
         "x": 509,
         "y": 1748,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 85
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
         "x": -1075,
         "y": 1526,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 85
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
         "x": -217,
         "y": 1304,
         "p": {
          "v": 95,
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
         "x": 47,
         "y": 1304,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 85
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -429,
         "y": 784,
         "p": {
          "who": "self",
          "op": "<",
          "v": 18
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -745,
         "y": 1044,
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
         "x": -1009,
         "y": 1304,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -481,
         "y": 1044,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -481,
         "y": 1304,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 24,
         "y": 340,
         "p": {
          "who": "any",
          "r": 0
         }
        },
        {
         "id": "sel",
         "type": "select",
         "x": 288,
         "y": 562,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 24,
         "y": 562,
         "p": {}
        },
        {
         "id": "rgC",
         "type": "inRange",
         "x": -504,
         "y": 562,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": -957,
         "y": 784,
         "p": {
          "hits": 1
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 363,
         "y": 784,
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
             "v": 30
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 25
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -693,
         "y": 784,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 627,
         "y": 784,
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
             "v": 30
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -547,
         "y": 1526,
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
         "id": "sh",
         "type": "shPct",
         "x": 99,
         "y": 784,
         "p": {
          "who": "self",
          "op": "<",
          "v": 50
         }
        },
        {
         "id": "df",
         "type": "defend",
         "x": 311,
         "y": 1044,
         "p": {
          "s": 1.8,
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
         "to": "lo"
        },
        {
         "id": "e2",
         "from": "lo",
         "port": "true",
         "to": "tk"
        },
        {
         "id": "e3",
         "from": "tk",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e4",
         "from": "tk",
         "port": "false",
         "to": "cl"
        },
        {
         "id": "e5",
         "from": "cl",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e6",
         "from": "cl",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e7",
         "from": "hc",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e8",
         "from": "hc",
         "port": "false",
         "to": "et"
        },
        {
         "id": "e9",
         "from": "et",
         "port": "true",
         "to": "selC"
        },
        {
         "id": "e10",
         "from": "et",
         "port": "false",
         "to": "rb"
        },
        {
         "id": "e11",
         "from": "rb",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e12",
         "from": "rb",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e13",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e14",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e15",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e16",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e17",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e18",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e19",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e20",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e21",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e22",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e23",
         "from": "wr",
         "port": "out",
         "to": "fa"
        },
        {
         "id": "e24",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e25",
         "from": "rOk",
         "port": "true",
         "to": "fa"
        },
        {
         "id": "e26",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e27",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e28",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e29",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e30",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e31",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e32",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e33",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e34",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e35",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e36",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e37",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e38",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e39",
         "from": "lo",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e40",
         "from": "fa",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e41",
         "from": "sel",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e42",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e43",
         "from": "rgC",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e45",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e46",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e47",
         "from": "meC",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e48",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e49",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e50",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e51",
         "from": "sel",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e52",
         "from": "rg",
         "port": "true",
         "to": "sh"
        },
        {
         "id": "e53",
         "from": "sh",
         "port": "true",
         "to": "df"
        },
        {
         "id": "e54",
         "from": "df",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e55",
         "from": "df",
         "port": "stop",
         "to": "at"
        },
        {
         "id": "e56",
         "from": "sh",
         "port": "false",
         "to": "at"
        }
       ]
      },
      "shotgun": {
       "id": "enemy.shotgun",
       "ctx": "robot",
       "cls": "shotgun",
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
      "gun": {
       "id": "enemy.gun",
       "ctx": "robot",
       "cls": "gun",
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
    "interval": 3,
    "amount": 1,
    "max": 10
   },
   "towerHp": {
    "player": 200,
    "enemy": 200
   },
   "victory": {
    "type": "tower"
   },
   "defeat": {
    "type": "tower"
   },
   "unlock": {
    "after": "lv-1"
   },
   "next": "lv-7",
   "id": "lv-3",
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
    "heals": [],
    "spawns": [],
    "props": [
     {
      "id": "p1",
      "type": "scrap-pile",
      "x": 29.9,
      "y": 9,
      "name": "",
      "rot": 347,
      "scale": 0.84,
      "variant": "intact"
     },
     {
      "id": "p2",
      "type": "scrap-pile",
      "x": 7.5,
      "y": 20.1,
      "name": "",
      "rot": 177,
      "scale": 1.3,
      "variant": "light"
     },
     {
      "id": "p3",
      "type": "scrap-pile",
      "x": 9.7,
      "y": 3.4,
      "name": "",
      "rot": 25,
      "scale": 0.9,
      "variant": "heavy"
     },
     {
      "id": "p4",
      "type": "oil-stain",
      "x": 13.5,
      "y": 16.8,
      "name": "",
      "rot": 18,
      "scale": 1.22,
      "variant": "intact"
     },
     {
      "id": "p5",
      "type": "oil-stain",
      "x": 41.1,
      "y": 9.7,
      "name": "",
      "rot": 71,
      "scale": 1.1,
      "variant": "intact"
     },
     {
      "id": "p6",
      "type": "oil-stain",
      "x": 37.3,
      "y": 12.5,
      "name": "",
      "rot": 86,
      "scale": 1.04,
      "variant": "intact"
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
    "start": "n14",
    "nodes": [
     {
      "id": "n1",
      "kind": "mission",
      "type": "mission",
      "name": "Ataque a torre inimiga",
      "x": 520,
      "y": 200,
      "cfg": {
       "title": "Ataque a torre inimiga",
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
            "cls": "any",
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
      "x": 780,
      "y": 340,
      "cfg": {
       "message": "",
       "requireAll": true
      },
      "next": {}
     },
     {
      "id": "n4",
      "kind": "mission",
      "type": "mission",
      "name": "Tutorial mate os robores inimigos",
      "x": 20,
      "y": 180,
      "cfg": {
       "title": "Ataque e mate robores inimigos",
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
         "text": "Mate 3 robores inimigos com o Espartano",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "killed_enemy",
            "not": false,
            "team": "player",
            "cls": "shield",
            "count": 3,
            "scope": "attempt"
           }
          ]
         }
        }
       ]
      },
      "next": {
       "out": "n16"
      }
     },
     {
      "id": "n10",
      "kind": "mission",
      "type": "mission",
      "name": "Destruir a torre inimiga",
      "x": 780,
      "y": 200,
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
      "name": "Gere o robo espartano",
      "x": 540,
      "y": 40,
      "cfg": {
       "title": "Gere o robô Espartano",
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
         "text": "Gere o robô Espartano",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "robot_spawned",
            "not": false,
            "team": "player",
            "cls": "shield",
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
      "id": "n13",
      "kind": "action",
      "type": "availability",
      "name": "Ativar/desativar disponibilidade",
      "x": 280,
      "y": 30,
      "cfg": {
       "items": [
        {
         "team": "player",
         "what": "troop",
         "id": "shield",
         "op": "enable"
        }
       ],
       "times": 1
      },
      "next": {
       "out": "n12"
      }
     },
     {
      "id": "n14",
      "kind": "action",
      "type": "message",
      "name": "Novo Robo desbloqueado",
      "x": 20,
      "y": 20,
      "cfg": {
       "text": "Robô espartano desbloqueado",
       "tone": "ok",
       "seconds": 10,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "",
       "advance": "time",
       "advanceSeconds": 10,
       "mode": "normal",
       "minimizable": false,
       "pause": "none",
       "link": "",
       "nextBtn": true
      },
      "next": {
       "out": "n13"
      }
     },
     {
      "id": "n15",
      "kind": "mission",
      "type": "mission",
      "name": "Programe o robô espartano",
      "x": 790,
      "y": 40,
      "cfg": {
       "title": "Programe o robô Espartano para ataca",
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
         "text": "Ataque o inimigo com o robô Espartano ",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "attacked_enemy",
            "not": false,
            "team": "player",
            "cls": "shield",
            "count": 1,
            "scope": "since"
           }
          ]
         }
        }
       ]
      },
      "next": {
       "out": "n4"
      }
     },
     {
      "id": "n16",
      "kind": "mission",
      "type": "mission",
      "name": "Faça o robo recua e recupera a vida",
      "x": 270,
      "y": 180,
      "cfg": {
       "title": "Faça o robô recua e recupera a vida",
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
         "text": "Recue e volte até a torre para recupera a vida",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "at_pos",
            "not": false,
            "team": "player",
            "cls": "any",
            "where": "tower_player",
            "x": 24,
            "y": 12,
            "radius": 6,
            "count": 1
           }
          ]
         }
        }
       ]
      },
      "next": {
       "out": "n1"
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
   "rev": 141
  }
 ]
});
