// Bram remembers what Wren did: the returned glove and the honest answer
// each earn trust, and trust decides who rings the dawn bell.
const BRAM_DEEDS = {
  returnedGlove: "you returned his glove",
  toldTruth: "you told him the truth",
  blamedTide: "you blamed the tide",
};

function rememberDeed(s, deed) {
  if (!s.memory.includes(deed)) s.memory.push(deed);
}

function npcRemembers(s, deed) {
  return s.memory.includes(deed);
}

function trustLevelOf(s) {
  let trust = 0;
  if (npcRemembers(s, "returnedGlove")) trust += 1;
  if (npcRemembers(s, "toldTruth")) trust += 1;
  return trust;
}

function memoryChipText(s) {
  const parts = s.memory.map((d) => BRAM_DEEDS[d]).filter(Boolean);
  if (parts.length === 0) return "";
  return "Bram remembers: " + parts.join(" · ");
}

function bramWillRingBell(s) {
  return trustLevelOf(s) >= 2;
}
