/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-25T16:58:41.398Z",
 "generator": "Modo Desenvolvedor",
 "levels": [
  {
   "name": "Nível 5",
   "category": {
    "kind": "campaign",
    "ref": null
   },
   "description": "",
   "difficulty": 1,
   "rules": {
    "player": {
     "block": {
      "troop:devastator": true,
      "weapon:devastator": true,
      "block:reload": true
     },
     "max": {}
    },
    "enemy": {
     "block": {
      "weapon:devastator": true,
      "troop:devastator": true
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
       "nextE": 22,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "ecOwn",
         "type": "enemiesCnt",
         "x": -108,
         "y": 118,
         "p": {
          "region": "own",
          "r": 12,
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
          "v": 70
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
         "id": "d3",
         "type": "spawn",
         "x": -328,
         "y": 862,
         "p": {
          "cls": "gun",
          "variant": "mg",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "ecEn",
         "type": "enemiesCnt",
         "x": 24,
         "y": 614,
         "p": {
          "region": "enemy",
          "r": 11,
          "op": "<=",
          "v": 1
         }
        },
        {
         "id": "al",
         "type": "compare",
         "x": -64,
         "y": 862,
         "p": {
          "src": "allies",
          "bands": 1,
          "op": ">=",
          "v": 3
         }
        },
        {
         "id": "sg0",
         "type": "spawn",
         "x": -152,
         "y": 1084,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "sg1",
         "type": "spawn",
         "x": -152,
         "y": 1280,
         "p": {
          "cls": "sniper",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "sg2",
         "type": "spawn",
         "x": -152,
         "y": 1502,
         "p": {
          "cls": "shotgun",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "alLo",
         "type": "compare",
         "x": 200,
         "y": 862,
         "p": {
          "src": "allies",
          "bands": 1,
          "op": "<",
          "v": 2
         }
        },
        {
         "id": "f0",
         "type": "spawn",
         "x": 112,
         "y": 1084,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "f1",
         "type": "spawn",
         "x": 112,
         "y": 1280,
         "p": {
          "cls": "shotgun",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "f2",
         "type": "spawn",
         "x": 112,
         "y": 1502,
         "p": {
          "cls": "gun",
          "variant": "mg",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "c1",
         "type": "spawn",
         "x": 376,
         "y": 1084,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "c2",
         "type": "spawn",
         "x": 376,
         "y": 1280,
         "p": {
          "cls": "gun",
          "variant": "mg",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "c3",
         "type": "spawn",
         "x": 376,
         "y": 1502,
         "p": {
          "cls": "sniper",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "c4",
         "type": "spawn",
         "x": 376,
         "y": 1724,
         "p": {
          "cls": "shotgun",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "c5",
         "type": "spawn",
         "x": 376,
         "y": 1920,
         "p": {
          "cls": "sword",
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
         "to": "ecOwn"
        },
        {
         "id": "e2",
         "from": "ecOwn",
         "port": "true",
         "to": "d1"
        },
        {
         "id": "e3",
         "from": "ecOwn",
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
         "from": "d2",
         "port": "out",
         "to": "d3"
        },
        {
         "id": "e7",
         "from": "dg",
         "port": "false",
         "to": "ecEn"
        },
        {
         "id": "e8",
         "from": "ecEn",
         "port": "true",
         "to": "al"
        },
        {
         "id": "e9",
         "from": "al",
         "port": "true",
         "to": "sg0"
        },
        {
         "id": "e10",
         "from": "sg0",
         "port": "out",
         "to": "sg1"
        },
        {
         "id": "e11",
         "from": "sg1",
         "port": "out",
         "to": "sg2"
        },
        {
         "id": "e12",
         "from": "al",
         "port": "false",
         "to": "alLo"
        },
        {
         "id": "e13",
         "from": "ecEn",
         "port": "false",
         "to": "alLo"
        },
        {
         "id": "e14",
         "from": "alLo",
         "port": "true",
         "to": "f0"
        },
        {
         "id": "e15",
         "from": "f0",
         "port": "out",
         "to": "f1"
        },
        {
         "id": "e16",
         "from": "f1",
         "port": "out",
         "to": "f2"
        },
        {
         "id": "e17",
         "from": "alLo",
         "port": "false",
         "to": "c1"
        },
        {
         "id": "e18",
         "from": "c1",
         "port": "out",
         "to": "c2"
        },
        {
         "id": "e19",
         "from": "c2",
         "port": "out",
         "to": "c3"
        },
        {
         "id": "e20",
         "from": "c3",
         "port": "out",
         "to": "c4"
        },
        {
         "id": "e21",
         "from": "c4",
         "port": "out",
         "to": "c5"
        }
       ]
      },
      "towerGun": {
       "id": "enemy.towerGun",
       "ctx": "tower",
       "cls": null,
       "version": 1,
       "nextId": 1,
       "nextE": 17,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -108,
         "y": 0,
         "p": {}
        },
        {
         "id": "cmpE",
         "type": "compare",
         "x": -108,
         "y": 118,
         "p": {
          "src": "enemies",
          "bands": 1,
          "op": ">=",
          "v": 1
         }
        },
        {
         "id": "dg",
         "type": "towerDanger",
         "x": -240,
         "y": 340,
         "p": {
          "which": "own",
          "unit": "pct",
          "op": "<",
          "v": 75
         }
        },
        {
         "id": "dMax",
         "type": "tDetect",
         "x": -372,
         "y": 588,
         "p": {
          "vis": 0
         }
        },
        {
         "id": "dNear",
         "type": "tDetect",
         "x": -108,
         "y": 588,
         "p": {
          "vis": 8.5
         }
        },
        {
         "id": "l",
         "type": "tLos",
         "x": -372,
         "y": 758,
         "p": {}
        },
        {
         "id": "f",
         "type": "tFire",
         "x": -504,
         "y": 902,
         "p": {}
        },
        {
         "id": "wc",
         "type": "waitCond",
         "x": -240,
         "y": 902,
         "p": {
          "s": 2
         }
        },
        {
         "id": "wF",
         "type": "wait",
         "x": -108,
         "y": 758,
         "p": {
          "s": 0.1
         }
        },
        {
         "id": "wS",
         "type": "wait",
         "x": 24,
         "y": 340,
         "p": {
          "s": 0.25
         }
        }
       ],
       "edges": [
        {
         "id": "e1",
         "from": "s",
         "port": "out",
         "to": "cmpE"
        },
        {
         "id": "e2",
         "from": "cmpE",
         "port": "true",
         "to": "dg"
        },
        {
         "id": "e3",
         "from": "cmpE",
         "port": "false",
         "to": "wS"
        },
        {
         "id": "e4",
         "from": "dg",
         "port": "true",
         "to": "dMax"
        },
        {
         "id": "e5",
         "from": "dg",
         "port": "false",
         "to": "dNear"
        },
        {
         "id": "e6",
         "from": "dMax",
         "port": "true",
         "to": "l"
        },
        {
         "id": "e7",
         "from": "dMax",
         "port": "false",
         "to": "wF"
        },
        {
         "id": "e8",
         "from": "dNear",
         "port": "true",
         "to": "l"
        },
        {
         "id": "e9",
         "from": "dNear",
         "port": "false",
         "to": "wF"
        },
        {
         "id": "e10",
         "from": "l",
         "port": "true",
         "to": "f"
        },
        {
         "id": "e11",
         "from": "l",
         "port": "false",
         "to": "wc"
        },
        {
         "id": "e12",
         "from": "wc",
         "port": "true",
         "to": "wF"
        },
        {
         "id": "e13",
         "from": "wc",
         "port": "false",
         "to": "wS"
        },
        {
         "id": "e14",
         "from": "f",
         "port": "out",
         "to": "cmpE"
        },
        {
         "id": "e15",
         "from": "wF",
         "port": "out",
         "to": "cmpE"
        },
        {
         "id": "e16",
         "from": "wS",
         "port": "out",
         "to": "cmpE"
        }
       ]
      },
      "sword": {
       "id": "enemy.sword",
       "ctx": "robot",
       "cls": "sword",
       "version": 1,
       "nextId": 1,
       "nextE": 76,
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
          "d": 0.8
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
          "v": 34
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
          "v": 32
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
         "x": 143,
         "y": 1182,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 15
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 407,
         "y": 1442,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 495,
         "y": 1664,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 231,
         "y": 1664,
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
         "x": 33,
         "y": 1878,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 297,
         "y": 1878,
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
         "x": -121,
         "y": 1182,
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
             "v": 88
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
         "x": 561,
         "y": 1878,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 88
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
         "x": -1089,
         "y": 1664,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 88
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
         "x": -121,
         "y": 1442,
         "p": {
          "v": 94,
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
         "x": 143,
         "y": 1442,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 88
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
         "x": -649,
         "y": 1182,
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
         "x": -913,
         "y": 1442,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -385,
         "y": 1182,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -385,
         "y": 1442,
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
         "x": -561,
         "y": 1664,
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
         "id": "ecSn",
         "type": "enemyClass",
         "x": 24,
         "y": 484,
         "p": {
          "cls": "sniper",
          "crit": "nearest"
         }
        },
        {
         "id": "ecDv",
         "type": "enemyClass",
         "x": 288,
         "y": 706,
         "p": {
          "cls": "devastator",
          "crit": "nearest"
         }
        },
        {
         "id": "selL",
         "type": "select",
         "x": 627,
         "y": 902,
         "p": {
          "crit": "lowHp",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "tgtLo",
         "type": "hpPct",
         "x": 407,
         "y": 1182,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 50
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 671,
         "y": 1182,
         "p": {
          "who": "any",
          "r": 8
         }
        },
        {
         "id": "selF",
         "type": "select",
         "x": 671,
         "y": 1442,
         "p": {
          "crit": "fragile",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "isSh",
         "type": "enemyClass",
         "x": 759,
         "y": 1664,
         "p": {
          "cls": "shield",
          "crit": "cur"
         }
        },
        {
         "id": "al0",
         "type": "alliesCnt",
         "x": 825,
         "y": 1878,
         "p": {
          "r": 5,
          "op": "==",
          "v": 0
         }
        },
        {
         "id": "cmp",
         "type": "compare",
         "x": 825,
         "y": 2100,
         "p": {
          "src": "tgtHp",
          "bands": 1,
          "op": ">",
          "v": 70
         }
        },
        {
         "id": "retBad",
         "type": "retreat",
         "x": 825,
         "y": 2322,
         "p": {
          "d": 5,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 34
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "allyUnderAttack",
            "p": {
             "who": "any",
             "r": 7
            },
            "neg": false,
            "g": "or"
           }
          ]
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
             "v": 32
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
         "y": 902,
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
             "v": 34
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 32
            },
            "neg": true,
            "g": "and"
           },
           {
            "c": "enemiesCnt",
            "p": {
             "region": "unit",
             "r": 5,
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
         "id": "ad",
         "type": "advance",
         "x": 1023,
         "y": 1664,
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
             "v": 34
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
         "to": "ecSn"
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
         "to": "ecSn"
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
         "to": "ecSn"
        },
        {
         "id": "e48",
         "from": "ecSn",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e49",
         "from": "ecSn",
         "port": "false",
         "to": "ecDv"
        },
        {
         "id": "e50",
         "from": "ecDv",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e51",
         "from": "ecDv",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e52",
         "from": "selL",
         "port": "true",
         "to": "tgtLo"
        },
        {
         "id": "e53",
         "from": "tgtLo",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e54",
         "from": "tgtLo",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e55",
         "from": "selL",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e56",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e57",
         "from": "fa",
         "port": "false",
         "to": "selF"
        },
        {
         "id": "e58",
         "from": "selF",
         "port": "true",
         "to": "isSh"
        },
        {
         "id": "e59",
         "from": "selF",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e60",
         "from": "isSh",
         "port": "true",
         "to": "al0"
        },
        {
         "id": "e61",
         "from": "al0",
         "port": "true",
         "to": "cmp"
        },
        {
         "id": "e62",
         "from": "cmp",
         "port": "true",
         "to": "retBad"
        },
        {
         "id": "e63",
         "from": "retBad",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e64",
         "from": "retBad",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e65",
         "from": "cmp",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e66",
         "from": "al0",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e67",
         "from": "isSh",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e68",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e69",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e70",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e71",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e72",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e73",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e74",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e75",
         "from": "ad",
         "port": "stop",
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
       "nextE": 78,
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
          "d": 1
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
          "v": 26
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
          "v": 32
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
         "x": -127,
         "y": 928,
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
         "y": 1194,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 15
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 297,
         "y": 1454,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 509,
         "y": 1734,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 245,
         "y": 1734,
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
         "x": 113,
         "y": 1948,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 377,
         "y": 1948,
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
         "y": 1194,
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
             "v": 88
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
         "x": 641,
         "y": 1948,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 88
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
         "y": 1734,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 88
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
         "x": -231,
         "y": 1454,
         "p": {
          "v": 95,
          "stops": [
           {
            "c": "underAttack",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "towerDanger",
            "p": {
             "which": "own",
             "unit": "pct",
             "op": "<",
             "v": 40
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "rOk",
         "type": "hpPct",
         "x": 33,
         "y": 1454,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 88
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -391,
         "y": 928,
         "p": {
          "who": "self",
          "op": "<",
          "v": 16
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -693,
         "y": 1194,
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
         "x": -1023,
         "y": 1454,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -429,
         "y": 1194,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -495,
         "y": 1454,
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
         "x": -919,
         "y": 928,
         "p": {
          "hits": 2
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -655,
         "y": 928,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -547,
         "y": 1734,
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
         "id": "aua",
         "type": "allyUnderAttack",
         "x": 24,
         "y": 484,
         "p": {
          "who": "any",
          "r": 8
         }
        },
        {
         "id": "sa",
         "type": "selectAlly",
         "x": 24,
         "y": 706,
         "p": {
          "crit": "underAttack",
          "r": 8
         }
        },
        {
         "id": "pa",
         "type": "protectAlly",
         "x": 137,
         "y": 928,
         "p": {
          "who": "cur",
          "d": 1.4,
          "tmo": 1.6,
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
           }
          ]
         }
        },
        {
         "id": "sh",
         "type": "shPct",
         "x": 288,
         "y": 706,
         "p": {
          "who": "self",
          "op": "<",
          "v": 45
         }
        },
        {
         "id": "uaS",
         "type": "underAttack",
         "x": 401,
         "y": 928,
         "p": {}
        },
        {
         "id": "df",
         "type": "defend",
         "x": 363,
         "y": 1194,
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
        },
        {
         "id": "selT",
         "type": "select",
         "x": 665,
         "y": 928,
         "p": {
          "crit": "towerThreat",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "ecSn",
         "type": "enemyClass",
         "x": 891,
         "y": 1194,
         "p": {
          "cls": "sniper",
          "crit": "nearest"
         }
        },
        {
         "id": "ecDv",
         "type": "enemyClass",
         "x": 1089,
         "y": 1454,
         "p": {
          "cls": "devastator",
          "crit": "nearest"
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 1037,
         "y": 1734,
         "p": {
          "who": "any",
          "r": 8
         }
        },
        {
         "id": "selD",
         "type": "select",
         "x": 905,
         "y": 1948,
         "p": {
          "crit": "danger",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 627,
         "y": 1194,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 561,
         "y": 1454,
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
             "v": 32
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
         "x": 825,
         "y": 1454,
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
             "v": 26
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 32
            },
            "neg": true,
            "g": "and"
           },
           {
            "c": "allyUnderAttack",
            "p": {
             "who": "any",
             "r": 8
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 905,
         "y": 2170,
         "p": {
          "stops": [
           {
            "c": "sight",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "allyUnderAttack",
            "p": {
             "who": "any",
             "r": 8
            },
            "neg": false,
            "g": "or"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 26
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
         "to": "aua"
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
         "to": "aua"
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
         "to": "aua"
        },
        {
         "id": "e48",
         "from": "aua",
         "port": "true",
         "to": "sa"
        },
        {
         "id": "e49",
         "from": "sa",
         "port": "true",
         "to": "pa"
        },
        {
         "id": "e50",
         "from": "pa",
         "port": "out",
         "to": "sh"
        },
        {
         "id": "e51",
         "from": "pa",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e52",
         "from": "sa",
         "port": "false",
         "to": "sh"
        },
        {
         "id": "e53",
         "from": "aua",
         "port": "false",
         "to": "sh"
        },
        {
         "id": "e54",
         "from": "sh",
         "port": "true",
         "to": "uaS"
        },
        {
         "id": "e55",
         "from": "uaS",
         "port": "true",
         "to": "df"
        },
        {
         "id": "e56",
         "from": "df",
         "port": "out",
         "to": "selT"
        },
        {
         "id": "e57",
         "from": "df",
         "port": "stop",
         "to": "selT"
        },
        {
         "id": "e58",
         "from": "uaS",
         "port": "false",
         "to": "selT"
        },
        {
         "id": "e59",
         "from": "sh",
         "port": "false",
         "to": "selT"
        },
        {
         "id": "e60",
         "from": "selT",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e61",
         "from": "selT",
         "port": "false",
         "to": "ecSn"
        },
        {
         "id": "e62",
         "from": "ecSn",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e63",
         "from": "ecSn",
         "port": "false",
         "to": "ecDv"
        },
        {
         "id": "e64",
         "from": "ecDv",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e65",
         "from": "ecDv",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e66",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e67",
         "from": "fa",
         "port": "false",
         "to": "selD"
        },
        {
         "id": "e68",
         "from": "selD",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e69",
         "from": "selD",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e70",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e71",
         "from": "at",
         "port": "out",
         "to": "aua"
        },
        {
         "id": "e72",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e73",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e74",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e75",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e76",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e77",
         "from": "ad",
         "port": "stop",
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
       "nextE": 75,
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
          "d": 1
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
          "v": 35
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
         "x": -146,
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
         "x": 43,
         "y": 1206,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 15
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 269,
         "y": 1466,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 480,
         "y": 1688,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 216,
         "y": 1688,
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
         "x": -48,
         "y": 1902,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 216,
         "y": 1902,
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
         "x": -221,
         "y": 1206,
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
             "v": 88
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
         "x": 480,
         "y": 1902,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 88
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
         "x": -1104,
         "y": 1688,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 88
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
         "y": 1466,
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
         "y": 1466,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 88
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -410,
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
         "x": -749,
         "y": 1206,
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
         "y": 1466,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -485,
         "y": 1206,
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
         "y": 1466,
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
         "x": -938,
         "y": 946,
         "p": {
          "hits": 1
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -674,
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
         "x": -576,
         "y": 1688,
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
         "id": "ecSw",
         "type": "enemyClass",
         "x": 24,
         "y": 484,
         "p": {
          "cls": "sword",
          "crit": "nearest"
         }
        },
        {
         "id": "ecSn",
         "type": "enemyClass",
         "x": 288,
         "y": 706,
         "p": {
          "cls": "sniper",
          "crit": "nearest"
         }
        },
        {
         "id": "selL",
         "type": "select",
         "x": 646,
         "y": 946,
         "p": {
          "crit": "lowHp",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 835,
         "y": 1206,
         "p": {
          "who": "any",
          "r": 9
         }
        },
        {
         "id": "selD",
         "type": "select",
         "x": 797,
         "y": 1466,
         "p": {
          "crit": "danger",
          "kind": "all",
          "r": 0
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
         "x": 118,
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
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 22
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 382,
         "y": 946,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 307,
         "y": 1206,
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
             "v": 35
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rl",
         "type": "reload",
         "x": 533,
         "y": 1466,
         "p": {}
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 571,
         "y": 1206,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 2.1,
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
             "v": 35
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "sa",
         "type": "selectAlly",
         "x": 744,
         "y": 1688,
         "p": {
          "crit": "shield",
          "r": 9
         }
        },
        {
         "id": "fol",
         "type": "followAlly",
         "x": 744,
         "y": 1902,
         "p": {
          "who": "cur",
          "d": 2.5,
          "tmo": 1.6,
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
         "id": "ad",
         "type": "advance",
         "x": 1008,
         "y": 1902,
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
         "to": "ecSw"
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
         "to": "ecSw"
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
         "to": "ecSw"
        },
        {
         "id": "e48",
         "from": "ecSw",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e49",
         "from": "ecSw",
         "port": "false",
         "to": "ecSn"
        },
        {
         "id": "e50",
         "from": "ecSn",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e51",
         "from": "ecSn",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e52",
         "from": "selL",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e53",
         "from": "selL",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e54",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e55",
         "from": "fa",
         "port": "false",
         "to": "selD"
        },
        {
         "id": "e56",
         "from": "selD",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e57",
         "from": "selD",
         "port": "false",
         "to": "sa"
        },
        {
         "id": "e58",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e59",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e60",
         "from": "kd",
         "port": "out",
         "to": "rg"
        },
        {
         "id": "e61",
         "from": "kd",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e63",
         "from": "at",
         "port": "out",
         "to": "rl"
        },
        {
         "id": "e64",
         "from": "rl",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e65",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e66",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e67",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e68",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e69",
         "from": "sa",
         "port": "true",
         "to": "fol"
        },
        {
         "id": "e70",
         "from": "fol",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e71",
         "from": "fol",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e72",
         "from": "sa",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e73",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e74",
         "from": "ad",
         "port": "stop",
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
       "nextE": 76,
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
          "d": 1.1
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
          "v": 32
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 732,
         "p": {
          "r": 4.5
         }
        },
        {
         "id": "hc",
         "type": "compare",
         "x": -127,
         "y": 954,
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
         "x": -61,
         "y": 1194,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 15
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 27,
         "y": 1454,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 225,
         "y": 1740,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": -39,
         "y": 1740,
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
         "x": -215,
         "y": 1954,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 49,
         "y": 1954,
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
         "x": -325,
         "y": 1194,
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
             "v": 90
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
         "x": 313,
         "y": 1954,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 90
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
         "x": -1359,
         "y": 1740,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 90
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
         "x": -501,
         "y": 1454,
         "p": {
          "v": 94,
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
         "x": -237,
         "y": 1454,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 90
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -391,
         "y": 954,
         "p": {
          "who": "self",
          "op": "<",
          "v": 24
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -853,
         "y": 1194,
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
         "x": -1293,
         "y": 1454,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -589,
         "y": 1194,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -765,
         "y": 1454,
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
         "y": 732,
         "p": {}
        },
        {
         "id": "atC",
         "type": "attack",
         "x": -919,
         "y": 954,
         "p": {
          "hits": 2
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -655,
         "y": 954,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 0
         }
        },
        {
         "id": "adC",
         "type": "advance",
         "x": -831,
         "y": 1740,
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
         "id": "ecMulti",
         "type": "enemiesCnt",
         "x": 24,
         "y": 484,
         "p": {
          "region": "unit",
          "r": 7,
          "op": ">=",
          "v": 3
         }
        },
        {
         "id": "alLow",
         "type": "alliesCnt",
         "x": 24,
         "y": 732,
         "p": {
          "r": 7,
          "op": "<=",
          "v": 1
         }
        },
        {
         "id": "retOut",
         "type": "retreat",
         "x": 137,
         "y": 954,
         "p": {
          "d": 6,
          "stops": [
           {
            "c": "noAttack",
            "p": {
             "s": 1.2
            },
            "neg": false,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "selL",
         "type": "select",
         "x": 288,
         "y": 732,
         "p": {
          "crit": "lowHp",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 665,
         "y": 954,
         "p": {
          "who": "any",
          "r": 10
         }
        },
        {
         "id": "selB",
         "type": "select",
         "x": 995,
         "y": 1194,
         "p": {
          "crit": "bestRange",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "nr",
         "type": "dist",
         "x": 401,
         "y": 954,
         "p": {
          "bands": 1,
          "op": "<",
          "v": 5
         }
        },
        {
         "id": "kd",
         "type": "keepDist",
         "x": 467,
         "y": 1194,
         "p": {
          "d": 6.5,
          "s": 0.6,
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
           }
          ]
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 731,
         "y": 1194,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 819,
         "y": 1454,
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
             "v": 32
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "sa",
         "type": "selectAlly",
         "x": 203,
         "y": 1194,
         "p": {
          "crit": "shield",
          "r": 10
         }
        },
        {
         "id": "fol",
         "type": "followAlly",
         "x": 291,
         "y": 1454,
         "p": {
          "who": "cur",
          "d": 3.5,
          "tmo": 1.6,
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
         "id": "me",
         "type": "moveEnemy",
         "x": 1083,
         "y": 1454,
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
             "v": 32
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
         "id": "ad",
         "type": "advance",
         "x": 555,
         "y": 1454,
         "p": {
          "stops": [
           {
            "c": "reach",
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
         "to": "ecMulti"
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
         "to": "ecMulti"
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
         "to": "ecMulti"
        },
        {
         "id": "e48",
         "from": "ecMulti",
         "port": "true",
         "to": "alLow"
        },
        {
         "id": "e49",
         "from": "alLow",
         "port": "true",
         "to": "retOut"
        },
        {
         "id": "e50",
         "from": "retOut",
         "port": "out",
         "to": "sa"
        },
        {
         "id": "e51",
         "from": "retOut",
         "port": "stop",
         "to": "selL"
        },
        {
         "id": "e52",
         "from": "alLow",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e53",
         "from": "ecMulti",
         "port": "false",
         "to": "selL"
        },
        {
         "id": "e54",
         "from": "selL",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e55",
         "from": "selL",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e56",
         "from": "fa",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e57",
         "from": "fa",
         "port": "false",
         "to": "selB"
        },
        {
         "id": "e58",
         "from": "selB",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e59",
         "from": "selB",
         "port": "false",
         "to": "sa"
        },
        {
         "id": "e60",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e61",
         "from": "kd",
         "port": "out",
         "to": "rg"
        },
        {
         "id": "e62",
         "from": "kd",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e63",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e64",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e65",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e66",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e67",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e68",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e69",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e70",
         "from": "sa",
         "port": "true",
         "to": "fol"
        },
        {
         "id": "e71",
         "from": "fol",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e72",
         "from": "fol",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e73",
         "from": "sa",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e74",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e75",
         "from": "ad",
         "port": "stop",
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
       "nextE": 74,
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
          "d": 1.4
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
          "v": 52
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
          "v": 35
         }
        },
        {
         "id": "cl",
         "type": "threat",
         "x": -240,
         "y": 706,
         "p": {
          "r": 7.5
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
         "x": -33,
         "y": 1206,
         "p": {
          "src": "enemyTowerDist",
          "bands": 1,
          "op": "<",
          "v": 16
         }
        },
        {
         "id": "thR",
         "type": "threat",
         "x": 275,
         "y": 1486,
         "p": {
          "r": 8
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 451,
         "y": 1708,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 187,
         "y": 1708,
         "p": {
          "d": 12,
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
         "y": 1994,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 275,
         "y": 1994,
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
         "x": -297,
         "y": 1206,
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
             "v": 92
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
         "y": 1994,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 92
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
         "y": 1708,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 92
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
         "x": -253,
         "y": 1486,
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
         "x": 11,
         "y": 1486,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 92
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
          "v": 36
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -825,
         "y": 1206,
         "p": {
          "d": 18,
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
         "x": -1045,
         "y": 1486,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -561,
         "y": 1206,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -517,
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
         "x": -605,
         "y": 1708,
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
         "id": "ecSw",
         "type": "enemyClass",
         "x": 24,
         "y": 484,
         "p": {
          "cls": "sword",
          "crit": "nearest"
         }
        },
        {
         "id": "ecSh",
         "type": "enemyClass",
         "x": 288,
         "y": 706,
         "p": {
          "cls": "shotgun",
          "crit": "nearest"
         }
        },
        {
         "id": "nr",
         "type": "dist",
         "x": 24,
         "y": 706,
         "p": {
          "bands": 3,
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
          "d": 13.5,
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
             "v": 36
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "selF",
         "type": "select",
         "x": 627,
         "y": 946,
         "p": {
          "crit": "fragile",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "selB",
         "type": "select",
         "x": 1023,
         "y": 1206,
         "p": {
          "crit": "bestRange",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "mov",
         "type": "moving",
         "x": 759,
         "y": 1206,
         "p": {
          "who": "target",
          "state": "still"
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
         "x": 231,
         "y": 1206,
         "p": {
          "hits": 1,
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
             "v": 35
            },
            "neg": true,
            "g": "and"
           },
           {
            "c": "threat",
            "p": {
             "r": 5.5
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "sa",
         "type": "selectAlly",
         "x": 803,
         "y": 1486,
         "p": {
          "crit": "shield",
          "r": 12
         }
        },
        {
         "id": "fol",
         "type": "followAlly",
         "x": 715,
         "y": 1708,
         "p": {
          "who": "cur",
          "d": 6,
          "tmo": 1.8,
          "stops": [
           {
            "c": "reach",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "threat",
            "p": {
             "r": 6.5
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 495,
         "y": 1206,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 13,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 52
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 35
            },
            "neg": true,
            "g": "and"
           },
           {
            "c": "threat",
            "p": {
             "r": 6
            },
            "neg": false,
            "g": "or"
           }
          ]
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 979,
         "y": 1708,
         "p": {
          "stops": [
           {
            "c": "reach",
            "p": {},
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 52
            },
            "neg": false,
            "g": "or"
           },
           {
            "c": "threat",
            "p": {
             "r": 6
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
         "to": "ecSw"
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
         "to": "ecSw"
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
         "to": "ecSw"
        },
        {
         "id": "e48",
         "from": "ecSw",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e49",
         "from": "ecSw",
         "port": "false",
         "to": "ecSh"
        },
        {
         "id": "e50",
         "from": "ecSh",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e51",
         "from": "ecSh",
         "port": "false",
         "to": "selF"
        },
        {
         "id": "e52",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e53",
         "from": "kd",
         "port": "out",
         "to": "rg"
        },
        {
         "id": "e54",
         "from": "kd",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e55",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e56",
         "from": "selF",
         "port": "true",
         "to": "mov"
        },
        {
         "id": "e57",
         "from": "mov",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e58",
         "from": "mov",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e59",
         "from": "selF",
         "port": "false",
         "to": "selB"
        },
        {
         "id": "e60",
         "from": "selB",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e61",
         "from": "selB",
         "port": "false",
         "to": "sa"
        },
        {
         "id": "e62",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e63",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e64",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e65",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e66",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e67",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e68",
         "from": "sa",
         "port": "true",
         "to": "fol"
        },
        {
         "id": "e69",
         "from": "fol",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e70",
         "from": "fol",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e71",
         "from": "sa",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e72",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e73",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        }
       ]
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
    "interval": 1.3,
    "amount": 1,
    "max": 20
   },
   "towerHp": {
    "player": 600,
    "enemy": 600
   },
   "victory": {
    "type": "tower"
   },
   "defeat": {
    "type": "tower"
   },
   "unlock": {
    "after": "lv-9"
   },
   "next": "lv-6",
   "id": "lv-10",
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
      "type": "robot-scrap",
      "x": 4.1,
      "y": 3.1,
      "name": "",
      "rot": 96,
      "scale": 0.82,
      "variant": "intact"
     },
     {
      "id": "p2",
      "type": "robot-scrap",
      "x": 27.2,
      "y": 6.6,
      "name": "",
      "rot": 85,
      "scale": 1.27,
      "variant": "intact"
     },
     {
      "id": "p3",
      "type": "robot-scrap",
      "x": 13.3,
      "y": 22.7,
      "name": "",
      "rot": 274,
      "scale": 0.86,
      "variant": "intact"
     },
     {
      "id": "p4",
      "type": "robot-scrap",
      "x": 14.6,
      "y": 8.2,
      "name": "",
      "rot": 353,
      "scale": 0.94,
      "variant": "intact"
     },
     {
      "id": "p5",
      "type": "robot-scrap",
      "x": 37.3,
      "y": 18.7,
      "name": "",
      "rot": 233,
      "scale": 0.96,
      "variant": "intact"
     },
     {
      "id": "p6",
      "type": "robot-scrap",
      "x": 36,
      "y": 22.1,
      "name": "",
      "rot": 134,
      "scale": 1.15,
      "variant": "intact"
     },
     {
      "id": "p7",
      "type": "scrap-pile",
      "x": 19.8,
      "y": 9.1,
      "name": "",
      "rot": 197,
      "scale": 1.28,
      "variant": "intact"
     },
     {
      "id": "p8",
      "type": "scrap-pile",
      "x": 43.8,
      "y": 21.3,
      "name": "",
      "rot": 40,
      "scale": 1.09,
      "variant": "light"
     },
     {
      "id": "p9",
      "type": "scrap-pile",
      "x": 15,
      "y": 18,
      "name": "",
      "rot": 342,
      "scale": 1.03,
      "variant": "heavy"
     },
     {
      "id": "p10",
      "type": "scrap-pile",
      "x": 35.2,
      "y": 18.9,
      "name": "",
      "rot": 221,
      "scale": 0.98,
      "variant": "heavy"
     },
     {
      "id": "p11",
      "type": "scrap-pile",
      "x": 24.3,
      "y": 10.2,
      "name": "",
      "rot": 231,
      "scale": 1.14,
      "variant": "light"
     },
     {
      "id": "p12",
      "type": "scrap-pile",
      "x": 18,
      "y": 6.8,
      "name": "",
      "rot": 164,
      "scale": 0.85,
      "variant": "heavy"
     },
     {
      "id": "p13",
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
      "id": "p14",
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
     },
     {
      "id": "p15",
      "type": "container",
      "x": 32,
      "y": 8,
      "name": "",
      "rot": 0,
      "scale": 1,
      "variant": "intact",
      "collide": true,
      "blockLos": true,
      "destructible": false,
      "hp": 400,
      "onDestroy": "stay",
      "debris": 20
     },
     {
      "id": "p16",
      "type": "container",
      "x": 17.5,
      "y": 16,
      "name": "",
      "rot": 0,
      "scale": 1,
      "variant": "intact",
      "collide": true,
      "blockLos": true,
      "destructible": false,
      "hp": 400,
      "onDestroy": "stay",
      "debris": 20
     },
     {
      "id": "p17",
      "type": "barrel-explosive",
      "x": 22,
      "y": 13,
      "name": "",
      "rot": 0,
      "scale": 1,
      "variant": "intact",
      "collide": true,
      "destructible": true,
      "explosion": {
       "radius": 3,
       "damage": 60
      },
      "hp": 30,
      "onDestroy": "remove",
      "debris": 15
     },
     {
      "id": "p18",
      "type": "barrel-explosive",
      "x": 26,
      "y": 10,
      "name": "",
      "rot": 0,
      "scale": 1,
      "variant": "intact",
      "collide": true,
      "destructible": true,
      "explosion": {
       "radius": 3,
       "damage": 60
      },
      "hp": 30,
      "onDestroy": "remove",
      "debris": 15
     },
     {
      "id": "p19",
      "type": "barrel-explosive",
      "x": 27,
      "y": 16.5,
      "name": "",
      "rot": 0,
      "scale": 1,
      "variant": "intact",
      "collide": true,
      "destructible": true,
      "explosion": {
       "radius": 3,
       "damage": 60
      },
      "hp": 30,
      "onDestroy": "remove",
      "debris": 15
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
      "x": 20,
      "y": 170,
      "cfg": {
       "title": "Ataque a torre inimiga com o robô Devastador",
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
            "cls": "devastator",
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
      "x": 540,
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
      "x": 280,
      "y": 170,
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
      "name": "Gere o robo",
      "x": 270,
      "y": 20,
      "cfg": {
       "title": "Gere o robô Devastador",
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
         "text": "Gere o robô Devastador",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "robot_spawned",
            "not": false,
            "team": "player",
            "cls": "devastator",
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
      "name": "Novo Apolo desbloqueado",
      "x": 30,
      "y": 20,
      "cfg": {
       "text": "Robô Devastador desbloqueado",
       "tone": "ok",
       "seconds": 5,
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
      "name": "Programe o robô",
      "x": 510,
      "y": 20,
      "cfg": {
       "title": "Programe o robô Devastador para ataca inimigos",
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
            "cls": "devastator",
            "count": 1,
            "scope": "since"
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
      "id": "n16",
      "kind": "mission",
      "type": "mission",
      "name": "Missão",
      "x": 750,
      "y": 20,
      "cfg": {
       "title": "Mate 3 robores inimigos",
       "description": "",
       "order": "free",
       "optional": false,
       "repeat": false,
       "successMsg": "",
       "popup": true,
       "popupSeconds": 4,
       "objectives": [
        {
         "id": "o1",
         "text": "Mate 3 robores inimigos com o Devastador",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "killed_enemy",
            "not": false,
            "team": "player",
            "cls": "devastator",
            "count": 3,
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
   "rev": 169
  }
 ]
});
