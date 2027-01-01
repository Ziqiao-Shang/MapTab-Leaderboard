# MapTab-C · Leaderboard and task explorer

[Code and data engine](https://github.com/Ziqiao-Shang/MapTab) · [Leaderboard](https://ziqiao-shang.github.io/MapTab-Leaderboard/) · [Website source](https://github.com/Ziqiao-Shang/MapTab-Leaderboard) · [Hugging Face](https://huggingface.co/datasets/szq-nju/MapTab-C)

[MapTab-C (v6)](https://arxiv.org/abs/2602.18600v6) · [Original MapTab (v5)](https://arxiv.org/abs/2602.18600v5) · [Task explorer](https://ziqiao-shang.github.io/MapTab-Leaderboard/#tasks) · [Mobile preview](assets/mobile-preview.png)

Watch the [72-second demo](assets/film/MapTab.mp4), compare results on MetroMap and TravelMap, or use the globe to find tasks by country. The site supports English and Chinese, light and dark themes, and small screens.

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

The second line under each model identifies direct inference or the harness and shows the reasoning setting when recorded. The constrained breakdown uses 720 unchanged routes, 720 detours and 160 infeasible trips per scene. Skyline has results for four settings. The QA ranking covers all eight skills.

![Leaderboard with model settings and planning accuracy](assets/leaderboard.png)

## Task diversity

The globe counts each map once and groups the 328 maps by country. The five largest groups appear individually. Others combines the remaining 51 countries. Click a name to rotate the globe or a count to filter the question list. Dots indicate representative country locations.

![Map counts for both scenes](assets/diversity.png)

The task explorer includes the 3,200 constrained trips and 5,248 diagnostic questions, plus 3,200 weighted queries for comparison. Each question links back to its local preview command. Run that command from a prepared MapTab-C workspace. Weighted queries require the controls download.

## Files and credits

- `index.html`, `assets/site.css` and `assets/site.js` control layout, language and task browsing. The page loads the map previews and scripts locally.
- `assets/examples.js` runs the Kunming example and video chapters. The original MapTab film and bilingual WebVTT captions are in `assets/film/`.
- `assets/leaderboard.js` reads `assets/board.js`. To rebuild the snapshot from the manuscript results, run `python tools/export_results.py --inputs /path/to/csv_directory` with T1, T2, T3 and A3 in CSV format.
- `assets/globe.js` computes map counts from `assets/tasks.js`. The land mask in `assets/land.js` uses [Natural Earth land at 1:110m](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/).
- `assets/maps/` contains display previews. Use the original PNGs from the dataset for evaluation. Map rights remain with their owners.
- The layout draws inspiration from [Embodied First Exam](https://www.embodied-first-exam.ai/). Model and navigation icons come from [Lobe Icons](https://github.com/lobehub/lobe-icons) under the [MIT license](assets/icons/LICENSE). Fonts are distributed with the Inter and Noto license files in the assets directory.
