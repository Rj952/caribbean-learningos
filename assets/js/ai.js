/* Caribbean LearningOS — AI provider abstraction (optional).
 * The app works fully without AI. If a teacher adds THEIR OWN key, requests go straight from their
 * browser to that provider. There is no LearningOS server, so no key is ever stored in the code or
 * sent anywhere else. Learner names and scores are never included in a prompt.
 */

export const PROVIDERS = {
  anthropic: { name: "Anthropic (Claude)", defaultModel: "claude-sonnet-5-5", keyHint: "sk-ant-…" },
  openai: { name: "OpenAI", defaultModel: "gpt-4.1-mini", keyHint: "sk-…" },
  gemini: { name: "Google Gemini", defaultModel: "gemini-2.5-flash", keyHint: "AIza…" }
};

const RULES = `You are a curriculum-aware planning assistant inside Caribbean LearningOS, used by Caribbean educators.
Rules you must follow:
- Educators make the decisions. Your output is a draft for them to edit and approve.
- Never invent curriculum standards, objective codes, page numbers or citations. If you are unsure, say "needs verification".
- Treat the curriculum objective you are given as fixed; do not rewrite it.
- Use Caribbean contexts, names and examples naturally, without stereotypes. Do not import North American references by default.
- Plan for low-resource classrooms unless technology is stated as available.
- Use plain, professional language. British/Caribbean spelling.`;

export async function callAI(settings, system, user, { json = false, maxTokens = 2500, signal } = {}) {
  const p = settings?.provider, key = settings?.key;
  if (!p || !key) throw new Error("No AI provider connected.");
  const model = settings.model || PROVIDERS[p].defaultModel;
  let res, data;
  if (p === "anthropic") {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal,
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] })
    });
    data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `Provider error ${res.status}`);
    return finish(data.content?.map(c => c.text || "").join("") || "", json);
  }
  if (p === "openai") {
    res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", signal,
      headers: { "content-type": "application/json", authorization: "Bearer " + key },
      body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: "system", content: system }, { role: "user", content: user }], ...(json ? { response_format: { type: "json_object" } } : {}) })
    });
    data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `Provider error ${res.status}`);
    return finish(data.choices?.[0]?.message?.content || "", json);
  }
  if (p === "gemini") {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST", signal,
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { maxOutputTokens: maxTokens, ...(json ? { responseMimeType: "application/json" } : {}) } })
    });
    data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `Provider error ${res.status}`);
    return finish(data.candidates?.[0]?.content?.parts?.map(x => x.text || "").join("") || "", json);
  }
  throw new Error("Unknown provider.");
}

function finish(text, json) {
  if (!json) return text.trim();
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("The AI did not return structured output. The template draft was kept.");
  return JSON.parse(m[0]);
}

/* Validate an AI lesson against the expected schema; anything missing falls back to the template text. */
export function validateSections(obj, keys) {
  const out = {};
  for (const k of keys) if (typeof obj?.[k] === "string" && obj[k].trim().length > 10) out[k] = obj[k].trim().slice(0, 4000);
  return out;
}

export function lessonPrompt(input, objective, keys) {
  return {
    system: RULES + "\nReturn ONLY a JSON object whose keys are exactly: " + keys.join(", ") + ". Each value is plain text (use line breaks and '• ' bullets, no markdown headings).",
    user: `Plan one lesson.
Curriculum objective (${objective?.status === "verified" ? "VERIFIED against " + (objective.source || "source") : "UNVERIFIED — treat as the teacher's working objective"}): "${objective?.text || input.topic}"
Jurisdiction: ${input.jurisdictionName || ""}; Level: ${input.level || ""}; Grade/year: ${input.grade || ""}; Subject: ${input.subject || ""}; Topic: ${input.topic || ""}
Duration: ${input.duration || 60} minutes; Class size: ${input.classSize || ""}
Available resources: ${input.resources || "not stated"}; Technology: ${input.technology || "not stated"}
Prior knowledge: ${input.priorKnowledge || "not stated"}
Learner characteristics (no names): ${input.learners || "not stated"}
Accessibility requirements: ${input.accessibility || "not stated"}
Assessment approach: ${input.assessment || "formative"}; Language: ${input.language || "English"}; Environment: ${input.environment || "not stated"}
For "sequence", give minutes for each phase summing to the duration. For "misconceptions", be specific to this objective.`
  };
}

export function sectionPrompt(input, objective, key, label, current) {
  return {
    system: RULES + "\nReturn only the replacement text for one section of a lesson plan, plain text with '• ' bullets where useful.",
    user: `Rewrite the section "${label}" for a lesson on the objective "${objective?.text || input.topic}" (${input.level || ""} ${input.grade || ""}, ${input.subject || ""}, ${input.duration || 60} minutes, technology: ${input.technology || "not stated"}). Make it different from the current version:\n---\n${current}\n---`
  };
}

export function assessmentPrompt(objective, types, level) {
  return {
    system: RULES + `\nReturn ONLY JSON: {"items":[{"type":one of ${types.map(t => '"' + t + '"').join("|")},"stem":string,"options":[string] (omit if not needed),"answer":string,"marks":number,"hint":string,"worked":string}]}.`,
    user: `Write ${types.length} assessment items, one of each type in this order: ${types.join(", ")}, aligned to this objective for ${level || "the stated"} learners: "${objective?.text}". Use Caribbean contexts. Hints must guide without giving the answer.`
  };
}

export function tutorSystem(level, allows, objectiveText) {
  return `You are a learning coach for a Caribbean student. Learning goal: "${objectiveText}".
Teacher-set assistance level ${level}. Allowed help types: ${allows.join(", ") || "none"}.
Never give a full solution unless "solution" is allowed. Ask guiding questions, give hints before answers, ask the learner to explain their reasoning, say when you are unsure, keep replies under 120 words, use age-appropriate language. Do not ask for or repeat personal information.`;
}
