import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { mkdir } from "node:fs/promises";
const directory = new URL("../apps/web/public/demo/", import.meta.url);
await mkdir(directory, { recursive: true });
const text = (x, y, size, value, color = "#171916", extra = "") =>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" ${extra}>${value}</text>`;
const svg = (bg, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200"><rect width="1600" height="1200" fill="${bg}"/>${body}</svg>`;
function knot() {
  const n = 360,
    m = 24,
    vertices = [];
  const point = (t) => [
    (2 + Math.cos(3 * t)) * Math.cos(2 * t),
    (2 + Math.cos(3 * t)) * Math.sin(2 * t),
    Math.sin(3 * t),
  ];
  const norm = (a) => {
    const l = Math.hypot(...a);
    return a.map((v) => v / l);
  };
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const rotate = ([x, y, z]) => [
    x * 0.88 + z * 0.48,
    y * 0.65 - (z * 0.88 - x * 0.48) * 0.76,
    y * 0.76 + (z * 0.88 - x * 0.48) * 0.65,
  ];
  for (let i = 0; i < n; i++) {
    let t = (i / n) * Math.PI * 2,
      p = point(t),
      q = point(t + 0.001),
      d = norm(q.map((v, k) => v - p[k])),
      u = norm(cross(d, [0, 0, 1])),
      v = cross(d, u);
    const row = [];
    for (let j = 0; j < m; j++) {
      let a = (j / m) * Math.PI * 2;
      row.push(
        rotate(
          p.map(
            (value, k) =>
              value + 0.52 * (Math.cos(a) * u[k] + Math.sin(a) * v[k]),
          ),
        ),
      );
    }
    vertices.push(row);
  }
  const faces = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const p = [
        vertices[i][j],
        vertices[(i + 1) % n][j],
        vertices[(i + 1) % n][(j + 1) % m],
        vertices[i][(j + 1) % m],
      ];
      const normal = norm(
        cross(
          p[1].map((v, k) => v - p[0][k]),
          p[3].map((v, k) => v - p[0][k]),
        ),
      );
      const z = p.reduce((s, p) => s + p[2], 0) / 4;
      let light = Math.max(
        0,
        normal[0] * -0.45 + normal[1] * -0.65 + normal[2] * 0.6,
      );
      let band = Math.pow(Math.abs(normal[1]), 18);
      let shade = Math.min(255, 32 + light * 155 + band * 150);
      let color = `rgb(${Math.round(shade * 0.94)},${Math.round(shade * 0.96)},${Math.round(shade)})`;
      faces.push({
        z,
        shape: `<polygon points="${p.map(([x, y, z]) => `${800 + x * 145 * (1 + z * 0.025)},${605 + y * 145 * (1 + z * 0.025)}`).join(" ")}" fill="${color}" stroke="${color}" stroke-width=".7"/>`,
      });
    }
  return svg(
    "#e26f3d",
    `${text(70, 95, 24, "FORM STUDIES", "#392a21", 'letter-spacing="3"')}${text(1530, 95, 24, "2026", "#392a21", 'text-anchor="end"')}<ellipse cx="800" cy="1050" rx="380" ry="35" fill="#b85832" opacity=".55"/>${faces
      .sort((a, b) => a.z - b.z)
      .map((f) => f.shape)
      .join(
        "",
      )}${text(70, 1120, 25, "An exercise in material &amp; movement.", "#392a21")}`,
  );
}
function seen() {
  return svg(
    "#d2f849",
    `${text(75, 105, 24, "SEEN® — A NEW POINT OF VIEW")}${text(80, 480, 425, "SEEN", "#151a12", 'font-weight="bold" letter-spacing="-30"')}<ellipse cx="800" cy="790" rx="530" ry="175" fill="#171c13" transform="rotate(-10 800 790)"/><ellipse cx="800" cy="790" rx="260" ry="150" fill="#d2f849" transform="rotate(-10 800 790)"/><circle cx="800" cy="790" r="100" fill="#171c13"/>${text(75, 1120, 24, "Identity for the independently minded.")}${text(1520, 1120, 24, "BRAND CONCEPT", "#171916", 'text-anchor="end"')}`,
  );
}
function pixel() {
  let blocks = "";
  const b = (x, y, w, h, c) =>
    (blocks += `<rect x="${x * 20}" y="${y * 20}" width="${w * 20}" height="${h * 20}" fill="${c}"/>`);
  b(0, 48, 80, 12, "#b8a2cc");
  b(25, 49, 32, 3, "#9b82b7");
  b(33, 34, 17, 13, "#4166d5");
  b(35, 47, 13, 3, "#3151b7");
  b(31, 35, 3, 7, "#6487eb");
  b(33, 32, 17, 2, "#83a0f4");
  b(35, 35, 3, 10, "#8dacff");
  b(47, 34, 3, 12, "#2c43a0");
  b(40, 18, 2, 16, "#3b5f32");
  b(38, 25, 2, 5, "#3b5f32");
  b(35, 23, 3, 4, "#598140");
  b(32, 22, 3, 3, "#75984b");
  b(43, 27, 6, 2, "#3b5f32");
  b(47, 24, 4, 3, "#628b40");
  b(50, 22, 3, 3, "#8fab48");
  for (const [x, y] of [
    [37, 12],
    [43, 14],
    [42, 8],
    [33, 16],
    [39, 19],
  ]) {
    b(x, y, 5, 4, "#f26335");
    b(x + 1, y - 1, 3, 6, "#f28a47");
    b(x + 1, y + 1, 3, 2, "#ffb56f");
  }
  b(39, 14, 4, 4, "#713634");
  b(40, 14, 2, 2, "#f8cf69");
  b(56, 44, 5, 4, "#f29452");
  b(57, 43, 3, 1, "#ffbc74");
  b(58, 42, 1, 1, "#4e6940");
  return svg(
    "#cdbbe0",
    `${text(70, 108, 27, "LITTLE THINGS, BIG FEELINGS.", "#493952")}${text(70, 265, 134, "Bit bloom.", "#493952", 'font-weight="bold" letter-spacing="-7"')}${blocks}${text(70, 1130, 24, "A still life, one pixel at a time.", "#493952")}`,
  );
}
function offgrid() {
  let lines = "";
  for (let i = 0; i < 32; i++) {
    const y = 390 + i * 17;
    lines += `<path d="M -100 ${y} C 300 ${y - 300} 600 ${y + 350} 900 ${y} S 1450 ${y - 250} 1700 ${y + 100}" fill="none" stroke="#d5edff" stroke-width="3"/>`;
  }
  return svg(
    "#2044dd",
    `${text(65, 105, 23, "OFF-GRID / INDEPENDENT SOUND", "#d5edff")}${text(70, 355, 270, "OFF—GRID", "#d5edff", 'font-weight="bold" letter-spacing="-20"')}${lines}${text(70, 1120, 24, "Electronic encounters.", "#d5edff")}${text(1530, 1120, 24, "EDITORIAL EXPERIMENT", "#d5edff", 'text-anchor="end"')}`,
  );
}
function matter() {
  let shapes = "";
  for (let i = 0; i < 12; i++) {
    let x = 380 + i * 75;
    let r = 270 - Math.abs(5.5 - i) * 22;
    shapes += `<ellipse cx="${x}" cy="600" rx="${r * 0.42}" ry="${r}" fill="url(#metal)" stroke="#545e56" stroke-width="2" transform="rotate(-22 ${x} 600)"/>`;
  }
  return svg(
    "#c9d0c3",
    `<defs><linearGradient id="metal" x1="0" x2="1" y1="0" y2=".5"><stop offset="0" stop-color="#152c26"/><stop offset=".2" stop-color="#8caba0"/><stop offset=".4" stop-color="#edeee6"/><stop offset=".48" stop-color="#4d7060"/><stop offset=".65" stop-color="#172f27"/><stop offset=".85" stop-color="#8fa58e"/><stop offset="1" stop-color="#d7e5cd"/></linearGradient></defs>${text(70, 105, 24, "MATTER / MATERIAL EXPLORATIONS", "#2d4036")}${shapes}${text(70, 1130, 24, "Soft forms. Hard surfaces.", "#2d4036")}${text(1520, 1130, 24, "VOLUME STUDY", "#2d4036", 'text-anchor="end"')}`,
  );
}
function index() {
  return svg(
    "#ead7cf",
    `<g transform="translate(270 140) rotate(-8 520 430)"><rect width="1040" height="880" fill="#f7f2e9"/>${text(65, 100, 24, "INDEX — A JOURNAL OF VISUAL CULTURE", "#322b25")}${text(55, 310, 220, "in good", "#322b25", 'letter-spacing="-14"')}${text(55, 510, 220, "form.", "#322b25", 'letter-spacing="-14"')}<rect x="65" y="565" width="910" height="230" fill="#d65738"/><circle cx="390" cy="680" r="90" fill="#f7f2e9"/><rect x="470" y="590" width="180" height="180" fill="#322b25"/>${text(65, 845, 21, "Type, shape, and a different perspective.", "#322b25")}${text(975, 845, 21, "ISSUE 01", "#322b25", 'text-anchor="end"')}</g>`,
  );
}
const arts = {
  "form-study": knot(),
  "seen-identity": seen(),
  "bit-bloom": pixel(),
  "off-grid": offgrid(),
  matter: matter(),
  "in-good-form": index(),
};
for (const [name, source] of Object.entries(arts)) {
  await sharp(Buffer.from(source))
    .webp({ quality: 95 })
    .toFile(fileURLToPath(new URL(`${name}.webp`, directory)));
  await sharp(Buffer.from(source))
    .resize(1000, 750)
    .webp({ quality: 88 })
    .toFile(fileURLToPath(new URL(`${name}-thumb.webp`, directory)));
}
console.log(
  `Created ${Object.keys(arts).length} original demo artworks and their previews.`,
);
