/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-25T16:58:08.401Z",
 "generator": "Modo Desenvolvedor",
 "levels": [
  {
   "name": "Nível 2",
   "category": {
    "kind": "campaign",
    "ref": null
   },
   "description": "",
   "difficulty": 1,
   "rules": {
    "player": {
     "block": {
      "troop:gun": true,
      "troop:sniper": true,
      "troop:devastator": true,
      "weapon:gun.pistol": true,
      "weapon:gun.mg": true,
      "weapon:sniper": true,
      "weapon:devastator": true,
      "weapon:towerGun": true,
      "block:reload": true,
      "block:dist": true,
      "block:shPct": true,
      "block:enemiesCnt": true,
      "block:compare": true,
      "block:goHeal": true,
      "block:followAlly": true,
      "block:protectAlly": true,
      "block:focusAllyTarget": true,
      "block:allyUnderAttack": true,
      "block:selectAlly": true,
      "block:allyDist": true,
      "block:allyClass": true,
      "block:enemyClass": true,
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
      "troop:devastator": true,
      "troop:sniper": true,
      "troop:gun": true,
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
         "id": "dg",
         "type": "towerDanger",
         "x": -108,
         "y": 118,
         "p": {
          "which": "own",
          "unit": "pct",
          "op": "<",
          "v": 55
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
         "x": -328,
         "y": 562,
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
         "y": 366,
         "p": {
          "op": ">=",
          "v": 7
         }
        },
        {
         "id": "o1",
         "type": "spawn",
         "x": -64,
         "y": 562,
         "p": {
          "cls": "sword",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "o2",
         "type": "spawn",
         "x": -64,
         "y": 758,
         "p": {
          "cls": "shotgun",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "o3",
         "type": "spawn",
         "x": -64,
         "y": 954,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "o4",
         "type": "spawn",
         "x": -64,
         "y": 1150,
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
         "x": 200,
         "y": 562,
         "p": {
          "v": 7,
          "tmo": 7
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
         "to": "d1"
        },
        {
         "id": "e3",
         "from": "d1",
         "port": "out",
         "to": "d2"
        },
        {
         "id": "e4",
         "from": "dg",
         "port": "false",
         "to": "rs"
        },
        {
         "id": "e5",
         "from": "rs",
         "port": "true",
         "to": "o1"
        },
        {
         "id": "e6",
         "from": "o1",
         "port": "out",
         "to": "o2"
        },
        {
         "id": "e7",
         "from": "o2",
         "port": "out",
         "to": "o3"
        },
        {
         "id": "e8",
         "from": "o3",
         "port": "out",
         "to": "o4"
        },
        {
         "id": "e9",
         "from": "rs",
         "port": "false",
         "to": "wr"
        },
        {
         "id": "e10",
         "from": "wr",
         "port": "out",
         "to": "o1"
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
       "nextE": 59,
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
          "v": 36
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
         "x": 99,
         "y": 1044,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 13
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 363,
         "y": 1304,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 561,
         "y": 1526,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 297,
         "y": 1526,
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
         "x": 121,
         "y": 1740,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 385,
         "y": 1740,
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
         "x": -165,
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
         "x": 649,
         "y": 1740,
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
         "x": -1023,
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
         "x": -165,
         "y": 1304,
         "p": {
          "v": 90,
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
         "x": 99,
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
         "x": -693,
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
         "x": -957,
         "y": 1304,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -429,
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
         "x": -429,
         "y": 1304,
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
         "y": 562,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -957,
         "y": 784,
         "p": {
          "hits": 2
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
         "id": "adC",
         "type": "advance",
         "x": -495,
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
         "id": "at",
         "type": "attack",
         "x": 99,
         "y": 784,
         "p": {
          "hits": 1,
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
             "v": 25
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
             "v": 25
            },
            "neg": true,
            "g": "and"
           }
          ]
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
         "to": "thR"
        },
        {
         "id": "e11",
         "from": "thR",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e12",
         "from": "thR",
         "port": "false",
         "to": "ua0"
        },
        {
         "id": "e13",
         "from": "ua0",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e14",
         "from": "ua0",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e15",
         "from": "ret",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e16",
         "from": "ret",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e17",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e18",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e19",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e20",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e21",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e22",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e23",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e24",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e25",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e26",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e27",
         "from": "wr",
         "port": "out",
         "to": "fa"
        },
        {
         "id": "e28",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e29",
         "from": "rOk",
         "port": "true",
         "to": "fa"
        },
        {
         "id": "e30",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e31",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e32",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e33",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e34",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e35",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e36",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e37",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e38",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e39",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e40",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e41",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e42",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e43",
         "from": "rgC",
         "port": "true",
         "to": "atC"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e45",
         "from": "meC",
         "port": "out",
         "to": "atC"
        },
        {
         "id": "e46",
         "from": "lo",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e47",
         "from": "fa",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e48",
         "from": "sel",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e49",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e50",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e51",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e52",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e53",
         "from": "at",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e54",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e55",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e56",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e57",
         "from": "sel",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e58",
         "from": "rg",
         "port": "true",
         "to": "at"
        }
       ]
      },
      "shield": {
       "id": "enemy.shield",
       "ctx": "robot",
       "cls": "shield",
       "version": 1,
       "nextId": 1,
       "nextE": 63,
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
          "v": 32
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
         "x": -11,
         "y": 1044,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 13
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 253,
         "y": 1304,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 451,
         "y": 1526,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 187,
         "y": 1526,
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
         "x": 11,
         "y": 1740,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 275,
         "y": 1740,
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
         "x": -275,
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
         "x": 539,
         "y": 1740,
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
         "x": -1133,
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
         "x": -275,
         "y": 1304,
         "p": {
          "v": 90,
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
         "x": -11,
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
         "x": -803,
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
         "x": -1067,
         "y": 1304,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -539,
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
         "x": -539,
         "y": 1304,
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
         "y": 562,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -957,
         "y": 784,
         "p": {
          "hits": 2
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
         "id": "adC",
         "type": "advance",
         "x": -605,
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
         "id": "at",
         "type": "attack",
         "x": 517,
         "y": 1044,
         "p": {
          "hits": 1,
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
             "v": 25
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
             "v": 25
            },
            "neg": true,
            "g": "and"
           }
          ]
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
         "y": 784,
         "p": {
          "who": "self",
          "op": "<",
          "v": 45
         }
        },
        {
         "id": "df",
         "type": "defend",
         "x": 253,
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
         "to": "thR"
        },
        {
         "id": "e11",
         "from": "thR",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e12",
         "from": "thR",
         "port": "false",
         "to": "ua0"
        },
        {
         "id": "e13",
         "from": "ua0",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e14",
         "from": "ua0",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e15",
         "from": "ret",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e16",
         "from": "ret",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e17",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e18",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e19",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e20",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e21",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e22",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e23",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e24",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e25",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e26",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e27",
         "from": "wr",
         "port": "out",
         "to": "fa"
        },
        {
         "id": "e28",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e29",
         "from": "rOk",
         "port": "true",
         "to": "fa"
        },
        {
         "id": "e30",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e31",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e32",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e33",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e34",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e35",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e36",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e37",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e38",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e39",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e40",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e41",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e42",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e43",
         "from": "rgC",
         "port": "true",
         "to": "atC"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e45",
         "from": "meC",
         "port": "out",
         "to": "atC"
        },
        {
         "id": "e46",
         "from": "lo",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e47",
         "from": "fa",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e48",
         "from": "sel",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e49",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e50",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e51",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e52",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e53",
         "from": "at",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e54",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e55",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e56",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e57",
         "from": "sel",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e58",
         "from": "rg",
         "port": "true",
         "to": "sh"
        },
        {
         "id": "e59",
         "from": "sh",
         "port": "true",
         "to": "df"
        },
        {
         "id": "e60",
         "from": "df",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e61",
         "from": "df",
         "port": "stop",
         "to": "at"
        },
        {
         "id": "e62",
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
       "nextE": 59,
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
          "v": 36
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
         "x": 99,
         "y": 1044,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 13
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 363,
         "y": 1304,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 561,
         "y": 1526,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 297,
         "y": 1526,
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
         "x": 121,
         "y": 1740,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 385,
         "y": 1740,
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
         "x": -165,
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
         "x": 649,
         "y": 1740,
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
         "x": -1023,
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
         "x": -165,
         "y": 1304,
         "p": {
          "v": 90,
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
         "x": 99,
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
          "v": 22
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -693,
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
         "x": -957,
         "y": 1304,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -429,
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
         "x": -429,
         "y": 1304,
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
         "y": 562,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -957,
         "y": 784,
         "p": {
          "hits": 1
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
         "id": "adC",
         "type": "advance",
         "x": -495,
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
         "id": "at",
         "type": "attack",
         "x": 99,
         "y": 784,
         "p": {
          "hits": 1,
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
             "v": 25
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
         "x": 363,
         "y": 784,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 2.5,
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
             "v": 25
            },
            "neg": true,
            "g": "and"
           }
          ]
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
         "to": "thR"
        },
        {
         "id": "e11",
         "from": "thR",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e12",
         "from": "thR",
         "port": "false",
         "to": "ua0"
        },
        {
         "id": "e13",
         "from": "ua0",
         "port": "true",
         "to": "ret"
        },
        {
         "id": "e14",
         "from": "ua0",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e15",
         "from": "ret",
         "port": "out",
         "to": "uaR"
        },
        {
         "id": "e16",
         "from": "ret",
         "port": "stop",
         "to": "hc2"
        },
        {
         "id": "e17",
         "from": "uaR",
         "port": "true",
         "to": "rCr"
        },
        {
         "id": "e18",
         "from": "uaR",
         "port": "false",
         "to": "hc2"
        },
        {
         "id": "e19",
         "from": "hc2",
         "port": "true",
         "to": "gh"
        },
        {
         "id": "e20",
         "from": "hc2",
         "port": "false",
         "to": "gb"
        },
        {
         "id": "e21",
         "from": "gh",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e22",
         "from": "gh",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e23",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e24",
         "from": "gb",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e25",
         "from": "gbF",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e26",
         "from": "gbF",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e27",
         "from": "wr",
         "port": "out",
         "to": "fa"
        },
        {
         "id": "e28",
         "from": "wr",
         "port": "stop",
         "to": "rOk"
        },
        {
         "id": "e29",
         "from": "rOk",
         "port": "true",
         "to": "fa"
        },
        {
         "id": "e30",
         "from": "rOk",
         "port": "false",
         "to": "rCr"
        },
        {
         "id": "e31",
         "from": "rCr",
         "port": "true",
         "to": "rEsc"
        },
        {
         "id": "e32",
         "from": "rCr",
         "port": "false",
         "to": "selA"
        },
        {
         "id": "e33",
         "from": "rEsc",
         "port": "out",
         "to": "rUa"
        },
        {
         "id": "e34",
         "from": "rEsc",
         "port": "stop",
         "to": "hc"
        },
        {
         "id": "e35",
         "from": "rUa",
         "port": "true",
         "to": "gbF"
        },
        {
         "id": "e36",
         "from": "rUa",
         "port": "false",
         "to": "hc"
        },
        {
         "id": "e37",
         "from": "selA",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e38",
         "from": "selA",
         "port": "false",
         "to": "selC"
        },
        {
         "id": "e39",
         "from": "selC",
         "port": "true",
         "to": "rgC"
        },
        {
         "id": "e40",
         "from": "selC",
         "port": "false",
         "to": "adC"
        },
        {
         "id": "e41",
         "from": "adC",
         "port": "out",
         "to": "meC"
        },
        {
         "id": "e42",
         "from": "adC",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e43",
         "from": "rgC",
         "port": "true",
         "to": "atC"
        },
        {
         "id": "e44",
         "from": "rgC",
         "port": "false",
         "to": "meC"
        },
        {
         "id": "e45",
         "from": "meC",
         "port": "out",
         "to": "atC"
        },
        {
         "id": "e46",
         "from": "lo",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e47",
         "from": "fa",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e48",
         "from": "sel",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e49",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e50",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e51",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e52",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e53",
         "from": "at",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e54",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e55",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e56",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e57",
         "from": "sel",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e58",
         "from": "rg",
         "port": "true",
         "to": "at"
        }
       ]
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
    "interval": 2,
    "amount": 1,
    "max": 10
   },
   "towerHp": {
    "player": 300,
    "enemy": 300
   },
   "victory": {
    "type": "tower"
   },
   "defeat": {
    "type": "tower"
   },
   "unlock": {
    "after": "lv-3"
   },
   "next": "lv-8",
   "id": "lv-7",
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
      "type": "robot-scrap",
      "x": 28.2,
      "y": 2.5,
      "name": "",
      "rot": 42,
      "scale": 0.82,
      "variant": "intact"
     },
     {
      "id": "p2",
      "type": "robot-scrap",
      "x": 35.9,
      "y": 5.8,
      "name": "",
      "rot": 150,
      "scale": 1.02,
      "variant": "intact"
     },
     {
      "id": "p3",
      "type": "robot-scrap",
      "x": 13.3,
      "y": 19.4,
      "name": "",
      "rot": 159,
      "scale": 1.16,
      "variant": "intact"
     },
     {
      "id": "p4",
      "type": "robot-scrap",
      "x": 31,
      "y": 13.4,
      "name": "",
      "rot": 310,
      "scale": 0.96,
      "variant": "intact"
     },
     {
      "id": "p5",
      "type": "robot-scrap",
      "x": 10.5,
      "y": 14.5,
      "name": "",
      "rot": 135,
      "scale": 1.23,
      "variant": "intact"
     },
     {
      "id": "p6",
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
      "id": "p7",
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
    "start": "n14",
    "nodes": [
     {
      "id": "n1",
      "kind": "mission",
      "type": "mission",
      "name": "Ataque a torre inimiga",
      "x": 30,
      "y": 190,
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
      "x": 550,
      "y": 220,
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
      "x": 760,
      "y": 20,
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
         "text": "Mate 3 robores inimigos com Centurião",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "killed_enemy",
            "not": false,
            "team": "player",
            "cls": "shotgun",
            "count": 3,
            "scope": "attempt"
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
      "id": "n10",
      "kind": "mission",
      "type": "mission",
      "name": "Destruir a torre inimiga",
      "x": 280,
      "y": 190,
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
      "x": 280,
      "y": 30,
      "cfg": {
       "title": "Gere o robô Centurião",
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
         "text": "Gere o robô Centurião",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "robot_spawned",
            "not": false,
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
       "out": "n15"
      }
     },
     {
      "id": "n14",
      "kind": "action",
      "type": "message",
      "name": "Novo Robo desbloqueado",
      "x": 30,
      "y": 20,
      "cfg": {
       "text": "Robô Centurião desbloqueado",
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
       "out": "n12"
      }
     },
     {
      "id": "n15",
      "kind": "mission",
      "type": "mission",
      "name": "Programe o robô Centurião",
      "x": 520,
      "y": 20,
      "cfg": {
       "title": "Programe o robô Centurião para ataca",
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
       "out": "n4"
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
   "rev": 178
  }
 ]
});
