# Tuinplan: voor kijken, achter plukken

**Bekijk de site: https://xaveervanderlaan.github.io/tuinplan/**

Interactief tuinontwerp met fruitbomen, bessen, kruiden, eetbare bloemen, een kas en een kleine moestuin.
De site is een gewone statische website: er is geen bouwstap. Wel hoort `python3 versie.py` bij elke wijziging, zie hieronder.

## Online

De site staat op GitHub Pages en wordt na elke push naar de standaardbranch vanzelf bijgewerkt. Dat duurt meestal een paar minuten.
De instelling staat onder **Settings > Pages** (*Deploy from a branch*, map **/ (root)**).

## Lokaal bekijken

```
python3 -m http.server
```

Open daarna http://localhost:8000.

## Iets aanpassen

| Bestand | Inhoud |
| --- | --- |
| `js/ontwerp.js` | Perceel, bedden, bouwsels, plek van elke plant, uitleg per plek |
| `js/planten.js` | Eigenschappen van elke plant: maten, bloei, oogst, verzorging |
| `js/teksten.js` | Inleidingen, taken per maand, beschutting en aanlegstappen |
| `js/plattegrond.js` | Tekent de plattegrond |
| `js/drie-d.js` | Tekent het 3D-beeld |

**Draai na elke wijziging in `css/`, `js/` of `vendor/` even `python3 versie.py`** en commit ook `index.html`.
Dat zet een nieuwe code achter de gewijzigde bestanden. Zonder die code kan een browser oude en nieuwe bestanden door elkaar gebruiken, en dan werkt de site niet.

Maten zijn in meters. `u` loopt van de straat naar achteren, `v` van zuid naar noord.

## Bronnen

- Perceelgrens en gebouwen: Kadaster en PDOK (open data, CC BY 4.0), afgerond.
- 3D: [three.js](https://threejs.org) (MIT).
- Lettertypen: Bricolage Grotesque en Shantell Sans (SIL Open Font License).
