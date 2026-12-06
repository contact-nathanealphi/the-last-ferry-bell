// The seven harbor hotspots and the verbs they answer with: what the cursor
// promises, what Wren says when she looks, and where she stands to act.
const HOTSPOTS = [
  { id: "crates", name: "supply crates", x: 150, y: 470, w: 190, h: 120, standX: 300, badge: "hand", bx: 245, by: 452 },
  { id: "lantern", name: "lantern post", x: 300, y: 240, w: 90, h: 360, standX: 300, badge: "flame", bx: 345, by: 332 },
  { id: "tidepool", name: "tide pool", x: 265, y: 561, w: 280, h: 88, standX: 330, badge: "eye", bx: 405, by: 583 },
  { id: "boat", name: "Bram's ferry", x: 40, y: 320, w: 260, h: 170, standX: 240, badge: "hand", bx: 170, by: 348 },
  { id: "towerdoor", name: "tower door", x: 1030, y: 480, w: 110, h: 140, standX: 990, badge: "key", bx: 1085, by: 505 },
  { id: "belltower", name: "bell tower", x: 1000, y: 60, w: 190, h: 420, standX: 1010, badge: "bell", bx: 1090, by: 152 },
  { id: "notice", name: "notice board", x: 57, y: 358, w: 126, h: 100, standX: 150, badge: "eye", bx: 120, by: 340 },
  { id: "bram", name: "Bram", x: 252, y: 370, w: 80, h: 230, standX: 385, badge: "talk", bx: 262, by: 348 },
  { id: "cabinet", name: "cedar cabinet", x: 1050, y: 470, w: 90, h: 120, standX: 990, badge: "hand", bx: 1095, by: 522 },
  { id: "bellrope", name: "bell rope", x: 955, y: 380, w: 60, h: 240, standX: 940, badge: "hand", bx: 982, by: 372 },
  { id: "gull", name: "gull", x: 315, y: 205, w: 80, h: 60, standX: 300, badge: "eye", bx: 352, by: 190 },
];

function hotspotById(id) {
  for (const h of HOTSPOTS) if (h.id === id) return h;
  return null;
}

function hotspotVisible(h, s) {
  if (h.id === "cabinet") return s.flags.towerOpen && !s.flags.crankTaken;
  if (h.id === "bellrope") return s.flags.lampHoisted && !s.flags.ending;
  if (h.id === "gull") return true;
  return true;
}

function hotspotProductive(h, s) {
  const f = s.flags;
  switch (h.id) {
    case "crates": return !f.gloveFound;
    case "lantern": return true;
    case "tidepool": return f.lanternLit && !f.keyTaken;
    case "boat": return !f.ropeTaken;
    case "towerdoor": return !f.towerOpen;
    case "belltower": return f.hoistReady && !f.lampHoisted;
    case "notice": return false;
    case "bram": return (f.gloveFound && !f.gloveReturned) || (f.lampHoisted && f.toldTruth === null);
    case "cabinet": return f.towerOpen && !f.crankTaken;
    case "bellrope": return f.lampHoisted && !f.ending;
    case "gull": return false;
  }
  return false;
}

function verbLabelFor(h, s) {
  const f = s.flags;
  if (s.selectedItem) {
    const item = ITEMS[s.selectedItem];
    if (item) return "Use " + item.short + " on " + h.name;
  }
  switch (h.id) {
    case "crates": return f.gloveFound ? "Look at supply crates" : "Take from supply crates";
    case "lantern": return f.lanternLit ? "Look at lantern post" : "Use oil flask on lantern post";
    case "tidepool":
      if (f.lanternLit && !f.keyTaken) return "Take brass key";
      return "Look at tide pool";
    case "boat": return f.ropeTaken ? "Look at Bram's ferry" : "Take rope from ferry";
    case "towerdoor": return f.towerOpen ? "Look at tower door" : "Open tower door";
    case "belltower": return f.hoistReady && !f.lampHoisted ? "Use hoist on bell tower" : "Look at bell tower";
    case "notice": return "Read notice board";
    case "bram": return "Talk to Bram";
    case "cabinet": return "Take crank from cabinet";
    case "bellrope": return "Pull bell rope";
    case "gull": return "Look at gull";
  }
  return "Look at " + h.name;
}

function hoverChipFor(h, s) {
  const f = s.flags;
  switch (h.id) {
    case "tidepool": return f.lanternLit && !f.keyTaken ? "tide pool — something glints" : "tide pool";
    case "lantern": return f.lanternLit ? "lantern post — lit" : "lantern post — cold and dry";
    case "towerdoor": return f.towerOpen ? "tower door — open" : "tower door — locked";
    case "belltower": return s.hoistAnim ? "bell tower — lamp rising" : (f.lampHoisted ? "bell tower — lamp raised" : "bell tower — lamp hangs low");
    case "crates": return f.gloveFound ? "supply crates" : "supply crates — lamp oil";
    case "boat": return f.ropeTaken ? "Bram's ferry" : "Bram's ferry — a spare rope";
    case "notice": return "notice board";
    case "bram": return "Bram — ferry keeper";
    case "cabinet": return "cedar cabinet";
    case "bellrope": return "bell rope — pull " + (3 - f.bellPulls) + " more";
    case "gull": return "gull";
  }
  return h.name;
}

function examineTextBefore(h, s) {
  switch (h.id) {
    case "crates": return "Supply crates. Stamped: LAMP OIL.";
    case "lantern": return "The harbor lantern, cold and dry.";
    case "tidepool": return "Black water, smelling of iron.";
    case "boat": return "Bram's ferry, ropes coiled, waiting.";
    case "towerdoor": return "Locked. The keyhole is brass, worn bright.";
    case "belltower": return "The bell-lamp hangs low and dark.";
    case "notice": return "FERRY — dawn sailing 06:12. Lamp must burn.";
    case "gull": return "A gull, judging me.";
    case "cabinet": return "A cedar cabinet, smelling of cedar and iron.";
    case "bellrope": return "The bell rope. Three good pulls ring it true.";
    case "bram": return "Bram. Forty years on this dock.";
  }
  return "";
}

function examineTextAfter(h, s) {
  const f = s.flags;
  switch (h.id) {
    case "crates": return "Straw, manifests, and the smell of oil.";
    case "lantern": return "Lit. The whole dock breathes again.";
    case "tidepool": return f.keyTaken ? "Just crabs and the moon's reflection now." : "Something brass glints under the ripple.";
    case "boat": return "One rope short, but she'll manage.";
    case "towerdoor": return "Open. The cabinet inside smells of cedar.";
    case "belltower": return "Raised and burning. The ferry will see it.";
    case "notice": return f.ending ? "FERRY — dawn sailing 06:12. Under it, in pencil: She burned. — B." : "FERRY — dawn sailing 06:12. Lamp must burn.";
    case "gull": return "The gull approves of the light, apparently.";
    case "cabinet": return "Empty now, cedar-sweet.";
    case "bellrope": return "The bell rope. Three good pulls ring it true.";
    case "bram": return "Bram. Forty years on this dock.";
  }
  return "";
}

function examineTextFor(h, s) {
  const f = s.flags;
  const after =
    (h.id === "crates" && f.gloveFound) ||
    (h.id === "lantern" && f.lanternLit) ||
    (h.id === "tidepool" && f.lanternLit) ||
    (h.id === "boat" && f.ropeTaken) ||
    (h.id === "towerdoor" && f.towerOpen) ||
    (h.id === "belltower" && f.lampHoisted) ||
    (h.id === "notice" && f.ending) ||
    (h.id === "gull" && f.lanternLit) ||
    (h.id === "cabinet" && f.crankTaken);
  return after ? examineTextAfter(h, s) : examineTextBefore(h, s);
}

function failTextFor(h, s) {
  const f = s.flags;
  switch (h.id) {
    case "lantern": return "Dry as bone. It needs oil — the crates, maybe.";
    case "tidepool": return "Black water. I can't see a thing in there.";
    case "towerdoor": return "Locked tight. The keyhole is brass — a brass key, somewhere wet and dark.";
    case "belltower": return "The lamp hangs too low. I need a way to hoist it — a crank and rope, maybe.";
    case "cabinet": return "The cabinet is inside the tower. The door first.";
    case "bellrope": return "The lamp isn't raised yet. The rope can wait.";
  }
  return examineTextFor(h, s);
}
