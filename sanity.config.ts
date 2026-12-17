import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schemaTypes";
import { expertSpecialties } from "./sanity/schemaTypes/expertQuestion";

const sectionTitles: Record<(typeof expertSpecialties)[number]["value"], string> = {
  onkolog: "Pitaj onkologa",
  nutricionist: "Pitaj nutricionista",
  dermatolog: "Pitaj dermatologa",
  patolog: "Pitaj patologa",
  fizioterapeut: "Pitaj fizioterapeuta",
};

export default defineConfig({
  name: "caspera",
  title: "Caspera",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? process.env.SANITY_PROJECT_ID ?? "nuwdwps7",
  dataset: process.env.SANITY_STUDIO_DATASET ?? process.env.SANITY_DATASET ?? "production",
  plugins: [structureTool({
    structure: (S) => S.list().title("Sadržaj").items([
      S.listItem().title("Stručna pitanja i odgovori").child(
        S.list().title("Stručna pitanja i odgovori").items(
          expertSpecialties.map(({ value }) =>
            S.listItem().title(sectionTitles[value]).child(
              S.documentList().title(sectionTitles[value]).schemaType("expertQuestion")
                .filter('_type == "expertQuestion" && specialty == $specialty').params({ specialty: value })
                .initialValueTemplates([S.initialValueTemplateItem(`expertQuestion-${value}`)])
            )
          )
        )
      ),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => item.getId() !== "expertQuestion"),
    ]),
  })],
  schema: {
    types: schemaTypes,
    templates: (previous) => [
      ...previous.filter((template) => template.schemaType !== "expertQuestion"),
      ...expertSpecialties.map(({ value }) => ({ id: `expertQuestion-${value}`, title: sectionTitles[value], schemaType: "expertQuestion", value: { specialty: value } })),
    ],
  },
});
