/* Pacote de conteúdo — Batalha de Autômatos (gerado pelo Modo Desenvolvedor). Edite com cuidado: o formato é validado ao carregar. */
CONTENT_PACKS.push({
 "format": "batalha-automatos.content",
 "formatVersion": 1,
 "exportedAt": "2026-11-12T18:30:46.921Z",
 "generator": "Modo Desenvolvedor",
 "modes": [
  {
   "name": "Modo 1",
   "description": "",
   "levels": [],
   "progression": "levels",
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
   "mult": {},
   "econ": {},
   "victory": null,
   "defeat": null,
   "id": "md-1",
   "timer": {
    "limit": null,
    "onTimeout": "defeat"
   },
   "waves": {
    "enabled": false,
    "replaceAi": true,
    "victory": "clear",
    "count": 5,
    "first": 15,
    "interval": 30,
    "groups": [
     {
      "cls": "sword",
      "variant": null,
      "n": 3
     }
    ],
    "growthN": 1,
    "growthHp": 10,
    "growthDmg": 0
   },
   "rev": 1
  }
 ]
});
