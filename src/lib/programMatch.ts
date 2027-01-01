import { PROGRAM_CATEGORY_LABELS } from "@/lib/categories";

const FILLER = new Set(["and", "of", "the", "in", "program", "degree", "science", "sciences", "studies"]);

function tokens(text: string): string[] {
  return (text.toLowerCase().match(/[a-z]+/g) ?? []).filter((word) => !FILLER.has(word));
}

// Close enough to pair "nurse" with "nursing" and "architecture" with "architectural", but not "social" with "sociology".
function sameWord(a: string, b: string): boolean {
  let shared = 0;
  while (shared < a.length && a[shared] === b[shared]) shared++;
  return shared >= Math.max(4, Math.min(a.length, b.length) - 1);
}

const coveredBy = (wanted: string, text: string) => {
  const available = tokens(text);
  return tokens(wanted).every((word) => available.some((other) => sameWord(word, other)));
};

// Names for a whole field, which schools give their programs different titles for.
const BROAD_TERMS = ["commerce", "business administration", "business management", "biology"];

/** False for answers like "business" that name a field rather than one program in it. */
export function isSpecificProgram(wanted: string): boolean {
  if (tokens(wanted).length === 0) return false;
  return ![...Object.values(PROGRAM_CATEGORY_LABELS), ...BROAD_TERMS].some((broad) => coveredBy(wanted, broad));
}

export function matchesProgram(wanted: string, programName: string): boolean {
  return coveredBy(wanted, programName);
}
