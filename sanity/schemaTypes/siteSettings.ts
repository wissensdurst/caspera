import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Postavke stranice",
  type: "document",
  fields: [
    defineField({
      name: "donors",
      title: "Donatori",
      description: "Dodajte najviše četiri donatora. Redoslijed povlačenjem određuje redoslijed u podnožju stranice.",
      type: "array",
      of: [
        {
          type: "object",
          name: "donor",
          title: "Donator",
          fields: [
            defineField({
              name: "name",
              title: "Naziv donatora",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "logo",
              title: "Logotip",
              type: "image",
              options: { hotspot: false },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "altText",
              title: "Alternativni tekst",
              description: "Neobavezno. Ako je prazno, koristi se naziv donatora.",
              type: "string",
            }),
          ],
          preview: {
            select: { title: "name", media: "logo" },
          },
        },
      ],
      validation: (Rule) => Rule.max(4),
    }),
    defineField({
      name: "partners",
      title: "Partneri",
      description: "Dodajte logotipe partnera. Redoslijed na popisu određuje redoslijed u podnožju stranice.",
      type: "array",
      of: [
        {
          type: "object",
          name: "partner",
          title: "Partner",
          fields: [
            defineField({
              name: "name",
              title: "Naziv partnera",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "logo",
              title: "Logotip",
              type: "image",
              options: { hotspot: false },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "altText",
              title: "Alternativni tekst",
              description: "Neobavezno. Ako je prazno, koristi se naziv partnera.",
              type: "string",
            }),
          ],
          preview: {
            select: { title: "name", media: "logo" },
          },
        },
      ],
    }),
  ],
});
