import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const htmlDir = path.join(root, "html");

if (!fs.existsSync(outDir)) {
  console.error("Static export folder 'out/' not found. Run 'next build' first.");
  process.exit(1);
}

fs.rmSync(htmlDir, { recursive: true, force: true });
fs.cpSync(outDir, htmlDir, { recursive: true });

const htmlPages = fs
  .readdirSync(htmlDir)
  .filter((f) => f.endsWith(".html"))
  .sort();

console.log(`Synced static HTML export to html/ (${htmlPages.length} pages):`, htmlPages.join(", "));
