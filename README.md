# MapTab-C · Leaderboard and task explorer

[Code and data engine](https://github.com/Ziqiao-Shang/MapTab) · [Leaderboard](https://ziqiao-shang.github.io/MapTab-Leaderboard/) · [Website source](https://github.com/Ziqiao-Shang/MapTab-Leaderboard) · [Hugging Face](https://huggingface.co/datasets/szq-nju/MapTab-C)

[MapTab-C (v6)](https://arxiv.org/abs/2602.18600v6) · [Original MapTab (v5)](https://arxiv.org/abs/2602.18600v5) · [Task explorer](https://ziqiao-shang.github.io/MapTab-Leaderboard/#tasks) · [Mobile preview](assets/mobile-preview.png)

Explore the Kunming example, compare models on MetroMap and TravelMap, and open individual questions. The site supports English and Chinese, light and dark themes, and small screens.

![MapTab-C homepage with an interactive route example](assets/preview.png)

## Local preview

Run the following command in the repository root and open [the local website](http://127.0.0.1:8080/).

~~~sh
python -m http.server 8080 --bind 127.0.0.1
~~~

There is no build step. GitHub Pages can serve the root of the main branch. The Studio link opens a separate service on your own machine. Start it from the [code repository](https://github.com/Ziqiao-Shang/MapTab#quick-start) to generate new questions.

## Reading the results

Choose MetroMap or TravelMap. Constrained and Skyline each report exact route accuracy over 1,600 questions per scene using the map and vertex table (Map + Tabular). QA reports accuracy for eight skills across 160 metro maps and 168 tourist maps. Select any score heading to sort the rows.

The task explorer includes the 3,200 constrained trips and 5,248 diagnostic questions, plus 3,200 weighted queries for comparison. Each question links back to its local preview command. Run that command from a prepared MapTab-C workspace. Weighted queries require the controls download.

## Files

- **index.html** contains the page sections and route diagram.
- **assets/site.js** and **assets/site.css** control interaction, language and appearance.
- **assets/board.js** contains the result snapshot. **assets/tasks.js** contains the searchable question index.
- **assets/maps/** contains display previews. Use the original PNGs from the dataset for evaluation.

Map rights remain with the original owners. Site fonts are distributed with the Inter and Noto license files in the assets directory.
