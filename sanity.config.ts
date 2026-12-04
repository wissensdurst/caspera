import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  name: "caspera",
  title: "Caspera",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? process.env.SANITY_PROJECT_ID ?? "nuwdwps7",
  dataset: process.env.SANITY_STUDIO_DATASET ?? process.env.SANITY_DATASET ?? "production",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Sadržaj")
          .items([
            ...S.documentTypeListItems().filter((item) => item.getId() !== "siteSettings"),
            S.listItem()
              .title("Postavke stranice")
              .id("siteSettings")
              .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
          ]),
    }),
  ],
  document: {
    newDocumentOptions: (options) => options.filter((option) => option.templateId !== "siteSettings"),
    actions: (actions, context) =>
      context.schemaType === "siteSettings"
        ? actions.filter((action) => action.action !== "delete" && action.action !== "duplicate")
        : actions,
  },
  schema: {
    types: schemaTypes,
  },
});
