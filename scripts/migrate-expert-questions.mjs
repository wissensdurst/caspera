import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";

const pages = [
  ["onkologa", "onkolog"],
  ["nutricionista", "nutricionist"],
  ["dermatologa", "dermatolog"],
  ["patologa", "patolog"],
  ["fizioterapeuta", "fizioterapeut"],
];
const entities = { Scaron: "Š", scaron: "š", cacute: "ć", ccaron: "č", dstrok: "đ", zcaron: "ž" };
const decode = (value) => value.replace(/&([A-Za-z]+);/g, (entity, name) => {
  if (!(name in entities)) throw new Error(`Unknown HTML entity: ${entity}`);
  return entities[name];
});
const plainText = (html) => decode(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());

const documents = pages.flatMap(([slug, specialty]) => {
  const html = readFileSync(resolve(import.meta.dirname, "..", "src", "static-pages", `pitaj-${slug}.html`), "utf8");
  return [...html.matchAll(/<article class="strucna-pitanja__stavka"[\s\S]*?<\/article>/g)].map(([article], index) => {
    const questionHtml = article.match(/<button[^>]*class="strucna-pitanja__gumb"[^>]*>([\s\S]*?)<\/button>/)?.[1];
    const answerHtml = article.match(/<div\s+class="strucna-pitanja__odgovor"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    const paragraphs = [...(answerHtml ?? "").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, text]) => plainText(text));
    if (!questionHtml || !answerHtml || paragraphs.length === 0) throw new Error(`Could not parse ${slug} question ${index + 1}`);
    return {
      _id: `expertQuestion-${specialty}-${index + 1}`,
      _type: "expertQuestion",
      question: plainText(questionHtml),
      answer: paragraphs.map((text, paragraphIndex) => ({
        _type: "block", _key: `paragraph-${paragraphIndex + 1}`, style: "normal",
        markDefs: [], children: [{ _type: "span", _key: `text-${paragraphIndex + 1}`, text, marks: [] }],
      })),
      specialty,
      order: index + 1,
    };
  });
});

const exportIndex = process.argv.indexOf("--export");
if (exportIndex !== -1) {
  const outputPath = process.argv[exportIndex + 1];
  if (!outputPath || outputPath.startsWith("--")) throw new Error("--export requires a file path.");
  writeFileSync(resolve(outputPath), `${JSON.stringify(documents, null, 2)}\n`);
  console.log(`Exported ${documents.length} questions to ${outputPath}. No Sanity data changed.`);
  process.exit(0);
}

if (!process.argv.includes("--apply")) {
  console.log(`Dry run: ${documents.length} questions across ${pages.length} specialties. No Sanity data changed.`);
  for (const [slug, specialty] of pages) console.log(`${slug}: ${documents.filter((document) => document.specialty === specialty).length}`);
  console.log("To create missing documents, set SANITY_WRITE_TOKEN and run with --apply. Existing IDs are skipped.");
  process.exit(0);
}

const token = process.env.SANITY_WRITE_TOKEN;
if (!token) throw new Error("SANITY_WRITE_TOKEN is required with --apply.");
const dataset = process.env.SANITY_DATASET ?? "production";
if (dataset === "production" && !process.argv.includes("--allow-production")) {
  throw new Error("Production migration requires explicit --allow-production after approval.");
}
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID ?? "nuwdwps7",
  dataset, apiVersion: "2026-06-23", useCdn: false, token,
});
for (const document of documents) {
  await client.createIfNotExists(document);
  console.log(`Checked ${document._id}`);
}
