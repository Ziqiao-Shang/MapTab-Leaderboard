# MapTab-C · Leaderboard and task explorer

[Code and data engine](https://github.com/Ziqiao-Shang/MapTab) · [Leaderboard](https://ziqiao-shang.github.io/MapTab-Leaderboard/) · [Website source](https://github.com/Ziqiao-Shang/MapTab-Leaderboard) · [Hugging Face](https://huggingface.co/datasets/szq-nju/MapTab-C)

[MapTab-C (v6)](https://arxiv.org/abs/2602.18600v6) · [Original MapTab (v5)](https://arxiv.org/abs/2602.18600v5) · [Task explorer](https://ziqiao-shang.github.io/MapTab-Leaderboard/#tasks) · [Mobile preview](assets/mobile-preview.png)

Watch the [3 min 06 s film](assets/film/MapTab-C.mp4), compare results on MetroMap and TravelMap, or use the globe to find tasks by country. The site supports English and Chinese, light and dark themes, and small screens.

Why does a trip that goes over budget on the last step require a detour at the very first turn? The [film](https://ziqiao-shang.github.io/MapTab-Leaderboard/#film) follows one Kunming trip through route selection, the data engine, a real model response and the experimental findings. Choose **Play with sound** for English AI narration and an original instrumental score. Switch the site language for English or Chinese captions. For devices without AAC audio support, open the [WebM video with Opus audio](assets/film/MapTab-C.webm) or [listen to the MP3 soundtrack](assets/film/MapTab-C-en.mp3). The [author list](https://ziqiao-shang.github.io/MapTab-Leaderboard/#team) follows the paper.

![MapTab-C homepage with real metro and tourist maps](assets/preview.png)

## Local preview

Run the following command in the repository root and open [the local website](http://127.0.0.1:8080/).

~~~sh
python -m http.server 8080 --bind 127.0.0.1
~~~

There is no build step. GitHub Pages can serve the root of the main branch. The Studio link opens a separate service on your own machine. Start it from the [code repository](https://github.com/Ziqiao-Shang/MapTab#quick-start) to generate new questions.

## One map, three tasks

[Try the Kunming example](https://ziqiao-shang.github.io/MapTab-Leaderboard/#examples) to see how the task changes the answer.

- **Constrained** asks for the fastest feasible route. TravelMap 0015 has a budget of 400 and requires route B. The other budgets are interactive variations. At 401, route A becomes feasible. At 317, no trip is feasible on the full map.
- **Skyline** compares the same routes using the weighted objective with 25% on each of four attributes. Route C has the lowest weighted cost. Its closed stop would disqualify it in the constrained task.
- **QA** asks how many locations connect directly to Yuantong Hill. Select a number to check it against the map.

The diagram shows selected connections. Open the full map for context. The two comparison tasks illustrate the rules on this trip. They do not add questions to the evaluation.

![Kunming route comparison](assets/examples.png)

## Reading the results

Choose MetroMap or TravelMap. Constrained and Skyline each report exact route accuracy over 1,600 questions per scene using the map and vertex table (Map + Tabular). QA reports accuracy for eight skills across 160 metro maps and 168 tourist maps. Select any score heading to sort the rows.

The second line under each model identifies direct inference or the harness and shows the reasoning setting when recorded. Skyline covers four settings. Constrained and QA cover twelve.

**Input tokens** and **Output tokens** give the mean token counts for a question, rounded to whole tokens. For agents, this includes multiple calls within a trial. Codex has usage records for 1,599 of the 1,600 TravelMap constrained questions. Its accuracy includes all 1,600 questions.

![Leaderboard with model settings and planning accuracy](assets/leaderboard.png)

## Task diversity

[Task diversity](https://ziqiao-shang.github.io/MapTab-Leaderboard/#diversity) ranks countries separately for MetroMap (160 maps) and TravelMap (168 maps). Each list shows its five largest countries by map count, with ties broken by English name. The sixth row, **Others**, groups the remaining countries in that collection. Each map counts once. Click a country to locate it on the globe or a count to explore the corresponding questions.

![Map counts for both scenes](assets/diversity.png)

## Explore the tasks

Search all 24,448 questions by map, place or ID. Select a question to inspect its inputs. Tables load on demand for the selected map. The preview command works in a [MapTab-C workspace](https://github.com/Ziqiao-Shang/MapTab) with the corresponding data splits.

| Split | Contents | Questions |
| --- | --- | ---: |
| planning | Constrained planning | 3,200 |
| qa | Diagnostic QA across eight skills | 5,248 |
| weighted | Weighted routes and shortest paths on the same endpoint pairs | 6,400 |
| paired | Shortest paths with and without a vertex table, plus fastest routes without constraints | 9,600 |

The first two splits form the 8,448 benchmark questions. The other splits provide 16,000 comparison questions. Download the controls as well to preview these locally.

## Rebuild the website data

Run the following commands from the website checkout with PyArrow and the [engine dependencies](https://github.com/Ziqiao-Shang/MapTab) installed. The task exporter uses the existing map index to keep the preview filenames stable. The leaderboard exporter requires the manuscript CSVs T1, T2 and A3 and verified per-trial scores. It only publishes aggregate statistics.

~~~sh
python tools/export_tasks.py --data ../Maptab-C-hug/data --code ../Maptab-C-git
python tools/export_results.py --inputs /path/to/csv_directory --scores /path/to/verified/scores
~~~

## Authors

[Authors and affiliations](https://ziqiao-shang.github.io/MapTab-Leaderboard/#team)

![MapTab-C authors from Nanjing University and AMAP](assets/authors.png)

## Files and credits

- `index.html`, `assets/site.css` and `assets/site.js` control layout, language and task browsing. The page loads the map previews and scripts locally.
- `assets/examples.js` runs the Kunming example and video chapters. The narrated MapTab-C film and bilingual WebVTT captions are in `assets/film/`. The synthetic English narration uses the [Piper Lessac voice](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium).
- `assets/leaderboard.js` reads `assets/board.js`. The task explorer reads `assets/tasks.js` and the per-map tables in `assets/samples/`.
- `assets/globe.js` computes map counts from `assets/tasks.js`. The land mask in `assets/land.js` uses [Natural Earth land at 1:110m](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/).
- `assets/maps/` contains display previews. Use the original PNGs from the dataset for evaluation. Map rights remain with their owners.
- The layout draws inspiration from [Embodied First Exam](https://www.embodied-first-exam.ai/). The Hugging Face logo comes from [Hugging Face brand assets](https://huggingface.co/brand). Model icons and the GitHub icon come from [Lobe Icons](https://github.com/lobehub/lobe-icons) under the [MIT license](assets/icons/LICENSE). Fonts are distributed with the Inter and Noto license files in the assets directory.
