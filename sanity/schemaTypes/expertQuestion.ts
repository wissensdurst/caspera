import { defineField, defineType } from "sanity";

export const expertSpecialties = [
  { title: "Onkolog", value: "onkolog" },
  { title: "Nutricionist", value: "nutricionist" },
  { title: "Dermatolog", value: "dermatolog" },
  { title: "Patolog", value: "patolog" },
  { title: "Fizioterapeut", value: "fizioterapeut" },
] as const;

export const expertQuestion = defineType({
  name: "expertQuestion",
  title: "Stručno pitanje i odgovor",
  type: "document",
  fields: [
    defineField({ name: "question", title: "Pitanje", description: "Tekst pitanja koji se prikazuje na stranici.", type: "string", validation: (Rule) => Rule.required().min(1) }),
    defineField({
      name: "answer", title: "Odgovor", description: "Odgovor može sadržavati odlomke, popise i poveznice.",
      type: "array", of: [{ type: "block", styles: [{ title: "Odlomak", value: "normal" }], lists: [{ title: "Natuknice", value: "bullet" }, { title: "Numerirani popis", value: "number" }], marks: { decorators: [{ title: "Podebljano", value: "strong" }, { title: "Kurziv", value: "em" }], annotations: [{ name: "link", title: "Poveznica", type: "object", fields: [{ name: "href", title: "Adresa", type: "url", validation: (Rule) => Rule.required().uri({ scheme: ["http", "https", "mailto"] }) }] }] } }],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "specialty",
      title: "Struka",
      type: "string",
      hidden: true,
      options: { list: [...expertSpecialties], layout: "dropdown" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "order", title: "Redoslijed prikaza", description: "Manji broj prikazuje se ranije. Prazno polje prikazuje se nakon pitanja s brojem.", type: "number", validation: (Rule) => Rule.integer().min(0) }),
  ],
  orderings: [{ title: "Redoslijed prikaza", name: "orderAsc", by: [{ field: "order", direction: "asc" }, { field: "question", direction: "asc" }] }],
  preview: {
    select: { title: "question", specialty: "specialty", order: "order" },
    prepare({ title, specialty, order }) {
      const label = expertSpecialties.find((item) => item.value === specialty)?.title ?? "Bez struke";
      return { title: title || "Bez pitanja", subtitle: `${label} · ${order ?? "Bez redoslijeda"}` };
    },
  },
});
