# Compute Atlas Brasil

**Who builds Brazil's AI cloud? / Quem constrói a nuvem de IA do Brasil?**

An open, bilingual (EN/PT) map of who owns, finances and powers Brazil's AI data center boom.

**Live site:** https://lll-uuu.github.io/compute-atlas-brasil/

![Map of AI data center projects in Brazil](assets/screenshot.png)

## Why

Brazil is becoming Latin America's AI compute hub. It had 706 MW of data center capacity in August 2026, and single projects now announce several gigawatts. A new federal tax regime, Redata (Law 15,504/2026), cuts taxes on data center equipment. Yet there is no public record of who owns this capacity, who finances it, which AI models it serves, or what energy and water it uses.

Compute is one of the main levers for governing frontier AI. This atlas makes Brazil's buildout visible, so regulators, journalists and civil society can bring Latin America into compute governance.

## What's here

- `index.html`: the interactive map (no build step needed to view it)
- `data/projects.json` and `data/projects.csv`: the seed dataset of 10 projects, with sources for every row
- `build/`: the script that projects the map and rebuilds `index.html` from the data

## Status

Version 0.1, December 2026. A seed dataset built from company announcements and trade press. Figures are announced, not verified. Companies report capacity differently (IT load vs. power), and making figures comparable is part of the work. Corrections and leads are welcome.

This is the pilot for an open observatory of AI infrastructure (compute, energy and capital) in Latin America.

## Rebuild

```
cd build
npm pack @highcharts/map-collection@2 && tar -xzf highcharts-map-collection-*.tgz package/countries/br/br-all.topo.json
npm install d3-geo topojson-client
node build.js
```

## Credits

Research and code: [Luiza Prado](https://www.luiza-prado.com). Builds on the data forensics of [Cash Out](https://github.com/lll-uuu/cash-out) and research on cloud infrastructure at The Institute for Technology in the Public Interest.

Map boundaries: Highcharts Map Collection. Fonts: Syne, Instrument Serif and Space Mono.

## License

Code: MIT. Data: CC BY 4.0. See `LICENSE`.
