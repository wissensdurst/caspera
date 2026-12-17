# Task: Integrate expert Q&A pages with Sanity CMS

## Objective

Integrate the following existing Caspera pages with Sanity CMS:

- Pitaj onkologa
- Pitaj nutricionista
- Pitaj dermatologa
- Pitaj patologa
- Pitaj fizioterapeuta

The client must be able to create, edit, publish, reorder and delete questions and their corresponding answers directly from Sanity Studio.

## 1. Analyse the existing implementation

Before making changes:

- Inspect the existing Astro pages and their components.
- Review the current Sanity schemas, GROQ queries, client configuration and Studio structure.
- Identify the existing hardcoded questions and answers.
- Follow the project's existing architectural conventions.

## 2. Create a Sanity schema

Create a shared document schema named `expertQuestion` with the following fields:

| Field       | Type          | Requirements                 |
| ----------- | ------------- | ---------------------------- |
| `question`  | String        | Required                     |
| `answer`    | Portable Text | Required                     |
| `specialty` | String        | Required, predefined options |
| `order`     | Number        | Used for custom sorting      |

Available specialty options:

- Onkolog
- Nutricionist
- Dermatolog
- Patolog
- Fizioterapeut

Use stable internal values for specialty identifiers.

Configure Croatian field labels, descriptions, validation rules and document previews.

The answer editor should support paragraphs, bold and italic text, lists and links.

## 3. Configure Sanity Studio

Create a dedicated section called **Stručna pitanja i odgovori**, with five subsections:

- Pitaj onkologa
- Pitaj nutricionista
- Pitaj dermatologa
- Pitaj patologa
- Pitaj fizioterapeuta

Each subsection must display only documents belonging to the corresponding specialty.

When creating a new question from a subsection, automatically preselect the corresponding specialty.

Ensure that the client can manage all questions without technical knowledge.

## 4. Integrate the Astro frontend

- Create a reusable, typed GROQ query that retrieves questions filtered by specialty.
- Sort questions according to the `order` field, with a deterministic fallback.
- Reuse the existing Sanity client configuration.
- Replace hardcoded questions and answers with CMS-provided content on all five pages.
- Render Portable Text using the project's existing rendering solution, or implement a compatible solution if necessary.
- Reuse existing components wherever possible.
- Ensure only published content is displayed on the public website.
- Handle empty datasets gracefully in Croatian.
- Follow the project's existing rendering and deployment strategy, ensuring CMS content updates become visible on the public website.

## 5. Preserve the existing design

**This is a content integration task, not a redesign.**

The visual appearance and behaviour of all five pages must remain unchanged, including:

- Page layouts
- Accordion components
- Typography
- Colours
- Spacing
- Borders and icons
- Animations and transitions
- Responsive behaviour
- Accordion opening and closing behaviour

Ensure that Portable Text rendering does not introduce unintended margins, font styles or other visual changes.

Only the source of the questions and answers should change.

## 6. Preserve existing content

Prepare an idempotent migration script for transferring any existing hardcoded questions and answers into Sanity.

Preserve their original wording, formatting, specialty and display order.

Do not create fabricated questions or medical answers.

Do not execute the migration against the production dataset without explicit approval.

## 7. Testing and verification

Verify the following:

- All five pages retrieve content for the correct specialty.
- Questions appear in the configured order.
- Creating, editing and publishing questions works correctly.
- Unpublished questions are not displayed publicly.
- Rich-text answers render correctly.
- Existing accordion functionality remains intact.
- Desktop and mobile layouts remain visually unchanged.
- Empty datasets are handled correctly.
- Existing unrelated CMS features continue to work.
- TypeScript checks and the production build pass.

## Constraints

- Do not modify unrelated pages or features.
- Do not introduce unnecessary dependencies.
- Do not expose Sanity write tokens to the browser.
- Do not delete existing CMS content.
- Do not deploy Sanity Studio or the website to production without approval.
- Complete the implementation autonomously, following the existing project architecture.

## Deliverables

After implementation, provide:

1. A summary of the changes.
2. A list of added and modified files.
3. Instructions for migrating existing content.
4. Any required Sanity Studio deployment steps.
5. Any required website build or redeployment steps.
6. Test results and any remaining issues.
