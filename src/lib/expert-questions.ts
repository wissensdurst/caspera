import type { ExpertQuestionRecord, ExpertSpecialty } from "./content-types";
import { fetchSanity } from "./sanity";

// Published documents only; order and document ID make ties deterministic.
export const expertQuestionsQuery = `*[_type == "expertQuestion" && specialty == $specialty && !(_id in path("drafts.**"))] | order(coalesce(order, 999999) asc, _createdAt asc, _id asc) {
  _id, question, answer, specialty, order
}`;

export async function getExpertQuestions(specialty: ExpertSpecialty): Promise<ExpertQuestionRecord[]> {
  return (await fetchSanity<ExpertQuestionRecord[]>(expertQuestionsQuery, { specialty }, [])) ?? [];
}

export function splitExpertPage(content: string): { before: string; after: string } {
  const match = /<div class="strucna-pitanja__popis" data-accordion>[\s\S]*?<\/div>(?=\s*<\/section>)/.exec(content);
  if (!match || match.index === undefined) throw new Error("Expert accordion markup was not found.");
  return { before: content.slice(0, match.index), after: content.slice(match.index + match[0].length) };
}
