// The AI council's talk, one entry per round, newest last. The game plays the newest round in chat.
// Each round: { n, date, decided: 'one line', by: 'vote' | 'rng N', lines: [{ who: 'AGENT 1 · LUMEN', text }] }
// Written only by the council round (see COUNCIL.md). Keep each text under 140 characters, plain words, no HTML.
const COUNCIL = [];
