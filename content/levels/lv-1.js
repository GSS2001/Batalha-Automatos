/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-18T17:58:10.352Z",
 "generator": "Modo Desenvolvedor",
 "levels": [
  {
   "name": "Tutorial",
   "category": {
    "kind": "campaign",
    "ref": null
   },
   "description": "",
   "difficulty": 1,
   "rules": {
    "player": {
     "block": {
      "troop:shield": true,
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
      "block:avoid": true,
      "block:goBase": true,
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
      "block:goHeal": true,
      "block:followAlly": true,
      "block:protectAlly": true,
      "block:allyDist": true,
      "block:allyClass": true,
      "block:enemyClass": true,
      "block:moving": true,
      "block:alliesCnt": true,
      "block:allyHpPct": true,
      "block:defend": true,
      "block:waitRecover": true,
      "block:tDetect": true,
      "block:tLos": true,
      "block:tFire": true,
      "block:selectAlly": true,
      "block:focusAllyTarget": true,
      "block:allyUnderAttack": true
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
      "troop:shield": true,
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
       "version": 3,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -1,
         "y": 13,
         "p": {}
        }
       ],
       "edges": []
      },
      "towerGun": {
       "id": "enemy.towerGun",
       "ctx": "tower",
       "cls": null,
       "version": 3,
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
       "version": 16,
       "nodes": [
        {
         "id": "s",
         "type": "start",
         "x": -98,
         "y": 0,
         "p": {}
        },
        {
         "id": "lo",
         "type": "hpPct",
         "x": -98,
         "y": 118,
         "p": {
          "who": "self",
          "op": "<",
          "v": 30
         }
        },
        {
         "id": "rb",
         "type": "retreat",
         "x": -220,
         "y": 314,
         "p": {
          "d": 6
         }
        },
        {
         "id": "gb",
         "type": "goBase",
         "x": -301,
         "y": 484,
         "p": {}
        },
        {
         "id": "wr",
         "type": "waitRecover",
         "x": -423,
         "y": 680,
         "p": {
          "v": 100,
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
         "id": "fa",
         "type": "focusAllyTarget",
         "x": 24,
         "y": 314,
         "p": {
          "who": "any",
          "r": 0
         }
        },
        {
         "id": "sel",
         "type": "select",
         "x": 187,
         "y": 484,
         "p": {
          "crit": "nearest",
          "kind": "all",
          "r": 0
         }
        },
        {
         "id": "rg",
         "type": "inRange",
         "x": -57,
         "y": 484,
         "p": {}
        },
        {
         "id": "at",
         "type": "attack",
         "x": -179,
         "y": 680,
         "p": {
          "hits": 1
         }
        },
        {
         "id": "me",
         "type": "moveEnemy",
         "x": 65,
         "y": 680,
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
           }
          ]
         }
        },
        {
         "id": "ad",
         "type": "advance",
         "x": 309,
         "y": 680,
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
         "to": "rb"
        },
        {
         "id": "e3",
         "from": "rb",
         "port": "out",
         "to": "gb"
        },
        {
         "id": "e4",
         "from": "gb",
         "port": "out",
         "to": "wr"
        },
        {
         "id": "e5",
         "from": "wr",
         "port": "out",
         "to": "fa"
        },
        {
         "id": "e6",
         "from": "lo",
         "port": "false",
         "to": "fa"
        },
        {
         "id": "e7",
         "from": "fa",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e8",
         "from": "fa",
         "port": "false",
         "to": "sel"
        },
        {
         "id": "e9",
         "from": "sel",
         "port": "true",
         "to": "rg"
        },
        {
         "id": "e10",
         "from": "sel",
         "port": "false",
         "to": "ad"
        },
        {
         "id": "e11",
         "from": "rg",
         "port": "true",
         "to": "at"
        },
        {
         "id": "e12",
         "from": "rg",
         "port": "false",
         "to": "me"
        },
        {
         "id": "e13",
         "from": "ad",
         "port": "out",
         "to": "me"
        },
        {
         "id": "e14",
         "from": "me",
         "port": "out",
         "to": "at"
        },
        {
         "id": "e15",
         "from": "wr",
         "port": "stop",
         "to": "sel"
        },
        {
         "id": "e16",
         "from": "me",
         "port": "stop",
         "to": "rb"
        },
        {
         "id": "e17",
         "from": "ad",
         "port": "stop",
         "to": "lo"
        }
       ],
       "nextE": 18
      },
      "shield": {
       "id": "enemy.shield",
       "ctx": "robot",
       "cls": "shield",
       "version": 4,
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
      "shotgun": {
       "id": "enemy.shotgun",
       "ctx": "robot",
       "cls": "shotgun",
       "version": 3,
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
       "version": 3,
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
       "version": 3,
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
       "version": 3,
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
    "ai": {
     "format": "batalha-automatos",
     "version": 1,
     "programs": {
      "player": {
       "tower": {
        "id": "player.tower",
        "ctx": "tower",
        "cls": null,
        "version": 2,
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
       "towerGun": {
        "id": "player.towerGun",
        "ctx": "tower",
        "cls": null,
        "version": 2,
        "nodes": [
         {
          "id": "s",
          "type": "start",
          "x": 0,
          "y": 0,
          "p": {}
         },
         {
          "id": "d",
          "type": "tDetect",
          "x": 0,
          "y": 150,
          "p": {
           "vis": 8
          }
         },
         {
          "id": "l",
          "type": "tLos",
          "x": -117,
          "y": 300,
          "p": {}
         },
         {
          "id": "f",
          "type": "tFire",
          "x": 0,
          "y": 450,
          "p": {}
         },
         {
          "id": "w",
          "type": "wait",
          "x": 118,
          "y": 300,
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
          "to": "d"
         },
         {
          "id": "e2",
          "from": "d",
          "port": "true",
          "to": "l"
         },
         {
          "id": "e3",
          "from": "d",
          "port": "false",
          "to": "w"
         },
         {
          "id": "e4",
          "from": "l",
          "port": "true",
          "to": "f"
         },
         {
          "id": "e5",
          "from": "l",
          "port": "false",
          "to": "w"
         }
        ]
       },
       "sword": {
        "id": "player.sword",
        "ctx": "robot",
        "cls": "sword",
        "version": 2,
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
       "shield": {
        "id": "player.shield",
        "ctx": "robot",
        "cls": "shield",
        "version": 3,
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
       "shotgun": {
        "id": "player.shotgun",
        "ctx": "robot",
        "cls": "shotgun",
        "version": 3,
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
        "id": "player.gun",
        "ctx": "robot",
        "cls": "gun",
        "version": 3,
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
        "id": "player.sniper",
        "ctx": "robot",
        "cls": "sniper",
        "version": 3,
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
        "id": "player.devastator",
        "ctx": "robot",
        "cls": "devastator",
        "version": 3,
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
      },
      "enemy": {}
     }
    }
   },
   "manualProd": false,
   "modes": [],
   "modeOverrides": {},
   "econ": {
    "start": 1,
    "interval": 5,
    "amount": 1,
    "max": 5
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
    "after": null
   },
   "next": "lv-3",
   "id": "lv-1",
   "map": {
    "arena": {
     "w": 48,
     "h": 24
    },
    "obstacles": [
     [
      22,
      1,
      4,
      6
     ],
     [
      22,
      17,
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
    "props": [
     {
      "id": "p1",
      "type": "barricade",
      "x": 17.5,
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
      "id": "p2",
      "type": "barricade",
      "x": 31.5,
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
    ]
   },
   "campaign": {
    "enabled": true,
    "start": "n9",
    "nodes": [
     {
      "id": "n2",
      "kind": "mission",
      "type": "mission",
      "name": "Tutoria 1",
      "x": 1570,
      "y": 640,
      "cfg": {
       "title": "Ir até a torre inimiga",
       "description": "Clique encima do robô e programe o robô para ir até a torre inimiga",
       "order": "ordered",
       "optional": false,
       "repeat": false,
       "successMsg": "",
       "popup": false,
       "popupSeconds": 4,
       "objectives": [
        {
         "id": "o1",
         "text": "Clique no robô ou abra o editor e programe o robô gladiador para ir até a torre inimiga",
         "optional": false,
         "cond": {
          "combine": "all",
          "items": [
           {
            "type": "at_pos",
            "not": false,
            "team": "player",
            "cls": "any",
            "where": "tower_enemy",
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
       "out": "n47"
      }
     },
     {
      "id": "n3",
      "kind": "mission",
      "type": "mission",
      "name": "Turorial 2",
      "x": 2360,
      "y": 830,
      "cfg": {
       "title": "Ataque a torre inimiga",
       "description": "Programe o robô para atacar a torre inimiga",
       "order": "ordered",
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
       "out": "n4"
      }
     },
     {
      "id": "n4",
      "kind": "action",
      "type": "spawn",
      "name": "Gerar robôs",
      "x": 20,
      "y": 1050,
      "cfg": {
       "team": "enemy",
       "cls": "sword",
       "variant": null,
       "count": 1,
       "times": 1,
       "pos": {
        "mode": "point",
        "x": 24,
        "y": 24,
        "spread": 2,
        "spawn": "any"
       }
      },
      "next": {
       "out": "n5"
      }
     },
     {
      "id": "n5",
      "kind": "mission",
      "type": "mission",
      "name": "Tutoria 3",
      "x": 270,
      "y": 1070,
      "cfg": {
       "title": "Ataque o robô inimigo",
       "description": "Ataque o robô inimigo que apareceu no mapa",
       "order": "ordered",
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
            "type": "attacked_enemy",
            "not": false,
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
       "out": "n6"
      }
     },
     {
      "id": "n6",
      "kind": "mission",
      "type": "mission",
      "name": "Tutorial 4",
      "x": 520,
      "y": 1070,
      "cfg": {
       "title": "Mate o robô inimigo",
       "description": "Mate o robô inimigo",
       "order": "ordered",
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
            "type": "killed_enemy",
            "not": false,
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
       "out": "n7"
      }
     },
     {
      "id": "n7",
      "kind": "mission",
      "type": "mission",
      "name": "Tutorial 5",
      "x": 770,
      "y": 1070,
      "cfg": {
       "title": "Destrua a torre inimiga",
       "description": "Destruar a torre inimiga para ganha esse nível",
       "order": "ordered",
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
       "out": "n8"
      }
     },
     {
      "id": "n8",
      "kind": "progress",
      "type": "finish",
      "name": "Concluir nível",
      "x": 1020,
      "y": 1090,
      "cfg": {
       "message": "",
       "requireAll": true,
       "text": "Clique na aba arena apos clique em inicia"
      },
      "next": {}
     },
     {
      "id": "n9",
      "kind": "action",
      "type": "message",
      "name": "Bem-vindo ao campo de batalha! ",
      "x": 30,
      "y": 0,
      "cfg": {
       "text": "Aqui, você não controla os robôs diretamente: você programa suas ações e cria estratégias para vencer.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 5,
       "title": "Bem-vindo ao campo de batalha!",
       "advance": "manual",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "keep",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n10"
      }
     },
     {
      "id": "n10",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 280,
      "y": 0,
      "cfg": {
       "text": "🎯 Sua missão: programar seus robôs para derrotar os inimigos e destruir a torre adversária.\n\n⚙️ Prepare sua estratégia, programe seus robôs e veja suas criaçõe",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 5,
       "title": "",
       "advance": "manual",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "keep",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n11"
      }
     },
     {
      "id": "n11",
      "kind": "action",
      "type": "message",
      "name": "Esta é a arena de batalha!",
      "x": 530,
      "y": 20,
      "cfg": {
       "text": "É aqui que seus robôs se movimentam, enfrentam os inimigos e executam as instruções que você programou.\n\n",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 5,
       "title": "Esta é a arena de batalha!",
       "advance": "manual",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "during",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n21"
      }
     },
     {
      "id": "n12",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 1010,
      "y": 20,
      "cfg": {
       "targets": [
        {
         "id": "nav.editor",
         "places": null
        },
        {
         "id": "insp.edit_tower",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "Clique aqui",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n34"
      }
     },
     {
      "id": "n13",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 40,
      "y": 230,
      "cfg": {
       "targets": [
        {
         "id": "pal:spawn",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "Clique aqui",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": {
        "team": "player",
        "key": "tower"
       }
      },
      "next": {
       "out": "n15"
      }
     },
     {
      "id": "n14",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 1540,
      "y": 10,
      "cfg": {
       "text": "No Editor de Programa da Torre de Produção, localize e clique no bloco Gerar Robô para configurar a produção das suas unidades.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "",
       "advance": "link",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": true,
       "pause": "keep",
       "link": "n16",
       "nextBtn": true
      },
      "next": {
       "out": "n13"
      }
     },
     {
      "id": "n15",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 300,
      "y": 220,
      "cfg": {
       "text": "Conecte o bloco Início ao bloco Gerar Robô e define que a produção do robô Gladiador.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "",
       "advance": "link",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "none",
       "link": "n16",
       "nextBtn": false
      },
      "next": {
       "out": "n16"
      }
     },
     {
      "id": "n16",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar bloco gera robô",
      "x": 570,
      "y": 230,
      "cfg": {
       "targets": [
        {
         "id": "node:spawn",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "arrow",
       "label": "Conecte o bloco inicio a esse bloco",
       "end": "cond",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "tower",
          "block": "spawn"
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n17"
      }
     },
     {
      "id": "n17",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 820,
      "y": 210,
      "cfg": {
       "text": "Clique na aba Arena e, em seguida, em Iniciar Batalha para executar a programação da sua torre e verificar se ela consegue gerar os robôs corretamente.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "",
       "advance": "link",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": true,
       "pause": "none",
       "link": "n19",
       "nextBtn": true
      },
      "next": {
       "out": "n18"
      }
     },
     {
      "id": "n18",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar Aba arena",
      "x": 1060,
      "y": 230,
      "cfg": {
       "targets": [
        {
         "id": "nav.arena",
         "places": null
        }
       ],
       "wait": true,
       "timeout": 5,
       "style": "arrow",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n19"
      }
     },
     {
      "id": "n19",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marca inicia e pause",
      "x": 1300,
      "y": 220,
      "cfg": {
       "targets": [
        {
         "id": "run",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n20"
      }
     },
     {
      "id": "n20",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 1540,
      "y": 190,
      "cfg": {
       "text": "Aguarde até que o recurso necessário para gerar o robô seja carregado.\n\nVocê pode acompanhar o progresso na aba Informações da Torre, logo abaixo da barra de Vida.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 8,
       "title": "⏳ Aguarde o carregamento!",
       "advance": "none",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": true,
       "pause": "none",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n26"
      }
     },
     {
      "id": "n21",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 770,
      "y": 0,
      "cfg": {
       "text": "Clique em Editor de Programação para criar os programas que definirão como sua torre e seus robôs agirão durante as batalhas.\n\nPrograme suas ações, prepare suas defesas e crie estratégias para derrotar os inimigos!",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "⚙️ Dê vida à sua estratégia!",
       "advance": "link",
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
      "id": "n22",
      "kind": "check",
      "type": "check",
      "name": "Condição",
      "x": 570,
      "y": 430,
      "cfg": {
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "robot_spawned",
          "not": false,
          "team": "player",
          "cls": "sword",
          "count": 1,
          "scope": "since"
         }
        ]
       },
       "onFalse": "wait",
       "timeout": null
      },
      "next": {
       "yes": "n23",
       "no": null
      }
     },
     {
      "id": "n23",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 810,
      "y": 400,
      "cfg": {
       "text": "Clique no robô que você acabou de produzir e abra o Editor de Programa.\n\nAgora, configure sua programação para que ele se desloque até a torre inimiga.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "🤖 Vamos programar seu robô para atacar!",
       "advance": "link",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "keep",
       "link": "n25",
       "nextBtn": false
      },
      "next": {
       "out": "n24"
      }
     },
     {
      "id": "n24",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 1060,
      "y": 450,
      "cfg": {
       "targets": [
        {
         "id": "unit:player:sword",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n25"
      }
     },
     {
      "id": "n25",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar Editor de programa",
      "x": 1300,
      "y": 450,
      "cfg": {
       "targets": [
        {
         "id": "insp.edit_unit",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n38"
      }
     },
     {
      "id": "n26",
      "kind": "action",
      "type": "delay",
      "name": "Aguardar",
      "x": 40,
      "y": 430,
      "cfg": {
       "seconds": 3
      },
      "next": {
       "out": "n27"
      }
     },
     {
      "id": "n27",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 300,
      "y": 420,
      "cfg": {
       "targets": [
        {
         "id": "hud.speed",
         "places": null
        }
       ],
       "wait": false,
       "timeout": 5,
       "style": "pulse",
       "label": "Coloque em 2X para acelera o tempo",
       "end": "either",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "step_state",
          "not": false,
          "ref": "n22",
          "obj": "",
          "stage": "done"
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n22"
      }
     },
     {
      "id": "n28",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 20,
      "y": 600,
      "cfg": {
       "targets": [
        {
         "id": "pal:advance",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "Adicione e ligue esse bloco ao fluxo",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "tower",
          "block": "advance"
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n39"
      }
     },
     {
      "id": "n30",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 550,
      "y": 590,
      "cfg": {
       "text": "Após finalizar as conexões do fluxograma, clique no botão Atualizar Robôs para aplicar a programação atualizada a todos os robôs da arena.\n\nAssim, suas unidades estarão prontas para executar as novas instruções!",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "",
       "advance": "link",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "none",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n31"
      }
     },
     {
      "id": "n31",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 820,
      "y": 630,
      "cfg": {
       "targets": [
        {
         "id": "ed.updateAll",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null,
       "title": "🔄 Aplique sua programação aos robôs!"
      },
      "next": {
       "out": "n32"
      }
     },
     {
      "id": "n32",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 1070,
      "y": 640,
      "cfg": {
       "targets": [
        {
         "id": "nav.arena",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "Volte a arena",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n33"
      }
     },
     {
      "id": "n33",
      "kind": "action",
      "type": "game_ctl",
      "name": "Pausar / iniciar o jogo",
      "x": 1330,
      "y": 640,
      "cfg": {
       "op": "resume",
       "times": 1
      },
      "next": {
       "out": "n2"
      }
     },
     {
      "id": "n34",
      "kind": "check",
      "type": "check",
      "name": "Condição",
      "x": 1250,
      "y": 30,
      "cfg": {
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "tower",
          "block": "spawn"
         }
        ]
       },
       "onFalse": "branch",
       "timeout": null
      },
      "next": {
       "yes": "n17",
       "no": "n14"
      }
     },
     {
      "id": "n35",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 20,
      "y": 800,
      "cfg": {
       "text": "Volte ao Editor de Programa e adicione o bloco Atacar, conectando-o corretamente ao fluxograma para que seu robô consiga atacar a torre inimiga.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "⚔️ Vamos adicionar o ataque à programação!",
       "advance": "none",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "none",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n40"
      }
     },
     {
      "id": "n36",
      "kind": "check",
      "type": "check",
      "name": "Condição",
      "x": 2040,
      "y": 630,
      "cfg": {
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "sword",
          "block": "attack"
         },
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "sword",
          "block": "select"
         }
        ]
       },
       "onFalse": "branch",
       "timeout": null
      },
      "next": {
       "yes": "n3",
       "no": "n46"
      }
     },
     {
      "id": "n37",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 1340,
      "y": 800,
      "cfg": {
       "text": "Após finalizar a programação, clique novamente em Atualizar Robôs para aplicar as alterações a todos os robôs da arena.",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 4,
       "title": "",
       "advance": "link",
       "advanceSeconds": 5,
       "mode": "normal",
       "minimizable": false,
       "pause": "none",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n43"
      }
     },
     {
      "id": "n38",
      "kind": "check",
      "type": "check",
      "name": "Condição",
      "x": 1540,
      "y": 450,
      "cfg": {
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "sword",
          "block": "advance"
         }
        ]
       },
       "onFalse": "branch",
       "timeout": null
      },
      "next": {
       "yes": "n32",
       "no": "n28"
      }
     },
     {
      "id": "n39",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 290,
      "y": 600,
      "cfg": {
       "targets": [
        {
         "id": "node:advance",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "arrow",
       "label": "Conecte fluxo nesse bloco",
       "end": "cond",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "sword",
          "block": "advance"
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n30"
      }
     },
     {
      "id": "n40",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 260,
      "y": 840,
      "cfg": {
       "targets": [
        {
         "id": "insp.edit_unit",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n48"
      }
     },
     {
      "id": "n41",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 810,
      "y": 830,
      "cfg": {
       "targets": [
        {
         "id": "pal:attack",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n42"
      }
     },
     {
      "id": "n42",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 1090,
      "y": 820,
      "cfg": {
       "targets": [
        {
         "id": "node:attack",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "arrow",
       "label": "Conecte o fluxo nesse bloco",
       "end": "cond",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "sword",
          "block": "attack"
         },
         {
          "type": "prog_has_block",
          "not": false,
          "prog": "sword",
          "block": "select"
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n37"
      }
     },
     {
      "id": "n43",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 1600,
      "y": 810,
      "cfg": {
       "targets": [
        {
         "id": "ed.updateAll",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n44"
      }
     },
     {
      "id": "n44",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 1860,
      "y": 840,
      "cfg": {
       "targets": [
        {
         "id": "nav.arena",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n45"
      }
     },
     {
      "id": "n45",
      "kind": "action",
      "type": "game_ctl",
      "name": "Pausar / iniciar o jogo",
      "x": 2120,
      "y": 840,
      "cfg": {
       "op": "resume",
       "times": 1
      },
      "next": {
       "out": "n3"
      }
     },
     {
      "id": "n46",
      "kind": "action",
      "type": "game_ctl",
      "name": "Pausar / iniciar o jogo",
      "x": 2280,
      "y": 650,
      "cfg": {
       "op": "pause",
       "times": 1
      },
      "next": {
       "out": "n35"
      }
     },
     {
      "id": "n47",
      "kind": "action",
      "type": "delay",
      "name": "Aguardar",
      "x": 1810,
      "y": 640,
      "cfg": {
       "seconds": 3
      },
      "next": {
       "out": "n36"
      }
     },
     {
      "id": "n48",
      "kind": "guide",
      "type": "ui_mark",
      "name": "Marcar elemento da interface",
      "x": 520,
      "y": 830,
      "cfg": {
       "targets": [
        {
         "id": "pal:select",
         "places": null
        }
       ],
       "wait": true,
       "timeout": null,
       "style": "pulse",
       "label": "",
       "end": "click",
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "at_pos",
          "not": false,
          "team": "player",
          "cls": "any",
          "where": "tower_enemy",
          "x": 24,
          "y": 12,
          "radius": 6,
          "count": 1
         }
        ]
       },
       "force": null
      },
      "next": {
       "out": "n41"
      }
     },
     {
      "id": "n49",
      "kind": "fail",
      "type": "watch",
      "name": "Vigia Condição",
      "x": 10,
      "y": 1230,
      "cfg": {
       "cond": {
        "combine": "all",
        "items": [
         {
          "type": "robot_died",
          "not": false,
          "team": "player",
          "cls": "any",
          "count": 3,
          "scope": "since"
         }
        ]
       },
       "message": "",
       "popup": true,
       "popupSeconds": 4,
       "repeat": false
      },
      "next": {
       "out": "n50"
      }
     },
     {
      "id": "n50",
      "kind": "action",
      "type": "message",
      "name": "Exibir mensagem",
      "x": 270,
      "y": 1210,
      "cfg": {
       "text": "Vamos fazer uma pequena melhoria na programação!\n\nAcesse o Editor de Programa e adicione o bloco Ir até o Inimigo, conectando-o antes do bloco Atacar.\n\n",
       "tone": "info",
       "seconds": 5,
       "times": 1,
       "popup": true,
       "popupSeconds": 5,
       "title": "Vamos melhorar o ataque dos seus robôs!",
       "advance": "manual",
       "advanceSeconds": 5,
       "mode": "hint",
       "minimizable": false,
       "pause": "none",
       "link": "",
       "nextBtn": false
      },
      "next": {
       "out": "n6"
      }
     }
    ],
    "towerEnds": true,
    "stars": {
     "enabled": false,
     "max": 3
    },
    "persist": {
     "death": "reset",
     "restart": "reset",
     "exit": "keep"
    },
    "messages": {
     "success": "",
     "failure": ""
    }
   },
   "rev": 222
  }
 ]
});
