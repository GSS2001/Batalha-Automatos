/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-25T16:27:29.416Z",
 "generator": "Modo Desenvolvedor",
 "globals": {
  "classes": {
   "sword": {
    "name": "Gladiador",
    "short": "Gladiador",
    "baseCost": 3,
    "buildTime": 1,
    "attackedMs": 2000,
    "hp": 45,
    "shield": 0,
    "dmg": 10,
    "range": 1.3,
    "speed": 3.4,
    "cd": 0.9,
    "proj": 0,
    "dmgType": "melee",
    "color": "#ffd166",
    "resist": {
     "melee": 1,
     "ranged": 1,
     "blast": 1
    },
    "vision": 5,
    "perception": 8
   },
   "shield": {
    "name": "Espartano",
    "short": "Espartano",
    "baseCost": 4,
    "buildTime": 1.5,
    "attackedMs": 2000,
    "hp": 70,
    "shield": 50,
    "dmg": 8,
    "range": 0.9,
    "speed": 2.4,
    "cd": 0.7,
    "proj": 0,
    "dmgType": "melee",
    "color": "#06d6a0",
    "resist": {
     "melee": 0.85,
     "ranged": 0.9,
     "blast": 1
    },
    "vision": 5,
    "perception": 8
   },
   "shotgun": {
    "name": "Centurião",
    "short": "Centurião",
    "baseCost": 4,
    "buildTime": 2,
    "attackedMs": 2000,
    "hp": 45,
    "shield": 0,
    "dmg": 6,
    "pellets": 7,
    "spread": 0.5,
    "falloff": 0.7,
    "range": 4.5,
    "speed": 2.8,
    "cd": 1.6,
    "proj": 16,
    "dmgType": "ranged",
    "color": "#ff9f1c",
    "resist": {
     "melee": 1,
     "ranged": 1,
     "blast": 1
    },
    "vision": 6,
    "perception": 9
   },
   "gun": {
    "name": "Mosqueteiro",
    "short": "Mosqueteiro",
    "baseCost": 5,
    "buildTime": 2.5,
    "attackedMs": 2000,
    "hp": 50,
    "shield": 0,
    "speed": 2.6,
    "dmgType": "ranged",
    "color": "#9ad1ff",
    "resist": {
     "melee": 1,
     "ranged": 1,
     "blast": 1
    },
    "vision": 7,
    "perception": 12,
    "variants": {
     "pistol": {
      "vname": "Pistola",
      "dmg": 10,
      "range": 8,
      "cd": 0.7,
      "proj": 20,
      "jitter": 0.04
     },
     "mg": {
      "vname": "Metralhadora",
      "dmg": 3.2,
      "range": 7,
      "cd": 0.14,
      "proj": 24,
      "jitter": 0.1
     }
    }
   },
   "devastator": {
    "name": "Devastador",
    "short": "Devastador",
    "baseCost": 7,
    "buildTime": 3,
    "attackedMs": 2000,
    "hp": 60,
    "shield": 0,
    "dmg": 20,
    "blast": 2.2,
    "edge": 0.4,
    "range": 10,
    "speed": 2.2,
    "cd": 3.5,
    "proj": 9,
    "dmgType": "ranged",
    "color": "#ff6b35",
    "resist": {
     "melee": 1,
     "ranged": 1,
     "blast": 1
    },
    "vision": 7,
    "perception": 9
   },
   "sniper": {
    "name": "Apolo",
    "short": "Apolo",
    "baseCost": 6,
    "buildTime": 3,
    "attackedMs": 2000,
    "hp": 60,
    "shield": 0,
    "dmg": 16,
    "range": 18,
    "speed": 2.6,
    "cd": 3.2,
    "proj": 50,
    "dmgType": "ranged",
    "color": "#c77dff",
    "resist": {
     "melee": 1,
     "ranged": 1,
     "blast": 1
    },
    "vision": 10,
    "perception": 12
   }
  },
  "towers": {
   "tower": {
    "hp": 600,
    "radius": 1.6,
    "repairRadius": 3.8,
    "repairHp": 7,
    "repairShield": 9,
    "repairBlockMs": 1000,
    "vision": 9,
    "perception": 12
   },
   "towerGun": {
    "dmg": 15,
    "cd": 1.2,
    "range": 9,
    "proj": 30
   }
  },
  "equip": {
   "sword": {
    "name": "Espada",
    "desc": "Arma branca para combate corpo a corpo. Dano moderado, ataque rápido e alcance curto.",
    "cost": 1,
    "hands": 1,
    "category": "melee",
    "type": "blade"
   },
   "shield": {
    "name": "Escudo",
    "desc": "Equipamento defensivo: não ataca e exige uma arma. Permite a postura defensiva; no Espartano, soma a camada extra que se regenera fora de combate.",
    "cost": 2,
    "hands": 1,
    "category": "defense",
    "type": "shield"
   },
   "pistol": {
    "name": "Pistola",
    "desc": "Arma de fogo precisa, de cadência moderada e alcance médio.",
    "cost": 3,
    "hands": 1,
    "category": "ranged",
    "type": "firearm"
   },
   "mg": {
    "name": "Metralhadora",
    "desc": "Arma de fogo de cadência muito alta e dano baixo por disparo. Menos precisa.",
    "cost": 5,
    "hands": 2,
    "category": "ranged",
    "type": "automatic"
   },
   "shotgun": {
    "name": "Escopeta",
    "desc": "Dispara vários projéteis em leque. Dano alto de perto, perde força com a distância.",
    "cost": 3,
    "hands": 2,
    "category": "ranged",
    "type": "scatter"
   },
   "cannon": {
    "name": "Canhão",
    "desc": "Arma pesada que lança projéteis explosivos com dano em área. Recarga longa.",
    "cost": 6,
    "hands": 2,
    "category": "ranged",
    "type": "explosive"
   },
   "sniper": {
    "name": "Sniper",
    "desc": "Rifle de precisão. Alcance enorme e dano alto por disparo, com recarga lenta.",
    "cost": 7,
    "hands": 2,
    "category": "ranged",
    "type": "precision"
   }
  },
  "loadout": {
   "compat": {
    "sword": [
     "sword"
    ],
    "shield": [
     "sword",
     "shield"
    ],
    "shotgun": [
     "shotgun"
    ],
    "gun": [
     "pistol",
     "mg",
     "shield"
    ],
    "devastator": [
     "cannon"
    ],
    "sniper": [
     "sniper"
    ]
   },
   "loadouts": {
    "sword": [
     "sword"
    ],
    "shield": [
     "sword",
     "shield"
    ],
    "shotgun": [
     "shotgun"
    ],
    "gun.pistol": [
     "pistol"
    ],
    "gun.mg": [
     "mg"
    ],
    "devastator": [
     "cannon"
    ],
    "sniper": [
     "sniper"
    ]
   }
  },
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
     "x": 3.5,
     "y": 12
    },
    "enemy": {
     "x": 44.5,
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
   "spawns": [
    {
     "id": "sp1",
     "x": 9,
     "y": 9,
     "link": "player",
     "name": ""
    },
    {
     "id": "sp2",
     "x": 39,
     "y": 15,
     "link": "enemy",
     "name": ""
    }
   ],
   "props": [
    {
     "id": "p1",
     "type": "robot-scrap",
     "x": 33.1,
     "y": 17.9,
     "name": "",
     "rot": 283,
     "scale": 0.84,
     "variant": "intact"
    },
    {
     "id": "p2",
     "type": "robot-scrap",
     "x": 18.9,
     "y": 17.1,
     "name": "",
     "rot": 294,
     "scale": 1.18,
     "variant": "intact"
    },
    {
     "id": "p3",
     "type": "robot-scrap",
     "x": 12.8,
     "y": 2.6,
     "name": "",
     "rot": 183,
     "scale": 1.14,
     "variant": "intact"
    },
    {
     "id": "p4",
     "type": "robot-scrap",
     "x": 28.1,
     "y": 12.5,
     "name": "",
     "rot": 60,
     "scale": 0.82,
     "variant": "intact"
    },
    {
     "id": "p5",
     "type": "robot-scrap",
     "x": 28.5,
     "y": 21.8,
     "name": "",
     "rot": 71,
     "scale": 0.86,
     "variant": "intact"
    },
    {
     "id": "p6",
     "type": "robot-scrap",
     "x": 23,
     "y": 15.4,
     "name": "",
     "rot": 120,
     "scale": 0.88,
     "variant": "intact"
    },
    {
     "id": "p7",
     "type": "robot-scrap",
     "x": 29.6,
     "y": 5.5,
     "name": "",
     "rot": 349,
     "scale": 0.92,
     "variant": "intact"
    },
    {
     "id": "p8",
     "type": "robot-scrap",
     "x": 3.7,
     "y": 14.3,
     "name": "",
     "rot": 356,
     "scale": 0.82,
     "variant": "intact"
    },
    {
     "id": "p9",
     "type": "robot-scrap",
     "x": 5.8,
     "y": 18,
     "name": "",
     "rot": 103,
     "scale": 1.16,
     "variant": "intact"
    },
    {
     "id": "p10",
     "type": "scrap-pile",
     "x": 15.1,
     "y": 3.4,
     "name": "",
     "rot": 277,
     "scale": 0.95,
     "variant": "light"
    },
    {
     "id": "p11",
     "type": "scrap-pile",
     "x": 15.8,
     "y": 18.1,
     "name": "",
     "rot": 176,
     "scale": 0.98,
     "variant": "heavy"
    },
    {
     "id": "p12",
     "type": "scrap-pile",
     "x": 27.4,
     "y": 16.7,
     "name": "",
     "rot": 354,
     "scale": 0.9,
     "variant": "intact"
    },
    {
     "id": "p13",
     "type": "scrap-pile",
     "x": 38.3,
     "y": 5.4,
     "name": "",
     "rot": 111,
     "scale": 1.17,
     "variant": "light"
    },
    {
     "id": "p14",
     "type": "scrap-pile",
     "x": 20,
     "y": 12.1,
     "name": "",
     "rot": 344,
     "scale": 0.81,
     "variant": "heavy"
    },
    {
     "id": "p15",
     "type": "scrap-pile",
     "x": 10.9,
     "y": 14.8,
     "name": "",
     "rot": 135,
     "scale": 0.81,
     "variant": "intact"
    },
    {
     "id": "p16",
     "type": "carcass",
     "x": 34.5,
     "y": 4.5,
     "name": "",
     "rot": 185,
     "scale": 1.13,
     "variant": "light",
     "collide": false,
     "blockLos": false
    },
    {
     "id": "p17",
     "type": "carcass",
     "x": 17.5,
     "y": 19.4,
     "name": "",
     "rot": 146,
     "scale": 0.84,
     "variant": "heavy",
     "collide": false,
     "blockLos": false
    },
    {
     "id": "p18",
     "type": "barricade",
     "x": 17.5,
     "y": 15.5,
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
     "id": "p19",
     "type": "barricade",
     "x": 17.5,
     "y": 8.5,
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
     "id": "p20",
     "type": "barricade",
     "x": 30.5,
     "y": 8,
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
     "id": "p21",
     "type": "barricade",
     "x": 30.5,
     "y": 15.5,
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
  "rules": {
   "player": {
    "block": {},
    "max": {}
   },
   "enemy": {
    "block": {},
    "max": {}
   }
  },
  "manualProd": true,
  "econ": {
   "interval": 3,
   "amount": 1,
   "start": 0,
   "max": 50,
   "spawnInterval": 0.6,
   "queueMax": 4,
   "maxUnits": 30
  },
  "programs": {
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
       },
       {
        "id": "n1",
        "type": "spawn",
        "x": 2,
        "y": 194,
        "p": {
         "cls": "sword",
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
        "to": "n1"
       }
      ]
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
       }
      ],
      "edges": []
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
        "x": -98,
        "y": 0,
        "p": {}
       },
       {
        "id": "n1",
        "type": "advance",
        "x": -98,
        "y": 118,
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
        "id": "n2",
        "type": "select",
        "x": -220,
        "y": 280,
        "p": {
         "crit": "nearest",
         "kind": "all",
         "r": 0
        }
       },
       {
        "id": "n3",
        "type": "attack",
        "x": 24,
        "y": 500,
        "p": {
         "hits": 1,
         "stops": []
        }
       },
       {
        "id": "n4",
        "type": "moveEnemy",
        "x": 24,
        "y": 280,
        "p": {
         "pref": "nearest",
         "det": 0,
         "dmin": 0,
         "stops": []
        }
       }
      ],
      "edges": [
       {
        "id": "e1",
        "from": "s",
        "port": "out",
        "to": "n1"
       },
       {
        "id": "e2",
        "from": "n1",
        "port": "out",
        "to": "n2"
       },
       {
        "id": "e3",
        "from": "n2",
        "port": "true",
        "to": "n4"
       },
       {
        "id": "e4",
        "from": "n4",
        "port": "out",
        "to": "n3"
       },
       {
        "id": "e5",
        "from": "n1",
        "port": "stop",
        "to": "n4"
       }
      ],
      "nextE": 6
     },
     "shield": {
      "id": "player.shield",
      "ctx": "robot",
      "cls": "shield",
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
     "shotgun": {
      "id": "player.shotgun",
      "ctx": "robot",
      "cls": "shotgun",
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
     "gun": {
      "id": "player.gun",
      "ctx": "robot",
      "cls": "gun",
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
     "sniper": {
      "id": "player.sniper",
      "ctx": "robot",
      "cls": "sniper",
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
     "devastator": {
      "id": "player.devastator",
      "ctx": "robot",
      "cls": "devastator",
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
     }
    },
    "enemy": {
     "tower": {
      "id": "enemy.tower",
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
        "id": "a1",
        "type": "spawn",
        "x": -121,
        "y": 251,
        "p": {
         "cls": "sword",
         "variant": "pistol",
         "mode": "wait",
         "pos": "tower",
         "spot": "any"
        }
       },
       {
        "id": "a2",
        "type": "spawn",
        "x": -118,
        "y": 452,
        "p": {
         "cls": "shield",
         "variant": "pistol",
         "mode": "wait",
         "pos": "tower",
         "spot": "any"
        }
       },
       {
        "id": "b1",
        "type": "spawn",
        "x": 173,
        "y": 236,
        "p": {
         "cls": "gun",
         "variant": "pistol",
         "mode": "wait",
         "pos": "spawn",
         "spot": "any"
        }
       },
       {
        "id": "b2",
        "type": "spawn",
        "x": 192,
        "y": 466,
        "p": {
         "cls": "gun",
         "variant": "pistol",
         "mode": "wait",
         "pos": "spawn",
         "spot": "any"
        }
       },
       {
        "id": "b3",
        "type": "spawn",
        "x": 15,
        "y": 710,
        "p": {
         "cls": "shotgun",
         "variant": "pistol",
         "mode": "wait",
         "pos": "tower",
         "spot": "any"
        }
       },
       {
        "id": "b4",
        "type": "spawn",
        "x": 263,
        "y": 744,
        "p": {
         "cls": "gun",
         "variant": "mg",
         "mode": "wait",
         "pos": "tower",
         "spot": "any"
        }
       },
       {
        "id": "b5",
        "type": "spawn",
        "x": -124,
        "y": 919,
        "p": {
         "cls": "shotgun",
         "variant": "pistol",
         "mode": "wait",
         "pos": "tower",
         "spot": "any"
        }
       },
       {
        "id": "b6",
        "type": "spawn",
        "x": 227,
        "y": 1063,
        "p": {
         "cls": "sniper",
         "variant": "pistol",
         "mode": "wait",
         "pos": "tower",
         "spot": "any"
        }
       },
       {
        "id": "b7",
        "type": "spawn",
        "x": -109,
        "y": 1217,
        "p": {
         "cls": "devastator",
         "variant": "pistol",
         "mode": "wait",
         "pos": "tower",
         "spot": "any"
        }
       },
       {
        "id": "n1",
        "type": "enemiesCnt",
        "x": 0,
        "y": 68,
        "p": {
         "region": "unit",
         "r": 5,
         "op": ">=",
         "v": 2
        }
       }
      ],
      "edges": [
       {
        "id": "e1",
        "from": "a1",
        "port": "out",
        "to": "a2"
       },
       {
        "id": "e2",
        "from": "b1",
        "port": "out",
        "to": "b2"
       },
       {
        "id": "e3",
        "from": "b2",
        "port": "out",
        "to": "b3"
       },
       {
        "id": "e4",
        "from": "b3",
        "port": "out",
        "to": "b4"
       },
       {
        "id": "e5",
        "from": "b4",
        "port": "out",
        "to": "b5"
       },
       {
        "id": "e6",
        "from": "b5",
        "port": "out",
        "to": "b6"
       },
       {
        "id": "e7",
        "from": "b6",
        "port": "out",
        "to": "b7"
       },
       {
        "id": "e8",
        "from": "a2",
        "port": "out",
        "to": "b3"
       },
       {
        "id": "e9",
        "from": "s",
        "port": "out",
        "to": "n1"
       },
       {
        "id": "e10",
        "from": "n1",
        "port": "true",
        "to": "a1"
       },
       {
        "id": "e11",
        "from": "n1",
        "port": "false",
        "to": "b1"
       }
      ]
     },
     "towerGun": {
      "id": "enemy.towerGun",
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
        "y": 111,
        "p": {
         "vis": 0
        }
       },
       {
        "id": "l",
        "type": "tLos",
        "x": -8,
        "y": 252,
        "p": {}
       },
       {
        "id": "f",
        "type": "tFire",
        "x": 13,
        "y": 365,
        "p": {}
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
        "from": "l",
        "port": "true",
        "to": "f"
       }
      ]
     },
     "sword": {
      "id": "enemy.sword",
      "ctx": "robot",
      "cls": "sword",
      "version": 2,
      "nodes": [
       {
        "id": "s",
        "type": "start",
        "x": -98,
        "y": 0,
        "p": {}
       },
       {
        "id": "sel",
        "type": "select",
        "x": -98,
        "y": 118,
        "p": {
         "crit": "nearest",
         "kind": "all",
         "r": 0
        }
       },
       {
        "id": "rg",
        "type": "inRange",
        "x": -220,
        "y": 314,
        "p": {}
       },
       {
        "id": "at",
        "type": "attack",
        "x": -281,
        "y": 496,
        "p": {
         "hits": 1
        }
       },
       {
        "id": "me",
        "type": "moveEnemy",
        "x": -37,
        "y": 496,
        "p": {
         "pref": "cur",
         "det": 8,
         "dmin": 0,
         "stops": []
        }
       },
       {
        "id": "ad",
        "type": "advance",
        "x": 24,
        "y": 314,
        "p": {
         "bdet": 0,
         "dmin": 0,
         "stops": [
          {
           "c": "allyUnderAttack",
           "p": {
            "who": "any",
            "r": 0
           },
           "neg": false,
           "g": "and"
          },
          {
           "c": "seen",
           "p": {},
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
        "from": "sel",
        "port": "true",
        "to": "rg"
       },
       {
        "id": "e2",
        "from": "sel",
        "port": "false",
        "to": "ad"
       },
       {
        "id": "e3",
        "from": "rg",
        "port": "true",
        "to": "at"
       },
       {
        "id": "e4",
        "from": "rg",
        "port": "false",
        "to": "me"
       },
       {
        "id": "e5",
        "from": "s",
        "port": "out",
        "to": "sel"
       },
       {
        "id": "e6",
        "from": "me",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e7",
        "from": "ad",
        "port": "out",
        "to": "me"
       },
       {
        "id": "e8",
        "from": "ad",
        "port": "stop",
        "to": "sel"
       }
      ],
      "nextE": 9
     },
     "shield": {
      "id": "enemy.shield",
      "ctx": "robot",
      "cls": "shield",
      "version": 2,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "wr",
        "type": "waitRecover",
        "x": -342,
        "y": 672,
        "p": {
         "v": 100
        }
       },
       {
        "id": "sel",
        "type": "select",
        "x": 24,
        "y": 314,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "at",
        "type": "attack",
        "x": 85,
        "y": 868,
        "p": {
         "hits": 1
        }
       },
       {
        "id": "me",
        "type": "moveEnemy",
        "x": 146,
        "y": 672,
        "p": {
         "pref": "cur",
         "det": 8,
         "dmin": 0
        }
       },
       {
        "id": "ad",
        "type": "advance",
        "x": 187,
        "y": 510,
        "p": {
         "bdet": 0,
         "dmin": 0,
         "stops": [
          {
           "c": "seen",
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
        "x": -98,
        "y": 672,
        "p": {
         "who": "self",
         "op": "<",
         "v": 50
        }
       },
       {
        "id": "df",
        "type": "defend",
        "x": -159,
        "y": 868,
        "p": {
         "s": 2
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
        "from": "lo",
        "port": "false",
        "to": "sel"
       },
       {
        "id": "e6",
        "from": "sel",
        "port": "true",
        "to": "rg"
       },
       {
        "id": "e7",
        "from": "sel",
        "port": "false",
        "to": "ad"
       },
       {
        "id": "e8",
        "from": "rg",
        "port": "false",
        "to": "me"
       },
       {
        "id": "e9",
        "from": "rg",
        "port": "true",
        "to": "sh"
       },
       {
        "id": "e10",
        "from": "sh",
        "port": "true",
        "to": "df"
       },
       {
        "id": "e11",
        "from": "sh",
        "port": "false",
        "to": "at"
       },
       {
        "id": "e13",
        "from": "me",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e13",
        "from": "ad",
        "port": "out",
        "to": "me"
       },
       {
        "id": "e14",
        "from": "ad",
        "port": "stop",
        "to": "rg"
       }
      ],
      "nextE": 15
     },
     "shotgun": {
      "id": "enemy.shotgun",
      "ctx": "robot",
      "cls": "shotgun",
      "version": 2,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "wr",
        "type": "waitRecover",
        "x": -342,
        "y": 672,
        "p": {
         "v": 100
        }
       },
       {
        "id": "sel",
        "type": "select",
        "x": 24,
        "y": 314,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "at",
        "type": "attack",
        "x": -98,
        "y": 672,
        "p": {
         "hits": 1
        }
       },
       {
        "id": "me",
        "type": "moveEnemy",
        "x": 146,
        "y": 672,
        "p": {
         "pref": "cur",
         "det": 9,
         "dmin": 0
        }
       },
       {
        "id": "ad",
        "type": "advance",
        "x": 187,
        "y": 510,
        "p": {
         "bdet": 0,
         "dmin": 0,
         "stops": [
          {
           "c": "seen",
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
        "from": "lo",
        "port": "false",
        "to": "sel"
       },
       {
        "id": "e6",
        "from": "sel",
        "port": "true",
        "to": "rg"
       },
       {
        "id": "e7",
        "from": "sel",
        "port": "false",
        "to": "ad"
       },
       {
        "id": "e8",
        "from": "rg",
        "port": "true",
        "to": "at"
       },
       {
        "id": "e9",
        "from": "rg",
        "port": "false",
        "to": "me"
       },
       {
        "id": "e10",
        "from": "ad",
        "port": "out",
        "to": "me"
       },
       {
        "id": "e11",
        "from": "me",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e12",
        "from": "ad",
        "port": "stop",
        "to": "rg"
       }
      ],
      "nextE": 13
     },
     "gun": {
      "id": "enemy.gun",
      "ctx": "robot",
      "cls": "gun",
      "version": 2,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "wr",
        "type": "waitRecover",
        "x": -342,
        "y": 672,
        "p": {
         "v": 100
        }
       },
       {
        "id": "sel",
        "type": "select",
        "x": 24,
        "y": 314,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "at",
        "type": "attack",
        "x": 146,
        "y": 672,
        "p": {
         "hits": 1
        }
       },
       {
        "id": "me",
        "type": "moveEnemy",
        "x": -98,
        "y": 672,
        "p": {
         "pref": "cur",
         "det": 10,
         "dmin": 0
        }
       },
       {
        "id": "ad",
        "type": "advance",
        "x": 187,
        "y": 510,
        "p": {
         "bdet": 0,
         "dmin": 0,
         "stops": [
          {
           "c": "seen",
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
        "from": "lo",
        "port": "false",
        "to": "sel"
       },
       {
        "id": "e6",
        "from": "sel",
        "port": "true",
        "to": "rg"
       },
       {
        "id": "e7",
        "from": "sel",
        "port": "false",
        "to": "ad"
       },
       {
        "id": "e8",
        "from": "rg",
        "port": "true",
        "to": "at"
       },
       {
        "id": "e9",
        "from": "rg",
        "port": "false",
        "to": "me"
       },
       {
        "id": "e10",
        "from": "ad",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e11",
        "from": "me",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e12",
        "from": "ad",
        "port": "stop",
        "to": "rg"
       }
      ],
      "nextE": 13
     },
     "sniper": {
      "id": "enemy.sniper",
      "ctx": "robot",
      "cls": "sniper",
      "version": 2,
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
         "d": 9
        }
       },
       {
        "id": "gb",
        "type": "goBase",
        "x": -301,
        "y": 510,
        "p": {}
       },
       {
        "id": "wr",
        "type": "waitRecover",
        "x": -423,
        "y": 724,
        "p": {
         "v": 100
        }
       },
       {
        "id": "sel",
        "type": "select",
        "x": 24,
        "y": 314,
        "p": {
         "crit": "bestRange",
         "kind": "all",
         "r": 0
        }
       },
       {
        "id": "rg",
        "type": "inRange",
        "x": 65,
        "y": 724,
        "p": {}
       },
       {
        "id": "at",
        "type": "attack",
        "x": 309,
        "y": 724,
        "p": {
         "hits": 1
        }
       },
       {
        "id": "me",
        "type": "moveEnemy",
        "x": 65,
        "y": 894,
        "p": {
         "pref": "cur",
         "det": 10,
         "dmin": 0
        }
       },
       {
        "id": "ad",
        "type": "advance",
        "x": 187,
        "y": 510,
        "p": {
         "bdet": 0,
         "dmin": 0,
         "stops": [
          {
           "c": "reach",
           "p": {},
           "neg": false,
           "g": "and"
          }
         ]
        }
       },
       {
        "id": "nr",
        "type": "dist",
        "x": -57,
        "y": 510,
        "p": {
         "bands": 3,
         "op": "<",
         "v": 8
        }
       },
       {
        "id": "kd",
        "type": "keepDist",
        "x": -179,
        "y": 724,
        "p": {
         "d": 7,
         "s": 1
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
        "from": "lo",
        "port": "false",
        "to": "sel"
       },
       {
        "id": "e6",
        "from": "sel",
        "port": "false",
        "to": "ad"
       },
       {
        "id": "e7",
        "from": "rg",
        "port": "true",
        "to": "at"
       },
       {
        "id": "e8",
        "from": "rg",
        "port": "false",
        "to": "me"
       },
       {
        "id": "e9",
        "from": "sel",
        "port": "true",
        "to": "nr"
       },
       {
        "id": "e10",
        "from": "nr",
        "port": "true",
        "to": "kd"
       },
       {
        "id": "e11",
        "from": "nr",
        "port": "false",
        "to": "rg"
       },
       {
        "id": "e12",
        "from": "me",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e13",
        "from": "ad",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e14",
        "from": "ad",
        "port": "stop",
        "to": "nr"
       }
      ],
      "nextE": 15
     },
     "devastator": {
      "id": "enemy.devastator",
      "ctx": "robot",
      "cls": "devastator",
      "version": 2,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "wr",
        "type": "waitRecover",
        "x": -342,
        "y": 672,
        "p": {
         "v": 100
        }
       },
       {
        "id": "sel",
        "type": "select",
        "x": 24,
        "y": 314,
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
        "y": 510,
        "p": {}
       },
       {
        "id": "at",
        "type": "attack",
        "x": -98,
        "y": 672,
        "p": {
         "hits": 1
        }
       },
       {
        "id": "me",
        "type": "moveEnemy",
        "x": 146,
        "y": 672,
        "p": {
         "pref": "cur",
         "det": 9,
         "dmin": 0
        }
       },
       {
        "id": "ad",
        "type": "advance",
        "x": 187,
        "y": 510,
        "p": {
         "bdet": 7,
         "dmin": 1,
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
        "from": "lo",
        "port": "false",
        "to": "sel"
       },
       {
        "id": "e6",
        "from": "sel",
        "port": "true",
        "to": "rg"
       },
       {
        "id": "e7",
        "from": "sel",
        "port": "false",
        "to": "ad"
       },
       {
        "id": "e8",
        "from": "rg",
        "port": "true",
        "to": "at"
       },
       {
        "id": "e9",
        "from": "rg",
        "port": "false",
        "to": "me"
       },
       {
        "id": "e10",
        "from": "ad",
        "port": "out",
        "to": "me"
       },
       {
        "id": "e11",
        "from": "me",
        "port": "out",
        "to": "at"
       },
       {
        "id": "e12",
        "from": "ad",
        "port": "stop",
        "to": "rg"
       }
      ],
      "nextE": 13
     }
    }
   }
  },
  "freeAi": false
 }
});
