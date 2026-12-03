import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";

const projectId = process.env.SANITY_PROJECT_ID ?? "nuwdwps7";
const dataset = process.env.SANITY_DATASET ?? "production";
const client = createClient({ projectId, dataset, apiVersion: "2026-06-23", useCdn: false });
const dist = resolve(import.meta.dirname, "..", "dist");

const sections = {
  advisor: { path: "savjetodavatelji", marker: '<button class="kartica-tima"' },
  teamMember: { path: "nasa-ekipa", marker: '<button class="kartica-tima"' },
  casperaPerson: { path: "tko-je-caspera", marker: '<button class="kartica-tima"' },
  author: { path: "o-autoricama", marker: '<button class="kartica-tima"' },
  story: { path: "moja-prica", marker: "data-story-card data-story-date", detail: true },
  event: { path: "casperin-kalendar", marker: "data-calendar-event-card data-event-date", detail: true },
  galleryAlbum: { path: "galerija", marker: 'class="stories-page__story-card gallery-page__album-card"', detail: true },
  project: { path: "nasi-projekti", marker: "data-project-card data-project-date", detail: true },
  blogAuthor: { path: "sonjin-blog", marker: 'class="stories-page__featured-author stories-page__featured-author--blog"' },
  blogPost: { path: "sonjin-blog", marker: "data-blog-card data-blog-date", detail: true },
};

const records = await client.fetch(
  `*[_type in $types] {
    _type, _id, name, title, date, dateTime, location,
    "slug": slug.current,
    "photo": defined(photo.asset._ref),
    "coverImage": defined(coverImage.asset._ref),
    "shortBio": count(shortBio) > 0,
    "content": count(content) > 0,
    "description": count(description) > 0,
    "author": defined(author->name)
  }`,
  { types: Object.keys(sections) }
);
const errors = [];
const requiredFields = {
  advisor: ["name", "photo", "shortBio"],
  teamMember: ["name", "title", "photo", "shortBio"],
  casperaPerson: ["name", "title", "photo", "shortBio"],
  author: ["name", "photo", "shortBio"],
  story: ["title", "date", "content", "coverImage", "author"],
  event: ["title", "dateTime", "location", "description", "coverImage"],
  galleryAlbum: ["title", "date", "coverImage"],
  project: ["title", "date", "location", "description", "coverImage"],
  blogAuthor: ["name", "title", "photo", "description"],
  blogPost: ["title", "date", "content", "coverImage"],
};

for (const [type, section] of Object.entries(sections)) {
  const published = records.filter((record) => record._type === type);
  for (const record of published) {
    for (const field of requiredFields[type]) {
      if (!record[field]) errors.push(`${type} ${record._id} is missing ${field}.`);
    }
  }
  const listPath = resolve(dist, section.path, "index.html");
  if (!existsSync(listPath)) {
    errors.push(`Missing page: /${section.path}/`);
    continue;
  }

  const html = readFileSync(listPath, "utf8");
  const rendered = html.split(section.marker).length - 1;
  console.log(`${type}: Sanity ${published.length}, build ${rendered}`);
  if (rendered !== published.length) {
    errors.push(`/${section.path}/ contains ${rendered} ${type} cards; Sanity has ${published.length}.`);
  }

  if (!section.detail) continue;

  const slugs = new Set();
  for (const record of published) {
    if (!record.slug || slugs.has(record.slug)) {
      errors.push(`${type} ${record._id} has a missing or duplicate slug.`);
      continue;
    }
    slugs.add(record.slug);

    const detailPath = resolve(dist, section.path, record.slug, "index.html");
    if (!existsSync(detailPath)) {
      errors.push(`Missing detail page: /${section.path}/${record.slug}/`);
    }
    if (!html.includes(`href="/${section.path}/${record.slug}"`)) {
      errors.push(`Missing list link: /${section.path}/${record.slug}`);
    }
  }
}

if (errors.length > 0) {
  throw new Error(`Sanity build verification failed:\n${errors.join("\n")}`);
}

console.log("All published Sanity records are present in the static build.");
