// Tải ảnh mẫu (giấy phép Pexels: dùng thương mại miễn phí) cho từng loại thiệp vào public/mau/<loại>/.
// Cách dùng (khoá miễn phí tại https://www.pexels.com/api/, KHÔNG ghi khoá vào code):
//   PEXELS_API_KEY=xxxx node scripts/tai-anh-pexels.mjs            # tải mới toàn bộ
//   PEXELS_API_KEY=xxxx node scripts/tai-anh-pexels.mjs cuoi       # chỉ tải lại một loại
// Kết quả: ảnh dọc 800×1200 và src/lib/samplePhotos.json (đường dẫn + tác giả + link gốc).
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const KEY = process.env.PEXELS_API_KEY;
if (!KEY) { console.error("Thiếu PEXELS_API_KEY"); process.exit(1); }

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const OUT = path.join(ROOT, "public", "mau");
const MANIFEST = path.join(ROOT, "src", "lib", "samplePhotos.json");

/** Từ khoá tìm và số ảnh cho mỗi loại thiệp. Ảnh đầu danh sách được dùng làm ảnh bìa nhiều nhất. */
const PLAN = {
  cuoi: { n: 14, q: ["vietnamese wedding couple", "ao dai wedding", "asian bride and groom", "asian wedding couple portrait", "wedding couple holding hands"] },
  sinhnhat: { n: 8, q: ["birthday party friends", "birthday cake candles", "birthday celebration balloons"] },
  thoinoi: { n: 8, q: ["baby first birthday", "asian baby smiling", "baby birthday cake"] },
  khaitruong: { n: 8, q: ["shop grand opening", "coffee shop interior", "bakery storefront", "small business owner asian"] },
  tangia: { n: 8, q: ["cozy living room", "new home interior", "housewarming party", "family new house"] },
  sukien: { n: 10, q: ["banquet hall table setting", "gala dinner table", "asian team celebration", "event stage lights", "elegant party decoration"] },
};
// Bỏ ảnh có mô tả không hợp với thiệp mời.
const BAD = /\b(sad|cry|funeral|cigarette|smok|alcoholic|drunk|blood|halloween|skull|gun)\b/i;

async function search(q, page = 1) {
  const u = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&orientation=portrait&per_page=40&page=${page}`;
  const r = await fetch(u, { headers: { Authorization: KEY } });
  if (!r.ok) throw new Error(`Pexels ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).photos || [];
}

// Tải bổ sung (giữ ảnh cũ, đánh số tiếp): node scripts/tai-anh-pexels.mjs --them khaitruong 8 "flower shop" "spa interior"
if (process.argv[2] === "--them") {
  const [, , , cat, nStr, ...queries] = process.argv;
  const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
  const list = manifest[cat] || [];
  const used = new Set(Object.values(manifest).flat().map((x) => x.id));
  let next = Math.max(0, ...list.map((x) => parseInt(path.basename(x.src)))) + 1;
  const pools = await Promise.all(queries.map((x) => search(x)));
  const picked = [];
  for (let i = 0; picked.length < +nStr && i < 40; i++) {
    for (const pool of pools) {
      const p = pool[i];
      if (!p || picked.length >= +nStr || used.has(p.id) || BAD.test(p.alt || "") || p.height < p.width * 1.2) continue;
      used.add(p.id); picked.push(p);
    }
  }
  await mkdir(path.join(OUT, cat), { recursive: true });
  for (const p of picked) {
    const file = `${next++}.jpg`;
    const r = await fetch(p.src.portrait);
    if (!r.ok) continue;
    await writeFile(path.join(OUT, cat, file), Buffer.from(await r.arrayBuffer()));
    list.push({ id: p.id, src: `/mau/${cat}/${file}`, alt: p.alt || "", by: p.photographer, byUrl: p.photographer_url, url: p.url, color: p.avg_color });
  }
  manifest[cat] = list;
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`${cat}: thêm ${picked.length} ảnh (từ số ${next - picked.length})`);
  process.exit(0);
}

const only = process.argv[2];
const manifest = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, "utf8")) : {};
const used = new Set(Object.entries(manifest).filter(([c]) => c !== only).flatMap(([, l]) => l.map((x) => x.id)));

for (const [cat, { n, q }] of Object.entries(PLAN)) {
  if (only && only !== cat) continue;
  const picked = [];
  // Lấy xen kẽ từ các từ khoá để bộ ảnh đa dạng.
  const pools = await Promise.all(q.map((x) => search(x)));
  for (let i = 0; picked.length < n && i < 40; i++) {
    for (const pool of pools) {
      const p = pool[i];
      if (!p || picked.length >= n || used.has(p.id) || BAD.test(p.alt || "")) continue;
      if (p.height < p.width * 1.2) continue; // chỉ ảnh dọc
      used.add(p.id); picked.push(p);
    }
  }
  const dir = path.join(OUT, cat);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const list = [];
  for (const [i, p] of picked.entries()) {
    const file = `${i + 1}.jpg`;
    const r = await fetch(p.src.portrait); // 800×1200, đã cắt dọc
    if (!r.ok) { console.warn(`  bỏ ${p.id}: ${r.status}`); continue; }
    await writeFile(path.join(dir, file), Buffer.from(await r.arrayBuffer()));
    list.push({ id: p.id, src: `/mau/${cat}/${file}`, alt: p.alt || "", by: p.photographer, byUrl: p.photographer_url, url: p.url, color: p.avg_color });
  }
  manifest[cat] = list;
  console.log(`${cat}: ${list.length} ảnh`);
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log("Đã ghi", path.relative(ROOT, MANIFEST));
