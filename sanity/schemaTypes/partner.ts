import { defineField, defineType } from "sanity";

export const partner = defineType({
  name: "partner",
  title: "Partneri",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Naziv partnera", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "logo", title: "Logotip", type: "image", options: { hotspot: false }, validation: (Rule) => Rule.required() }),
    defineField({
      name: "altText",
      title: "Alternativni tekst",
      description: "Neobavezno. Ako je prazno, koristi se naziv partnera.",
      type: "string",
    }),
    defineField({ name: "displayOrder", title: "Redoslijed prikaza", type: "number", initialValue: 100 }),
  ],
  orderings: [
    { title: "Redoslijed prikaza", name: "displayOrderAsc", by: [{ field: "displayOrder", direction: "asc" }] },
  ],
  preview: { select: { title: "name", media: "logo" } },
});
