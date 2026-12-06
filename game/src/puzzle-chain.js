// The puzzle chain that brings the ferry home: oil the lantern, reveal the
// brass key, open the tower, build the hoist, raise the bell-lamp.
const PUZZLE_STEPS = [
  "takeFlaskAndGlove",
  "lightLantern",
  "revealBrassKey",
  "openTowerDoor",
  "takeCrank",
  "takeRope",
  "buildHoist",
  "hoistLamp",
  "answerBram",
  "ringBell",
];

function puzzleStep(s) {
  const f = s.flags;
  if (!f.gloveFound) return "takeFlaskAndGlove";
  if (!f.lanternLit) return "lightLantern";
  if (!f.keyTaken) return "revealBrassKey";
  if (!f.towerOpen) return "openTowerDoor";
  if (!f.crankTaken) return "takeCrank";
  if (!f.ropeTaken) return "takeRope";
  if (!f.hoistReady) return "buildHoist";
  if (!f.lampHoisted) return "hoistLamp";
  if (f.toldTruth === null) return "answerBram";
  return "ringBell";
}

function takeFromCrates(s, hooks) {
  if (s.flags.gloveFound) return hooks.narrate(examineTextAfter(hotspotById("crates"), s));
  s.flags.gloveFound = true;
  takeItem(s, "oilFlask");
  takeItem(s, "glove");
  hooks.narrate("Lamp oil — and Bram's glove, tucked under the straw. He'll want this back.");
}

function lightLantern(s, hooks) {
  if (s.flags.lanternLit) return hooks.narrate(examineTextAfter(hotspotById("lantern"), s));
  if (!hasItem(s, "oilFlask")) return hooks.narrate(failTextFor(hotspotById("lantern"), s));
  s.flags.lanternLit = true;
  s.flags.keyRevealed = true;
  hooks.flameSound();
  hooks.narrate("Oil, wick, flame. The lantern catches — and the tide pool answers with a glint.");
}

function revealBrassKey(s, hooks) {
  if (s.flags.keyTaken) return hooks.narrate(examineTextAfter(hotspotById("tidepool"), s));
  if (!s.flags.lanternLit) return hooks.narrate(failTextFor(hotspotById("tidepool"), s));
  s.flags.keyTaken = true;
  takeItem(s, "brassKey");
  hooks.narrate("Cold water, slick rock — and a brass key, bright as a coin.");
}

function openTowerDoor(s, hooks) {
  if (s.flags.towerOpen) return hooks.narrate(examineTextAfter(hotspotById("towerdoor"), s));
  if (!hasItem(s, "brassKey")) return hooks.narrate(failTextFor(hotspotById("towerdoor"), s));
  s.flags.towerOpen = true;
  hooks.narrate("The brass key turns like it remembers the lock. Inside: a cedar cabinet.");
}

function takeCrankFromCabinet(s, hooks) {
  if (s.flags.crankTaken) return hooks.narrate(examineTextAfter(hotspotById("cabinet"), s));
  s.flags.crankTaken = true;
  takeItem(s, "crank");
  hooks.narrate("An iron crank, heavy and honest. This winds something.");
}

function takeRopeFromFerry(s, hooks) {
  if (s.flags.ropeTaken) return hooks.narrate(examineTextAfter(hotspotById("boat"), s));
  s.flags.ropeTaken = true;
  takeItem(s, "rope");
  hooks.narrate("A spare rope off the ferry. Bram won't miss one coil.");
}

function hoistLamp(s, hooks) {
  if (s.flags.lampHoisted) return hooks.narrate(examineTextAfter(hotspotById("belltower"), s));
  if (!s.flags.hoistReady) return hooks.narrate(failTextFor(hotspotById("belltower"), s));
  s.hoistAnim = { t: 0 };
  hooks.narrate("Crank, rope, and patience. The bell-lamp climbs.");
}

function finishHoistLamp(s, hooks) {
  s.flags.lampHoisted = true;
  s.hoistAnim = null;
  hooks.bellTone(1);
  sayLine(s, "climax");
}

function pullBellRope(s, hooks) {
  if (!s.flags.lampHoisted) return hooks.narrate(failTextFor(hotspotById("bellrope"), s));
  if (s.flags.toldTruth === null) {
    hooks.narrate("Bram is waiting for an answer first. Talk to him.");
    return;
  }
  s.flags.bellPulls += 1;
  hooks.bellTone(s.flags.bellPulls);
  if (s.flags.bellPulls >= 3) {
    ringBell(s, "noon", hooks);
  } else {
    hooks.narrate("The bell stirs — " + s.flags.bellPulls + " of 3 pulls. Again.");
  }
}

function ringBell(s, ending, hooks) {
  s.flags.ending = ending;
  s.endingAnim = { t: 0, kind: ending };
  hooks.bellTone(3);
  hooks.narrate(ending === "dawn" ? "Bram rings, and the harbor answers." : "Wren hauls, and the bell rings at noon.");
}

function bellTone(pulls) {
  try {
    const ctx = bellTone.ctx || (bellTone.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const t = ctx.currentTime;
    const base = 392;
    for (let i = 0; i < Math.min(pulls, 3); i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = base * (1 + i * 0.5);
      g.gain.setValueAtTime(0.12, t + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.18 + 1.1);
      o.connect(g).connect(ctx.destination);
      o.start(t + i * 0.18);
      o.stop(t + i * 0.18 + 1.2);
    }
  } catch (e) { /* sound is a guest here; silence never blocks the story */ }
}

function flameSound() {
  try {
    const ctx = bellTone.ctx || (bellTone.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(180, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.25);
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.35);
  } catch (e) { /* optional */ }
}
