// Builds index.html: projects the map of Brazil and the project points, then inlines them with the data.
const fs = require('fs');
const path = require('path');
const d3 = require('d3-geo');
const topo = require('topojson-client');

const root = path.resolve(__dirname, '..');
const projects = JSON.parse(fs.readFileSync(path.join(root, 'data/projects.json'), 'utf8'));
const t = require('./package/countries/br/br-all.topo.json');
const states = topo.feature(t, t.objects.default);
const r1 = n => Math.round(n * 10) / 10;

// Main map
const W = 600, H = 620;
const proj = d3.geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], states);
const gp = d3.geoPath(proj).digits(1);
const statePaths = states.features.map(f => ({ id: f.properties['hc-a2'], d: gp(f) }));

// São Paulo corridor inset
const bbox = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[-47.42, -22.62], [-46.48, -23.78]] } };
const IW = 300, IH = 300;
const iproj = d3.geoMercator().fitExtent([[18, 18], [IW - 18, IH - 18]], bbox);
const igp = d3.geoPath(iproj).digits(1);
const spFeat = states.features.find(f => f.properties['hc-a2'] === 'SP');
const insetPaths = [igp(spFeat)];

const insetIds = ['aurea', 'tambore', 'ascenty', 'odata', 'microsoft', 'aws', 'cloudhq'];
const pts = {};
for (const p of projects) {
  const [x, y] = proj([p.lon, p.lat]);
  const entry = { main: [r1(x), r1(y)] };
  if (insetIds.includes(p.id)) { const [ix, iy] = iproj([p.lon, p.lat]); entry.inset = [r1(ix), r1(iy)]; }
  pts[p.id] = entry;
}
const [ax, ay] = proj([-47.42, -22.62]), [bx, by] = proj([-46.48, -23.78]);
const cluster = [r1(ax), r1(ay), r1(bx - ax), r1(by - ay)];
// Reference cities for the inset
const cities = [['São Paulo', -46.63, -23.55], ['Campinas', -47.06, -22.91], ['Jundiaí', -46.88, -23.19]]
  .map(([n, lon, lat]) => { const [x, y] = iproj([lon, lat]); return { n, x: r1(x), y: r1(y) }; });
const refCities = [['Brasília', -47.88, -15.79], ['Manaus', -60.02, -3.12], ['Belém', -48.5, -1.46], ['Salvador', -38.5, -12.97]]
  .map(([n, lon, lat]) => { const [x, y] = proj([lon, lat]); return { n, x: r1(x), y: r1(y) }; });

const GEO = { W, H, IW, IH, statePaths, insetPaths, pts, cluster, cities, refCities };
const tpl = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
const out = tpl.replace('/*__GEO__*/null', JSON.stringify(GEO)).replace('/*__DATA__*/null', JSON.stringify(projects));
fs.writeFileSync(path.join(root, 'index.html'), out);

// CSV for download
const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
const head = ['id', 'name', 'operator', 'controlling_country', 'owner', 'location', 'lat', 'lon', 'location_approximate', 'mw_first', 'mw_max', 'capacity', 'investment', 'energy', 'status', 'ai_link', 'redata_status', 'sources'];
const rows = projects.map(p => [p.id, p.name, p.operator, p.control + (p.anchor ? ' (anchor client ' + p.anchor + ')' : ''), p.owner.en, p.place.en, p.lat, p.lon, p.approx, p.mwFirst, p.mwMax, p.capacity.en, p.investment.en, p.energy.en, p.status, p.ai.en, 'Not public', p.sources.map(s => s.url).join(' ')].map(esc).join(','));
fs.writeFileSync(path.join(root, 'data/projects.csv'), [head.join(','), ...rows].join('\n') + '\n');
console.log('built', fs.statSync(path.join(root, 'index.html')).size, 'bytes');
