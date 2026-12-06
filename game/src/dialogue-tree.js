// Bram's dialogue tree: the greeting, the mid-game hint once the lantern
// burns, and the climax choice that decides which ending the ferry gets.
const dialogueTreeBram = {
  greeting: {
    speaker: "BRAM",
    line: "Wren. Dusk tide's gone and the lamp's cold. Dawn ferry sails 06:12 — if she can see the bell-lamp.",
    choices: [
      { id: "glove", text: "Found your glove in the crates.", when: "gloveFoundNotReturned" },
      { id: "lamp", text: "How do I light the bell-lamp?", when: "always" },
      { id: "leave", text: "I'll get to work.", when: "always" },
    ],
  },
  lampHint: {
    speaker: "BRAM",
    line: "Oil the harbor lantern first — crates by the ferry. Light shows what the dark hides. Then the tower. The crank's in the cedar cabinet, behind a brass lock.",
    choices: [{ id: "leave", text: "Oil, light, key, crank. Got it.", when: "always" }],
  },
  gloveThanks: {
    speaker: "BRAM",
    line: "My glove! Forty years these hands hauled rope, and the cold still bites. You remembered an old man's hands, Wren. I won't forget it.",
    choices: [{ id: "leave", text: "Keep them warm, Bram.", when: "always" }],
  },
  midHint: {
    speaker: "BRAM",
    line: "You lit the lamp, Wren. The key's in the tide pool — mind the slick rock.",
    choices: [{ id: "leave", text: "The tide pool. Right.", when: "always" }],
  },
  climax: {
    speaker: "BRAM",
    line: "Lamp's up. Now — why was the dusk tide missed?",
    choices: [
      { id: "truth", text: "Tell the truth: I missed the tide", when: "always" },
      { id: "blame", text: "Blame the late tide", when: "always" },
    ],
  },
  truthDawn: {
    speaker: "BRAM",
    line: "Missed it, did you. Honest words. And you brought my glove back before I asked. Hold the lantern high, Wren — I'll ring her home myself.",
    choices: [{ id: "ring", text: "Ring the bell, Bram.", when: "always" }],
  },
  truthNoon: {
    speaker: "BRAM",
    line: "Truth's a start, keeper. But my bare hand can't haul in this cold — you never did find my glove. The rope's yours. Three good pulls.",
    choices: [{ id: "leave", text: "Then I'll pull.", when: "always" }],
  },
  blameNoon: {
    speaker: "BRAM",
    line: "The tide was late, was it. Tides keep their own hours, Wren — keepers keep theirs. Then haul it yourself, keeper. Three good pulls.",
    choices: [{ id: "leave", text: "Fine. Watch me.", when: "always" }],
  },
  afterEnding: {
    speaker: "BRAM",
    line: "She burned, Wren. That's what the board will say. Ferry's home either way — some mornings just ask more of us.",
    choices: [{ id: "leave", text: "Same time tomorrow, Bram.", when: "always" }],
  },
};

function choiceVisible(choice, s) {
  if (choice.when === "gloveFoundNotReturned") return s.flags.gloveFound && !s.flags.gloveReturned;
  return true;
}

function sayLine(s, nodeId) {
  const node = dialogueTreeBram[nodeId];
  if (!node) return;
  s.dialogue = { nodeId, speaker: node.speaker, line: node.line, shown: 0, focusChoice: 0 };
  s.dialogueOpen = true;
}

function openBramTalk(s) {
  const f = s.flags;
  if (f.ending) return sayLine(s, "afterEnding");
  if (f.lampHoisted && f.toldTruth === null) return sayLine(s, "climax");
  if (f.lanternLit && !f.keyTaken) return sayLine(s, "midHint");
  return sayLine(s, "greeting");
}

function visibleChoices(s) {
  if (!s.dialogue) return [];
  const node = dialogueTreeBram[s.dialogue.nodeId];
  if (!node) return [];
  return node.choices.filter((c) => choiceVisible(c, s));
}

function chooseReply(s, choiceId, hooks) {
  const nodeId = s.dialogue ? s.dialogue.nodeId : "";
  if (nodeId === "greeting" && choiceId === "glove") {
    hooks.returnGlove();
    return sayLine(s, "gloveThanks");
  }
  if (nodeId === "greeting" && choiceId === "lamp") return sayLine(s, "lampHint");
  if (nodeId === "climax" && choiceId === "truth") {
    s.flags.toldTruth = true;
    rememberDeed(s, "toldTruth");
    return sayLine(s, trustLevelOf(s) >= 2 ? "truthDawn" : "truthNoon");
  }
  if (nodeId === "climax" && choiceId === "blame") {
    s.flags.toldTruth = false;
    rememberDeed(s, "blamedTide");
    return sayLine(s, "blameNoon");
  }
  if (nodeId === "truthDawn" && choiceId === "ring") {
    s.dialogueOpen = false;
    s.dialogue = null;
    hooks.ringDawnBell();
    return;
  }
  s.dialogueOpen = false;
  s.dialogue = null;
}

function closeDialogueWithoutChoosing(s) {
  s.dialogueOpen = false;
  s.dialogue = null;
}
