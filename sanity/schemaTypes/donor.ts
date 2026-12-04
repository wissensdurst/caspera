import { defineField, defineType } from "sanity";

export const donor = defineType({
  name: "donor",
  title: "Donatori",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Naziv donatora", type: "string", validation: (Rule) => Rule.required() }),
    defineField({ name: "logo", title: "Logotip", type: "image", options: { hotspot: false }, validation: (Rule) => Rule.required() }),
    defineField({
      name: "altText",
      title: "Alternativni tekst",
      description: "Neobavezno. Ako je prazno, koristi se naziv donatora.",
      type: "string",
    }),
    defineField({
      name: "displayOrder",
      title: "Redoslijed prikaza",
      description: "U podnožju se prikazuju prva četiri donatora prema ovom redoslijedu.",
      type: "number",
      initialValue: 100,
    }),
  ],
  orderings: [
    { title: "Redoslijed prikaza", name: "displayOrderAsc", by: [{ field: "displayOrder", direction: "asc" }] },
  ],
  preview: { select: { title: "name", media: "logo" } },
});
