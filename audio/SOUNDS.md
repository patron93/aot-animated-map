# Откуда звуки

Все звуки здесь обрезаны, выровнены по громкости, местами отфильтрованы и пересохранены в MP3. Из аниме и игр по «Атаке титанов» ничего не взято.
Две записи требуют указывать автора (CC BY): их имена есть и на самой странице, в разделе «Насколько это точно». Если убираешь оттуда строку, убери и запись. Остальные под CC0: можно использовать без условий, авторы названы из благодарности.

## Фоновые петли

| Файл | Запись | Автор | Лицензия | Правка |
|---|---|---|---|---|
| `wind.mp3` | [245286 dbspin grunewald](https://commons.wikimedia.org/wiki/File:245286_dbspin_grunewald.wav), ветер в деревьях | dbspin | CC0 | 32 с, концы сведены |
| `sea.mp3` | [Crashing Waves - Pacific Ocean](https://freesound.org/s/817075/) | SecureSubset | CC0 | 38 с, концы сведены |
| `birds.mp3` | [Forest quiet atmosphere with some birds](https://freesound.org/s/414098/) | felix.blume | CC0 | 32 с, срез низов |
| `crickets.mp3` | [Crickets (close recording)](https://freesound.org/s/476672/) | felix.blume | CC0 | 24 с, срез низов |
| `town.mp3` | [Café Atmo_loop](https://freesound.org/s/394702/), гул голосов в кафе | hannagreen | **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** | 36 с, срез верхов и низов, концы сведены |
| `cave.mp3` | eerie_wind из [A few ambient sounds under CC0](https://github.com/orgs/redeclipse/discussions/1347) | garsipal | CC0 | 24 с, срез верхов |
| `drips.mp3` | water_drops, там же | garsipal | CC0 | 8,5 с |
| `rumble.mp3` | war_distant, там же: вместо далёкого шага титанов стен | garsipal | CC0 | 28 с, срез верхов |

## Короткие звуки, `effects.mp3`

| Что в `index.js` | Источник | Автор | Лицензия |
|---|---|---|---|
| hoof | [Freesound 403026](https://freesound.org/s/403026/), [403025](https://freesound.org/s/403025/), нарезано по одному такту галопа | Alan McKinney (alanmcki) | **[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)** |
| horse | [475480](https://freesound.org/s/475480/), [149024](https://freesound.org/s/149024/) | 0_ciz, foxen10 | CC0 |
| gull, gulls | [353416](https://freesound.org/s/353416/), [462462](https://freesound.org/s/462462/) | squashy555, Soojay | CC0 |
| bell | [Bienenkorbglocke](https://commons.wikimedia.org/wiki/File:Bienenkorbglocke.1133.Hz.ogg) | Membeth | CC0 |
| punch, часть clash, grass, stone | [Impact Sounds](https://kenney.nl/assets/impact-sounds) | Kenney | CC0 |
| часть cut | [RPG Audio](https://kenney.nl/assets/rpg-audio) | Kenney | CC0 |
| swish, wire | Micro Pack - Organic Wooshes | Ben Burnes | CC0 |
| thump, debris, shot, hammer, rail, gong, часть clash и cut | наборы 100-CC0-SFX, 100-CC0-wood-metal-SFX, 80-CC0-RPG-SFX, 75-cc0-breaking-falling-hit-sfx, 25-CC0-bang-sfx из [CC0-Public-Domain-Sounds](https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds) | авторы наборов, собрал lavender.pet | CC0 |

Файлы взяты из открытых копий на GitHub: [omarchy-ambient](https://github.com/funcoder/omarchy-ambient), [rediom-ambient](https://github.com/72F-Studio/rediom-ambient), [brown-noise-library](https://github.com/RinvalAi/brown-noise-library), [mod-sounds](https://github.com/antummt/mod-sounds), [free-sfx-library](https://github.com/Robj1925/free-sfx-library). Лицензии записаны там же.

## Музыка

`music-calm.mp3` и `music-battle.mp3` написаны для этой карты (ноты в `tools/music.py`), мелодии ни откуда не взяты. Звучат записи инструментов [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), автор Sam Gossner, **CC0**; взяты из npm-пакетов `@minicut/music-samples-1` и `-2`. Пересобрать: `python3 tools/music.py <распакованные пакеты>/package`.

## Что искусственное

Отзвук пространства считает браузер. Шаги, падения и удары титанов сделаны из обычных ударов и осыпающихся камней, замедленных под рост фигуры: настоящих записей таких шагов не бывает. Свист троса УПМ собран из взмахов.

`silence.mp3`: восемь секунд тишины, сделаны ffmpeg. Нужны, чтобы на iPhone звук был слышен и в беззвучном режиме.
