// Wren's pockets: six harbor objects, one honest combination (crank and
// rope make the hoist), and a story reason for every wrong pairing.
const ITEMS = {
  oilFlask: { id: "oilFlask", name: "oil flask", short: "oil flask" },
  glove: { id: "glove", name: "Bram's glove", short: "glove" },
  brassKey: { id: "brassKey", name: "brass key", short: "brass key" },
  crank: { id: "crank", name: "iron crank", short: "crank" },
  rope: { id: "rope", name: "rope", short: "rope" },
  hoist: { id: "hoist", name: "hoist", short: "hoist" },
};

const COMBINE_REFUSALS = {
  "oilFlask+rope": "Oily rope. Worse rope.",
  "brassKey+rope": "The key won't tie anything.",
  "crank+oilFlask": "Oil on the crank. Slippery, useless.",
  "brassKey+oilFlask": "Oiling the key helps no lock here.",
  "glove+oilFlask": "Bram's glove, soaked in oil. He'd never forgive me.",
  "crank+glove": "The glove won't turn the crank. Hands do that.",
  "brassKey+glove": "A key in a glove is just a lost key.",
  "glove+rope": "The glove makes a poor knot.",
  "brassKey+crank": "The key doesn't fit the crank. Different iron, different job.",
  "hoist+oilFlask": "The hoist is built. Oil belongs in the lantern.",
  "brassKey+hoist": "The hoist has no lock. The tower door did.",
  "glove+hoist": "Bram's glove is for Bram's hand, not the hoist.",
};

function hasItem(s, id) {
  return s.inventory.includes(id);
}

function takeItem(s, id) {
  if (!s.inventory.includes(id)) s.inventory.push(id);
}

function dropItem(s, id) {
  s.inventory = s.inventory.filter((x) => x !== id);
  if (s.selectedItem === id) s.selectedItem = null;
}

function combineKey(a, b) {
  return [a, b].sort().join("+");
}

function combineItems(s, a, b, hooks) {
  if (a === b) return hooks.narrate("One " + ITEMS[a].short + " is enough.");
  const key = combineKey(a, b);
  if (key === "crank+rope") {
    dropItem(s, "crank");
    dropItem(s, "rope");
    takeItem(s, "hoist");
    s.flags.hoistReady = true;
    s.combinePanel = { a: "crank", b: "rope", result: "hoist", t: 0 };
    hooks.narrate("Crank and rope, wound true. A hoist. Now the lamp can climb.");
    return;
  }
  hooks.narrate(COMBINE_REFUSALS[key] || "Those two have nothing to say to each other.");
}

function useItemOn(s, itemId, h, hooks) {
  const f = s.flags;
  if (itemId === "oilFlask" && h.id === "lantern") return lightLantern(s, hooks);
  if (itemId === "brassKey" && h.id === "towerdoor") return openTowerDoor(s, hooks);
  if (itemId === "hoist" && h.id === "belltower") return hoistLamp(s, hooks);
  if (itemId === "glove" && h.id === "bram") return hooks.returnGlove();
  if (itemId === "oilFlask" && h.id === "tidepool") return hooks.narrate("Oil on black water. The pool stays dark; the lantern is the answer.");
  if (itemId === "brassKey" && h.id === "belltower") return hooks.narrate("No keyhole on the bell. The tower door had the lock.");
  if (itemId === "rope" && h.id === "belltower") return hooks.narrate("Rope alone won't lift it. It needs a crank to wind on.");
  if (itemId === "crank" && h.id === "belltower") return hooks.narrate("A crank with nothing to wind. It needs rope.");
  if (itemId === "oilFlask" && h.id === "belltower") return hooks.narrate("The bell-lamp is lit by being raised, not oiled. Hoist it.");
  hooks.narrate("The " + ITEMS[itemId].short + " has no work at the " + h.name + ".");
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const u = size / 72;
  ctx.scale(u, u);
  ctx.lineWidth = 3;
  if (id === "oilFlask") {
    ctx.fillStyle = "#c97b2d";
    ctx.strokeStyle = "#3a2410";
    ctx.beginPath();
    ctx.moveTo(-10, -26); ctx.lineTo(10, -26); ctx.lineTo(16, -8); ctx.lineTo(20, 24); ctx.lineTo(-20, 24); ctx.lineTo(-16, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e8a34c";
    ctx.fillRect(-14, 2, 28, 16);
    ctx.fillStyle = "#5a3a1a";
    ctx.fillRect(-7, -34, 14, 9);
  } else if (id === "glove") {
    ctx.fillStyle = "#7a4a2b";
    ctx.strokeStyle = "#2e1a0c";
    ctx.beginPath();
    ctx.moveTo(-16, 26); ctx.lineTo(-16, -6); ctx.quadraticCurveTo(-16, -22, -6, -22);
    ctx.lineTo(-4, -30); ctx.quadraticCurveTo(2, -34, 4, -26); ctx.lineTo(6, -14);
    ctx.quadraticCurveTo(14, -18, 16, -8); ctx.lineTo(18, 10); ctx.lineTo(12, 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#96613a";
    ctx.fillRect(-16, 16, 34, 8);
  } else if (id === "brassKey") {
    ctx.strokeStyle = "#d9a441";
    ctx.fillStyle = "#d9a441";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-14, -8, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 22); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(16, 14); ctx.lineTo(26, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 20); ctx.lineTo(30, 16); ctx.stroke();
  } else if (id === "crank") {
    ctx.strokeStyle = "#9aa3b5";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-22, 18); ctx.lineTo(2, -6); ctx.lineTo(18, -6); ctx.lineTo(18, -22); ctx.stroke();
    ctx.fillStyle = "#6b4a2b";
    ctx.fillRect(11, -30, 14, 12);
    ctx.fillStyle = "#565f73";
    ctx.beginPath(); ctx.arc(-22, 18, 8, 0, Math.PI * 2); ctx.fill();
  } else if (id === "rope") {
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 8 - i * 9, 24 - i * 4, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(20, 6); ctx.quadraticCurveTo(30, 16, 24, 28); ctx.stroke();
  } else if (id === "hoist") {
    ctx.strokeStyle = "#9aa3b5";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-24, 20); ctx.lineTo(0, -4); ctx.lineTo(16, -4); ctx.lineTo(16, -18); ctx.stroke();
    ctx.fillStyle = "#6b4a2b";
    ctx.fillRect(9, -26, 14, 11);
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-16, 12, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(8, -2); ctx.stroke();
  }
  ctx.restore();
}
