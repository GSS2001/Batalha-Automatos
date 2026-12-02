/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-25T16:58:32.394Z",
 "generator": "Modo Desenvolvedor",
 "levels": [
  {
   "name": "Nível 4",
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
       "nextE": 18,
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
          "v": 65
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
         "y": 836,
         "p": {
          "cls": "gun",
          "variant": "mg",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "eb",
         "type": "baseState",
         "x": 24,
         "y": 614,
         "p": {
          "which": "enemy",
          "op": "<",
          "v": 55
         }
        },
        {
         "id": "p1",
         "type": "spawn",
         "x": -64,
         "y": 836,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "p2",
         "type": "spawn",
         "x": -152,
         "y": 1058,
         "p": {
          "cls": "shotgun",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "p3",
         "type": "spawn",
         "x": -152,
         "y": 1254,
         "p": {
          "cls": "sword",
          "variant": "pistol",
          "mode": "skip",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "al",
         "type": "compare",
         "x": 200,
         "y": 836,
         "p": {
          "src": "allies",
          "bands": 1,
          "op": "<",
          "v": 2
         }
        },
        {
         "id": "f1",
         "type": "spawn",
         "x": 112,
         "y": 1058,
         "p": {
          "cls": "shield",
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
         "y": 1254,
         "p": {
          "cls": "gun",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "b1",
         "type": "spawn",
         "x": 376,
         "y": 1058,
         "p": {
          "cls": "shield",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "b2",
         "type": "spawn",
         "x": 376,
         "y": 1254,
         "p": {
          "cls": "gun",
          "variant": "mg",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "b3",
         "type": "spawn",
         "x": 376,
         "y": 1476,
         "p": {
          "cls": "sniper",
          "variant": "pistol",
          "mode": "wait",
          "pos": "tower",
          "spot": "any"
         }
        },
        {
         "id": "b4",
         "type": "spawn",
         "x": 376,
         "y": 1672,
         "p": {
          "cls": "shotgun",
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
         "from": "d2",
         "port": "out",
         "to": "d3"
        },
        {
         "id": "e7",
         "from": "dg",
         "port": "false",
         "to": "eb"
        },
        {
         "id": "e8",
         "from": "eb",
         "port": "true",
         "to": "p1"
        },
        {
         "id": "e9",
         "from": "p1",
         "port": "out",
         "to": "p2"
        },
        {
         "id": "e10",
         "from": "p2",
         "port": "out",
         "to": "p3"
        },
        {
         "id": "e11",
         "from": "eb",
         "port": "false",
         "to": "al"
        },
        {
         "id": "e12",
         "from": "al",
         "port": "true",
         "to": "f1"
        },
        {
         "id": "e13",
         "from": "f1",
         "port": "out",
         "to": "f2"
        },
        {
         "id": "e14",
         "from": "al",
         "port": "false",
         "to": "b1"
        },
        {
         "id": "e15",
         "from": "b1",
         "port": "out",
         "to": "b2"
        },
        {
         "id": "e16",
         "from": "b2",
         "port": "out",
         "to": "b3"
        },
        {
         "id": "e17",
         "from": "b3",
         "port": "out",
         "to": "b4"
        }
       ]
      },
      "towerGun": {
       "id": "enemy.towerGun",
       "ctx": "tower",
       "cls": null,
       "version": 1,
       "nextId": 1,
       "nextE": 13,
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
         "type": "baseState",
         "x": -108,
         "y": 118,
         "p": {
          "which": "own",
          "op": "<",
          "v": 65
         }
        },
        {
         "id": "dUrg",
         "type": "tDetect",
         "x": -240,
         "y": 340,
         "p": {
          "vis": 0
         }
        },
        {
         "id": "dPat",
         "type": "tDetect",
         "x": 24,
         "y": 340,
         "p": {
          "vis": 0
         }
        },
        {
         "id": "l",
         "type": "tLos",
         "x": -240,
         "y": 510,
         "p": {}
        },
        {
         "id": "f",
         "type": "tFire",
         "x": -372,
         "y": 654,
         "p": {}
        },
        {
         "id": "wFast",
         "type": "wait",
         "x": -108,
         "y": 654,
         "p": {
          "s": 0.1
         }
        },
        {
         "id": "wIdle",
         "type": "wait",
         "x": 24,
         "y": 510,
         "p": {
          "s": 0.3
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
         "to": "dUrg"
        },
        {
         "id": "e3",
         "from": "dg",
         "port": "false",
         "to": "dPat"
        },
        {
         "id": "e4",
         "from": "dUrg",
         "port": "true",
         "to": "l"
        },
        {
         "id": "e5",
         "from": "dUrg",
         "port": "false",
         "to": "wIdle"
        },
        {
         "id": "e6",
         "from": "dPat",
         "port": "true",
         "to": "l"
        },
        {
         "id": "e7",
         "from": "dPat",
         "port": "false",
         "to": "wIdle"
        },
        {
         "id": "e8",
         "from": "l",
         "port": "true",
         "to": "f"
        },
        {
         "id": "e9",
         "from": "l",
         "port": "false",
         "to": "wFast"
        },
        {
         "id": "e10",
         "from": "f",
         "port": "out",
         "to": "dUrg"
        },
        {
         "id": "e11",
         "from": "wFast",
         "port": "out",
         "to": "dUrg"
        },
        {
         "id": "e12",
         "from": "wIdle",
         "port": "out",
         "to": "dg"
        }
       ]
      },
      "sword": {
       "id": "enemy.sword",
       "ctx": "robot",
       "cls": "sword",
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
          "v": 35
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
          "v": 30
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
         "x": -14,
         "y": 1150,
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
         "x": 294,
         "y": 1430,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 382,
         "y": 1652,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 118,
         "y": 1652,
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
         "x": -58,
         "y": 1938,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 206,
         "y": 1938,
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
         "x": -278,
         "y": 1150,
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
         "x": 470,
         "y": 1938,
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
         "x": -1202,
         "y": 1652,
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
         "x": -234,
         "y": 1430,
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
         "x": 30,
         "y": 1430,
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
          "v": 20
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -806,
         "y": 1150,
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
         "x": -1026,
         "y": 1430,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -542,
         "y": 1150,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -498,
         "y": 1430,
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
         "x": -674,
         "y": 1652,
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
         "id": "selF",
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
         "id": "tgtLo",
         "type": "hpPct",
         "x": 24,
         "y": 706,
         "p": {
          "who": "target",
          "op": "<=",
          "v": 45
         }
        },
        {
         "id": "ac",
         "type": "alliesCnt",
         "x": 288,
         "y": 706,
         "p": {
          "r": 5,
          "op": ">=",
          "v": 2
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 665,
         "y": 928,
         "p": {
          "who": "nearest",
          "r": 8
         }
        },
        {
         "id": "selFr",
         "type": "select",
         "x": 401,
         "y": 928,
         "p": {
          "crit": "fragile",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "selN",
         "type": "select",
         "x": 778,
         "y": 1150,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 137,
         "y": 928,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 250,
         "y": 1150,
         "p": {
          "hits": 2,
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": "<",
             "v": 20
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 30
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
         "x": 558,
         "y": 1430,
         "p": {
          "crit": "shield",
          "r": 8
         }
        },
        {
         "id": "fol",
         "type": "followAlly",
         "x": 646,
         "y": 1652,
         "p": {
          "who": "cur",
          "d": 2.5,
          "tmo": 1.5,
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
             "v": 35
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
         "x": 514,
         "y": 1150,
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
             "v": 35
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 30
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
         "id": "ad",
         "type": "advance",
         "x": 910,
         "y": 1652,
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
             "v": 35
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
         "to": "selF"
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
         "to": "selF"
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
         "to": "selF"
        },
        {
         "id": "e48",
         "from": "selF",
         "port": "true",
         "to": "tgtLo"
        },
        {
         "id": "e49",
         "from": "tgtLo",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e50",
         "from": "tgtLo",
         "port": "false",
         "to": "ac"
        },
        {
         "id": "e51",
         "from": "selF",
         "port": "false",
         "to": "ac"
        },
        {
         "id": "e52",
         "from": "ac",
         "port": "true",
         "to": "selFr"
        },
        {
         "id": "e53",
         "from": "ac",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e54",
         "from": "selFr",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e55",
         "from": "selFr",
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
         "to": "selN"
        },
        {
         "id": "e58",
         "from": "selN",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e59",
         "from": "selN",
         "port": "false",
         "to": "sa"
        },
        {
         "id": "e60",
         "from": "sa",
         "port": "true",
         "to": "fol"
        },
        {
         "id": "e61",
         "from": "fol",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e62",
         "from": "fol",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e63",
         "from": "sa",
         "port": "false",
         "to": "ad"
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
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e71",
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
          "v": 28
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
          "v": 30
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
         "x": 99,
         "y": 1240,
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
         "x": 297,
         "y": 1500,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 509,
         "y": 1760,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 245,
         "y": 1760,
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
         "y": 1982,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 377,
         "y": 1982,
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
         "y": 1240,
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
             "v": 86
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
         "y": 1982,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 86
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
         "y": 1760,
         "p": {
          "stops": [
           {
            "c": "hpPct",
            "p": {
             "who": "self",
             "op": ">=",
             "v": 86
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
         "y": 1500,
         "p": {
          "v": 92,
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
             "v": 35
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
         "y": 1500,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 86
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
          "v": 18
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -693,
         "y": 1240,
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
         "y": 1500,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -429,
         "y": 1240,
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
         "y": 1500,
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
         "x": -547,
         "y": 1760,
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
         "id": "sa",
         "type": "selectAlly",
         "x": 24,
         "y": 484,
         "p": {
          "crit": "underAttack",
          "r": 8
         }
        },
        {
         "id": "ahp",
         "type": "allyHpPct",
         "x": 24,
         "y": 706,
         "p": {
          "who": "cur",
          "what": "hp",
          "op": "<",
          "v": 65
         }
        },
        {
         "id": "pa",
         "type": "protectAlly",
         "x": 137,
         "y": 954,
         "p": {
          "who": "cur",
          "d": 1.5,
          "tmo": 1.8,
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
            "c": "allyHpPct",
            "p": {
             "who": "cur",
             "what": "hp",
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
         "id": "sh",
         "type": "shPct",
         "x": 288,
         "y": 706,
         "p": {
          "who": "self",
          "op": "<",
          "v": 48
         }
        },
        {
         "id": "uaS",
         "type": "underAttack",
         "x": 401,
         "y": 954,
         "p": {}
        },
        {
         "id": "df",
         "type": "defend",
         "x": 363,
         "y": 1240,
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
         "id": "sel",
         "type": "select",
         "x": 665,
         "y": 954,
         "p": {
          "crit": "towerThreat",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 891,
         "y": 1240,
         "p": {
          "who": "cur",
          "r": 0
         }
        },
        {
         "id": "sel2",
         "type": "select",
         "x": 1089,
         "y": 1500,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "sel3",
         "type": "select",
         "x": 1037,
         "y": 1760,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 627,
         "y": 1240,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 561,
         "y": 1500,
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
             "v": 30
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
         "y": 1500,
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
             "v": 28
            },
            "neg": false,
            "g": "and"
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 30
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
         "x": 905,
         "y": 1982,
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
         "to": "sa"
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
         "to": "sa"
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
         "to": "sa"
        },
        {
         "id": "e48",
         "from": "sa",
         "port": "true",
         "to": "ahp"
        },
        {
         "id": "e49",
         "from": "ahp",
         "port": "true",
         "to": "pa"
        },
        {
         "id": "e50",
         "from": "pa",
         "port": "out",
         "to": "sel"
        },
        {
         "id": "e51",
         "from": "pa",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e52",
         "from": "ahp",
         "port": "false",
         "to": "sh"
        },
        {
         "id": "e53",
         "from": "sa",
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
         "to": "sel"
        },
        {
         "id": "e57",
         "from": "df",
         "port": "stop",
         "to": "sel"
        },
        {
         "id": "e58",
         "from": "uaS",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e59",
         "from": "sh",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e60",
         "from": "sel",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e61",
         "from": "sel",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e62",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e63",
         "from": "fa",
         "port": "false",
         "to": "sel2"
        },
        {
         "id": "e64",
         "from": "sel2",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e65",
         "from": "sel2",
         "port": "false",
         "to": "sel3"
        },
        {
         "id": "e66",
         "from": "sel3",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e67",
         "from": "sel3",
         "port": "false",
         "to": "ad"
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
         "to": "sa"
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
          "v": 30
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
         "x": -86,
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
         "x": 27,
         "y": 1168,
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
         "x": 115,
         "y": 1448,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 313,
         "y": 1734,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 49,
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
         "x": -127,
         "y": 1948,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 137,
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
         "x": -237,
         "y": 1168,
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
         "x": 401,
         "y": 1948,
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
         "x": -1271,
         "y": 1734,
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
         "x": -413,
         "y": 1448,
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
         "x": -149,
         "y": 1448,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 90
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -350,
         "y": 928,
         "p": {
          "who": "self",
          "op": "<",
          "v": 22
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -765,
         "y": 1168,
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
         "x": -1205,
         "y": 1448,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -501,
         "y": 1168,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -677,
         "y": 1448,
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
         "x": -878,
         "y": 928,
         "p": {
          "hits": 1
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -614,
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
         "x": -743,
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
         "id": "ac",
         "type": "alliesCnt",
         "x": 24,
         "y": 484,
         "p": {
          "r": 6,
          "op": ">=",
          "v": 2
         }
        },
        {
         "id": "selB",
         "type": "select",
         "x": 24,
         "y": 706,
         "p": {
          "crit": "lowHp",
          "kind": "all",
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
         "id": "selFr",
         "type": "select",
         "x": 178,
         "y": 928,
         "p": {
          "crit": "fragile",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "nr",
         "type": "dist",
         "x": 442,
         "y": 928,
         "p": {
          "bands": 1,
          "op": "<",
          "v": 5
         }
        },
        {
         "id": "kd",
         "type": "keepDist",
         "x": 555,
         "y": 1168,
         "p": {
          "d": 2.8,
          "s": 0.65,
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
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 30
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 819,
         "y": 1168,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 907,
         "y": 1448,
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
             "v": 30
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
         "x": 291,
         "y": 1168,
         "p": {
          "crit": "nearest",
          "r": 8
         }
        },
        {
         "id": "fol",
         "type": "followAlly",
         "x": 379,
         "y": 1448,
         "p": {
          "who": "cur",
          "d": 3,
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
         "id": "me",
         "type": "moveEnemy",
         "x": 1171,
         "y": 1448,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 2.2,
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
             "v": 30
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
         "x": 643,
         "y": 1448,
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
         "to": "ac"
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
         "to": "ac"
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
         "to": "ac"
        },
        {
         "id": "e48",
         "from": "ac",
         "port": "true",
         "to": "selB"
        },
        {
         "id": "e49",
         "from": "ac",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e50",
         "from": "fa",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e51",
         "from": "fa",
         "port": "false",
         "to": "selB"
        },
        {
         "id": "e52",
         "from": "selB",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e53",
         "from": "selB",
         "port": "false",
         "to": "selFr"
        },
        {
         "id": "e54",
         "from": "selFr",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e55",
         "from": "selFr",
         "port": "false",
         "to": "sa"
        },
        {
         "id": "e56",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e57",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e58",
         "from": "kd",
         "port": "out",
         "to": "rg"
        },
        {
         "id": "e59",
         "from": "kd",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e60",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e61",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e63",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e64",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e65",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e66",
         "from": "sa",
         "port": "true",
         "to": "fol"
        },
        {
         "id": "e67",
         "from": "fol",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e68",
         "from": "fol",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e69",
         "from": "sa",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e70",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e71",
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
          "v": 30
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
         "x": -86,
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
         "x": 27,
         "y": 1168,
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
         "x": 115,
         "y": 1448,
         "p": {
          "r": 5
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 313,
         "y": 1734,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 49,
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
         "x": -127,
         "y": 1948,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 137,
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
         "x": -237,
         "y": 1168,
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
         "x": 401,
         "y": 1948,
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
         "x": -1271,
         "y": 1734,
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
         "x": -413,
         "y": 1448,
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
         "x": -149,
         "y": 1448,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 90
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -350,
         "y": 928,
         "p": {
          "who": "self",
          "op": "<",
          "v": 24
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -765,
         "y": 1168,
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
         "x": -1205,
         "y": 1448,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -501,
         "y": 1168,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -677,
         "y": 1448,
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
         "x": -878,
         "y": 928,
         "p": {
          "hits": 2
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -614,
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
         "x": -743,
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
         "id": "ac",
         "type": "alliesCnt",
         "x": 24,
         "y": 484,
         "p": {
          "r": 6,
          "op": ">=",
          "v": 2
         }
        },
        {
         "id": "selB",
         "type": "select",
         "x": 24,
         "y": 706,
         "p": {
          "crit": "lowHp",
          "kind": "all",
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
         "id": "selFr",
         "type": "select",
         "x": 178,
         "y": 928,
         "p": {
          "crit": "fragile",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "nr",
         "type": "dist",
         "x": 442,
         "y": 928,
         "p": {
          "bands": 1,
          "op": "<",
          "v": 5
         }
        },
        {
         "id": "kd",
         "type": "keepDist",
         "x": 555,
         "y": 1168,
         "p": {
          "d": 6.2,
          "s": 0.65,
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
             "v": 30
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 819,
         "y": 1168,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 907,
         "y": 1448,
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
             "v": 30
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
         "x": 291,
         "y": 1168,
         "p": {
          "crit": "nearest",
          "r": 10
         }
        },
        {
         "id": "fol",
         "type": "followAlly",
         "x": 379,
         "y": 1448,
         "p": {
          "who": "cur",
          "d": 3,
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
         "x": 1171,
         "y": 1448,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 5.2,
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
             "v": 30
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
         "x": 643,
         "y": 1448,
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
         "to": "ac"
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
         "to": "ac"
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
         "to": "ac"
        },
        {
         "id": "e48",
         "from": "ac",
         "port": "true",
         "to": "selB"
        },
        {
         "id": "e49",
         "from": "ac",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e50",
         "from": "fa",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e51",
         "from": "fa",
         "port": "false",
         "to": "selB"
        },
        {
         "id": "e52",
         "from": "selB",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e53",
         "from": "selB",
         "port": "false",
         "to": "selFr"
        },
        {
         "id": "e54",
         "from": "selFr",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e55",
         "from": "selFr",
         "port": "false",
         "to": "sa"
        },
        {
         "id": "e56",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e57",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e58",
         "from": "kd",
         "port": "out",
         "to": "rg"
        },
        {
         "id": "e59",
         "from": "kd",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e60",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e61",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e63",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e64",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e65",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e66",
         "from": "sa",
         "port": "true",
         "to": "fol"
        },
        {
         "id": "e67",
         "from": "fol",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e68",
         "from": "fol",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e69",
         "from": "sa",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e70",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e71",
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
          "v": 30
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
         "x": -86,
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
         "x": 27,
         "y": 1168,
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
         "x": 115,
         "y": 1448,
         "p": {
          "r": 8
         }
        },
        {
         "id": "ua0",
         "type": "underAttack",
         "x": 313,
         "y": 1734,
         "p": {}
        },
        {
         "id": "ret",
         "type": "retreat",
         "x": 49,
         "y": 1734,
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
         "x": -127,
         "y": 1948,
         "p": {}
        },
        {
         "id": "hc2",
         "type": "compare",
         "x": 137,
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
         "x": -237,
         "y": 1168,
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
         "x": 401,
         "y": 1948,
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
         "x": -1271,
         "y": 1734,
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
         "x": -413,
         "y": 1448,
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
         "x": -149,
         "y": 1448,
         "p": {
          "who": "self",
          "op": ">=",
          "v": 90
         }
        },
        {
         "id": "rCr",
         "type": "hpPct",
         "x": -350,
         "y": 928,
         "p": {
          "who": "self",
          "op": "<",
          "v": 36
         }
        },
        {
         "id": "rEsc",
         "type": "retreat",
         "x": -765,
         "y": 1168,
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
         "x": -1205,
         "y": 1448,
         "p": {}
        },
        {
         "id": "selA",
         "type": "select",
         "x": -501,
         "y": 1168,
         "p": {
          "crit": "attackingMe",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "selC",
         "type": "select",
         "x": -677,
         "y": 1448,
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
         "x": -878,
         "y": 928,
         "p": {
          "hits": 1
         }
        },
        {
         "id": "meC",
         "type": "moveEnemy",
         "x": -614,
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
         "x": -743,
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
         "id": "ac",
         "type": "alliesCnt",
         "x": 24,
         "y": 484,
         "p": {
          "r": 6,
          "op": ">=",
          "v": 2
         }
        },
        {
         "id": "selB",
         "type": "select",
         "x": 24,
         "y": 706,
         "p": {
          "crit": "bestRange",
          "kind": "all",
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
         "id": "selFr",
         "type": "select",
         "x": 178,
         "y": 928,
         "p": {
          "crit": "fragile",
          "kind": "robots",
          "r": 0
         }
        },
        {
         "id": "nr",
         "type": "dist",
         "x": 442,
         "y": 928,
         "p": {
          "bands": 3,
          "op": "<",
          "v": 5
         }
        },
        {
         "id": "kd",
         "type": "keepDist",
         "x": 555,
         "y": 1168,
         "p": {
          "d": 13,
          "s": 0.65,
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
           },
           {
            "c": "hpPct",
            "p": {
             "who": "target",
             "op": "<=",
             "v": 30
            },
            "neg": true,
            "g": "and"
           }
          ]
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": 819,
         "y": 1168,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": 907,
         "y": 1448,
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
             "v": 30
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
         "x": 291,
         "y": 1168,
         "p": {
          "crit": "shield",
          "r": 10
         }
        },
        {
         "id": "fol",
         "type": "followAlly",
         "x": 379,
         "y": 1448,
         "p": {
          "who": "cur",
          "d": 5,
          "tmo": 1.6,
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
           }
          ]
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 1171,
         "y": 1448,
         "p": {
          "pref": "cur",
          "det": 0,
          "dmin": 12,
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
             "v": 30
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
         "x": 643,
         "y": 1448,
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
         "to": "ac"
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
         "to": "ac"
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
         "to": "ac"
        },
        {
         "id": "e48",
         "from": "ac",
         "port": "true",
         "to": "selB"
        },
        {
         "id": "e49",
         "from": "ac",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e50",
         "from": "fa",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e51",
         "from": "fa",
         "port": "false",
         "to": "selB"
        },
        {
         "id": "e52",
         "from": "selB",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e53",
         "from": "selB",
         "port": "false",
         "to": "selFr"
        },
        {
         "id": "e54",
         "from": "selFr",
         "port": "true",
         "to": "nr"
        },
        {
         "id": "e55",
         "from": "selFr",
         "port": "false",
         "to": "sa"
        },
        {
         "id": "e56",
         "from": "nr",
         "port": "true",
         "to": "kd"
        },
        {
         "id": "e57",
         "from": "nr",
         "port": "false",
         "to": "rg"
        },
        {
         "id": "e58",
         "from": "kd",
         "port": "out",
         "to": "rg"
        },
        {
         "id": "e59",
         "from": "kd",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e60",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e61",
         "from": "at",
         "port": "out",
         "to": "lo"
        },
        {
         "id": "e62",
         "from": "at",
         "port": "stop",
         "to": "rCr"
        },
        {
         "id": "e63",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e64",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e65",
         "from": "me",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e66",
         "from": "sa",
         "port": "true",
         "to": "fol"
        },
        {
         "id": "e67",
         "from": "fol",
         "port": "out",
         "to": "ad"
        },
        {
         "id": "e68",
         "from": "fol",
         "port": "stop",
         "to": "lo"
        },
        {
         "id": "e69",
         "from": "sa",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e70",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e71",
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
    "interval": 1.5,
    "amount": 1,
    "max": 20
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
    "after": "lv-8"
   },
   "next": null,
   "id": "lv-9",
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
      "x": 30,
      "y": 170,
      "cfg": {
       "title": "Ataque a torre inimiga com o robô Apolo",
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
            "cls": "sniper",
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
      "x": 520,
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
      "x": 270,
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
      "x": 290,
      "y": 40,
      "cfg": {
       "title": "Gere o robô Apolo",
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
         "text": "Gere o robô Apolo",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "robot_spawned",
            "not": false,
            "team": "player",
            "cls": "sniper",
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
      "y": 30,
      "cfg": {
       "text": "Robô Apolo desbloqueado",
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
      "name": "Programe o robô",
      "x": 540,
      "y": 30,
      "cfg": {
       "title": "Programe o robô Apolo para ataca inimigos",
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
            "cls": "sniper",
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
      "x": 790,
      "y": 30,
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
         "text": "Mate 3 robores inimigos com o Apolo",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "killed_enemy",
            "not": false,
            "team": "player",
            "cls": "sniper",
            "count": 5,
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
   "rev": 182
  }
 ]
});
