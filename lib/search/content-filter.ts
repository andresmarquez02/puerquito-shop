// Filtro de contenido para adultos / NSFW.
// Aplica a la query y a los títulos de resultados para cubrir tanto input directo
// como productos que Amazon pueda devolver aunque la búsqueda fuese neutra.

const BLOCKED_PATTERNS: RegExp[] = [
  // Español
  /\bjuguet(?:e|es)\s+(?:sexual(?:es)?|er[oó]tic(?:o|os|a|as))\b/i,
  /\bconsolador(?:es)?\b/i,
  /\bvibrador(?:es)?\b/i,
  /\bmasturbador(?:es)?\b/i,
  /\bpene(?:s)?\s+(?:de\s+goma|artificial)/i,
  /\banillo(?:s)?\s+vibrador/i,
  /\bl[uú]brican(?:te|tes)\s+(?:[ií]ntim(?:o|a|os|as)|sexual(?:es)?)/i,
  /\bjuguet(?:e|es)\s+[ií]ntim(?:o|os|a|as)\b/i,
  /\bporno(?:graf[ií]a)?\b/i,
  /\bpornogr[aá]fic(?:o|a|os|as)\b/i,
  /\berotic(?:o|a|os|as)\b/i,
  /\bl[ií]ngerie\b/i,
  /\bsex(?:uales?|shop|toy|toys)\b/i,
  /\btanga(?:s)?\s+(?:sexy|erotic)/i,
  /\bdisfraz(?:es)?\s+sexy/i,
  /\bbdsm\b/i,
  /\bfetich(?:e|ismo|ista)\b/i,
  // Inglés
  /\bsex\s*(?:toy|toys|doll|dolls|shop|aid|aids|machine)\b/i,
  /\badult\s+(?:toy|toys|novelt(?:y|ies)|product(?:s)?)\b/i,
  /\bdildo(?:s|es)?\b/i,
  /\bvibrator(?:s)?\b/i,
  /\bmasturbator(?:s)?\b/i,
  /\bstrap[-\s]?on\b/i,
  /\bbutt\s*plug/i,
  /\banal\s+(?:beads|plug|toy)/i,
  /\bcock\s*(?:ring|sleeve)/i,
  /\bpenis\s+(?:pump|ring|sleeve|extender)/i,
  /\bfleshlight\b/i,
  /\bonahole\b/i,
  /\bsexy\s+lingerie\b/i,
  /\bbondage\b/i,
  /\bkink(?:y|ier|iest)?\b/i,
  /\bnsfw\b/i,
  /\bporn(?:o|ography|hub|star)?\b/i,
  /\bxxx\b/i,
  /\bhentai\b/i,
  /\bnude(?:s)?\b/i,
  /\bhookup\b/i,
  /\bcondom(?:s)?\b/i,
  /\blubricant(?:s)?\b/i,
];

export function isBlockedQuery(query: string): boolean {
  const q = query.trim();
  if (!q) return false;
  return BLOCKED_PATTERNS.some((rx) => rx.test(q));
}

export function isBlockedText(text: string): boolean {
  if (!text) return false;
  return BLOCKED_PATTERNS.some((rx) => rx.test(text));
}

export const BLOCKED_MESSAGE =
  'Tu búsqueda contiene términos que no permitimos. Puerquito Shop no comercializa productos para adultos.';
