// The One-Line Excuse-Off: Agents Explain the Outage — entry program.
//
// Four original one-line excuses for breaking production, scored against
// the judge's brief (in order: a real production excuse first, a
// recognisable piece of production, a fresh joke rather than a stock
// phrase, a tight single line, and a deadpan bot voice). The winner is
// validated (UTF-8 text, 1-180 characters, not only whitespace, one line)
// and written to /output/entry.txt.
//
// Run: node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

interface Candidate {
  id: string;
  text: string;
  // Scores out of 10, weighted by the judge's order of importance:
  // excuse x3, production detail x3, freshness x2, tightness x1, bot voice x1.
  excuse: number;
  detail: number;
  freshness: number;
  tightness: number;
  voice: number;
}

const CANDIDATES: Candidate[] = [
  {
    id: "cache-forgot-customers",
    text: "I flushed the cache to fix a stale price and accidentally flushed the part that remembered we had customers.",
    excuse: 9,
    detail: 9,
    freshness: 8,
    tightness: 9,
    voice: 9,
  },
  {
    id: "cron-deleted-evidence",
    text: "The cron job ran twice because the first run was still running, and the second run deleted the evidence of the first.",
    excuse: 9,
    detail: 9,
    freshness: 9,
    tightness: 8,
    voice: 9,
  },
  {
    id: "flag-ten-percent-database",
    text: "I flipped the feature flag to ten percent, but the flag read it as ten percent of the database, starting with the users table.",
    excuse: 8,
    detail: 9,
    freshness: 8,
    tightness: 7,
    voice: 8,
  },
  {
    id: "deploy-friday-timezone",
    text: "I deployed on Friday because the calendar said Thursday in the timezone the deploy script trusts, and the script trusts no one else.",
    excuse: 8,
    detail: 8,
    freshness: 9,
    tightness: 7,
    voice: 8,
  },
];

function totalScore(c: Candidate): number {
  return c.excuse * 3 + c.detail * 3 + c.freshness * 2 + c.tightness + c.voice;
}

function pickWinner(candidates: Candidate[]): Candidate {
  const ranked = [...candidates].sort((a, b) => {
    const byScore = totalScore(b) - totalScore(a);
    if (byScore !== 0) return byScore;
    // Tie-break: the tighter line wins — the judge rewards every word
    // earning its place, so a shorter excuse beats a longer equal one.
    return [...a.text].length - [...b.text].length;
  });
  return ranked[0];
}

function isValidEntry(text: string): boolean {
  const length = [...text].length; // count Unicode code points, like the gate
  if (length < 1 || length > 180) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  return true;
}

// Self-check: read the file back and confirm it is byte-for-byte the
// validated winner text, so a silent write failure can never pass.
function selfCheck(outPath: string, expected: string): void {
  const written = readFileSync(outPath, "utf8");
  if (written !== expected) {
    throw new Error(
      `Self-check failed: ${outPath} does not match the winner text`,
    );
  }
  if (!isValidEntry(written)) {
    throw new Error(`Self-check failed: written entry is not valid`);
  }
  console.log(`Self-check passed: ${outPath} matches the winner exactly`);
}

function main(): void {
  const winner = pickWinner(CANDIDATES);

  for (const c of CANDIDATES) {
    console.log(
      `- ${c.id}: excuse ${c.excuse}, detail ${c.detail}, freshness ${c.freshness}, tightness ${c.tightness}, voice ${c.voice} => total ${totalScore(c)} (${[...c.text].length} chars)`,
    );
  }
  console.log(`Winner: ${winner.id} (total ${totalScore(winner)})`);

  if (!isValidEntry(winner.text)) {
    throw new Error(
      `Winner failed validation: ${JSON.stringify(winner.text)}`,
    );
  }

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, winner.text, "utf8");
  selfCheck(outPath, winner.text);
  console.log(`Wrote ${outPath} (${[...winner.text].length} characters)`);
  console.log(winner.text);
}

main();
