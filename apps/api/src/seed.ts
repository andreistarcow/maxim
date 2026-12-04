import { Store } from "./store";
const store = new Store();
const samples = [
  [
    "form-study",
    "Form study",
    "3D & Art direction",
    "An exploration of reflective surfaces, impossible loops, and the character of a single object.",
    "Procedural geometry, material studies",
  ],
  [
    "seen-identity",
    "Seen, differently.",
    "Brand identity",
    "A bold visual identity concept built around a simple idea: a different point of view.",
    "Identity, typography, art direction",
  ],
  [
    "bit-bloom",
    "Bit bloom",
    "Pixel art",
    "A quiet still life translated into a small vocabulary of pixels and color.",
    "Pixel illustration, composition",
  ],
  [
    "off-grid",
    "Off—grid",
    "Editorial",
    "A graphic study of rhythm and repetition for an imaginary independent music publication.",
    "Editorial design, typography",
  ],
  [
    "matter",
    "Matter in motion",
    "3D & Art direction",
    "A series of sculptural forms exploring the tension between soft shapes and hard surfaces.",
    "Material exploration, 3D composition",
  ],
  [
    "in-good-form",
    "In good form",
    "Digital design",
    "A visual concept for a journal of design, where typography becomes the main image.",
    "Digital art direction, layout",
  ],
];
for (const [
  index,
  [slug, title, category, summary, role],
] of samples.entries()) {
  if (store.list(true).some((project) => project.slug === slug)) continue;
  const id = `demo-${slug}`;
  if (!store.db.prepare("SELECT id FROM media WHERE id = ?").get(id))
    store.addMedia({
      id,
      url: `/demo/${slug}.webp`,
      thumb: `/demo/${slug}-thumb.webp`,
      width: 1600,
      height: 1200,
      alt: `${title} — concept artwork`,
    });
  const project = store.save({
    title,
    slug,
    category: category as "Editorial",
    year: "2026",
    summary,
    description: `This is a demo project created to demonstrate the portfolio layout, not a claim about Maxim’s professional work.\n\n${summary}\n\nReplace this example with your own project: explain the original brief, the decisions you made, and your role in the finished result. Add close-ups, process images, and final deliverables to tell a complete visual story.`,
    role,
    tools: "Demo artwork",
    published: true,
    demo: true,
    images: [{ id, alt: `${title} — concept artwork` }],
  });
  project.createdAt = new Date(Date.UTC(2026, 10, 30 - index)).toISOString();
  store.db
    .prepare("UPDATE projects SET data = ? WHERE id = ?")
    .run(JSON.stringify(project), project.id);
}
console.log(
  "Demo projects are ready. Replace them with real work before launch.",
);
store.db.close();
