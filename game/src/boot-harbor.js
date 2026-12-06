// Boot the harbor: game state, the render loop, mouse and keyboard input,
// dialogue and inventory panels, and the four screenshot states.
function freshFlags() {
  return {
    gloveFound: false, gloveReturned: false, lanternLit: false,
    keyRevealed: false, keyTaken: false, towerOpen: false,
    crankTaken: false, ropeTaken: false, hoistReady: false,
    lampHoisted: false, toldTruth: null, bellPulls: 0, ending: null,
  };
}

function freshHarborState() {
  return {
    flags: freshFlags(),
    inventory: [],
    memory: [],
    wren: { x: 470, y: 620, facing: 1, targetX: null },
    selectedItem: null,
    hoverHotspot: null,
    focusIndex: -1,
    mouse: { x: 640, y: 360, inside: false },
    dialogue: null,
    dialogueOpen: false,
    narration: "",
    narrationUntil: 0,
    pendingAction: null,
    hoistAnim: null,
    endingAnim: null,
    combinePanel: null,
    epilogueOpen: false,
    titleOpen: true,
    runHeld: false,
    shotMode: null,
    time: 0,
  };
}

const hooks = {
  narrate(text) {
    state.narration = text;
    state.narrationUntil = state.time + 6;
  },
  returnGlove() {
    if (state.flags.gloveReturned) return hooks.narrate("Bram flexes his gloved hand. \"Warm as June.\"");
    if (!hasItem(state, "glove")) return hooks.narrate("Bram rubs his bare hands together. \"Lost my glove somewhere. Crates, maybe.\"");
    dropItem(state, "glove");
    state.flags.gloveReturned = true;
    rememberDeed(state, "returnedGlove");
    sayLine(state, "gloveThanks");
    saveHarborState(state);
  },
  ringDawnBell() {
    ringBell(state, "dawn", hooks);
  },
  bellTone, flameSound,
};

let state = freshHarborState();
let canvas, ctx;

function focusableHotspots() {
  return HOTSPOTS.filter((h) => hotspotVisible(h, state));
}

function cycleHotspotWithTab(dir) {
  const list = focusableHotspots();
  if (list.length === 0) return;
  if (state.dialogueOpen) {
    const choices = visibleChoices(state);
    if (choices.length > 0) {
      state.dialogue.focusChoice = (state.dialogue.focusChoice + dir + choices.length) % choices.length;
    }
    return;
  }
  state.focusIndex = (state.focusIndex + dir + list.length) % list.length;
  state.hoverHotspot = list[state.focusIndex];
}

function activateFocusedHotspot() {
  if (state.titleOpen) {
    state.titleOpen = false;
    return;
  }
  if (state.epilogueOpen) {
    state.epilogueOpen = false;
    return;
  }
  if (state.dialogueOpen) {
    const choices = visibleChoices(state);
    const c = choices[state.dialogue.focusChoice] || choices[0];
    if (c) {
      chooseReply(state, c.id, hooks);
      saveHarborState(state);
    }
    return;
  }
  const list = focusableHotspots();
  const h = list[state.focusIndex] || state.hoverHotspot;
  if (h) beginHotspotAction(h);
}

function walkWithArrowKeys(dir, dt) {
  const w = state.wren;
  w.x = Math.max(90, Math.min(1190, w.x + dir * 300 * dt));
  w.facing = dir;
  w.targetX = null;
  state.pendingAction = null;
}

function beginHotspotAction(h) {
  state.pendingAction = h.id;
  state.wren.targetX = h.standX;
  state.wren.facing = h.standX >= state.wren.x ? 1 : -1;
  if (Math.abs(state.wren.x - h.standX) <= 6) runPendingAction();
}

function runPendingAction() {
  const id = state.pendingAction;
  if (!id) return;
  state.pendingAction = null;
  state.wren.targetX = null;
  const h = hotspotById(id);
  if (!h) return;
  state.wren.facing = h.x + h.w / 2 >= state.wren.x ? 1 : -1;
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.selectedItem = null;
    useItemOn(state, item, h, hooks);
    saveHarborState(state);
    return;
  }
  switch (h.id) {
    case "crates": takeFromCrates(state, hooks); break;
    case "lantern": lightLantern(state, hooks); break;
    case "tidepool": revealBrassKey(state, hooks); break;
    case "boat": takeRopeFromFerry(state, hooks); break;
    case "towerdoor": openTowerDoor(state, hooks); break;
    case "belltower": hoistLamp(state, hooks); break;
    case "notice": hooks.narrate(examineTextFor(h, state)); break;
    case "bram": openBramTalk(state); break;
    case "cabinet": takeCrankFromCabinet(state, hooks); break;
    case "bellrope": pullBellRope(state, hooks); break;
    case "gull": hooks.narrate(examineTextFor(h, state)); break;
  }
  saveHarborState(state);
}

function hotspotAt(x, y) {
  let best = null;
  let bestArea = Infinity;
  for (const h of HOTSPOTS) {
    if (!hotspotVisible(h, state)) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      const area = h.w * h.h;
      if (area < bestArea) {
        bestArea = area;
        best = h;
      }
    }
  }
  return best;
}

function inventorySlotAt(x, y) {
  const layout = inventoryLayout();
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = layout.x + i * (layout.slot + layout.gap);
    if (x >= sx && x <= sx + layout.slot && y >= layout.y && y <= layout.y + layout.slot) return i;
  }
  return -1;
}

function inventoryLayout() {
  return { x: 560, y: 611, slot: 72, gap: 14 };
}

function dialogueChoiceAt(x, y) {
  if (!state.dialogueOpen) return -1;
  const choices = visibleChoices(state);
  for (let i = 0; i < choices.length; i++) {
    const r = choiceRect(i, choices.length);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function choiceRect(i, count) {
  const panel = dialoguePanelRect();
  const w = Math.min(430, (panel.w - 60 - (count - 1) * 16) / count);
  const totalW = w * count + (count - 1) * 16;
  const x = panel.x + (panel.w - totalW) / 2 + i * (w + 16);
  return { x, y: panel.y + panel.h - 62, w, h: 48 };
}

function dialoguePanelRect() {
  const climax = state.dialogue && (state.dialogue.nodeId === "climax" || state.dialogue.nodeId === "truthDawn" || state.dialogue.nodeId === "truthNoon" || state.dialogue.nodeId === "blameNoon");
  return climax ? { x: 340, y: 400, w: 900, h: 210 } : { x: 575, y: 400, w: 470, h: 210 };
}

function onCanvasClick(x, y) {
  if (state.titleOpen) {
    state.titleOpen = false;
    return;
  }
  if (state.epilogueOpen) {
    if (x >= 530 && x <= 830 && y >= 302 && y <= 352) state.epilogueOpen = false;
    return;
  }
  if (state.combinePanel) {
    state.combinePanel = null;
    return;
  }
  if (state.dialogueOpen) {
    const ci = dialogueChoiceAt(x, y);
    if (ci >= 0) {
      const choices = visibleChoices(state);
      state.dialogue.focusChoice = ci;
      chooseReply(state, choices[ci].id, hooks);
      saveHarborState(state);
    } else if (state.dialogue.shown < state.dialogue.line.length) {
      state.dialogue.shown = state.dialogue.line.length;
    }
    return;
  }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const id = state.inventory[slot];
    if (state.selectedItem && state.selectedItem !== id) {
      const a = state.selectedItem;
      state.selectedItem = null;
      combineItems(state, a, id, hooks);
      saveHarborState(state);
    } else {
      state.selectedItem = state.selectedItem === id ? null : id;
    }
    return;
  }
  const h = hotspotAt(x, y);
  if (h) {
    beginHotspotAction(h);
    return;
  }
  state.selectedItem = null;
  state.wren.targetX = Math.max(90, Math.min(1190, x));
  state.pendingAction = null;
}

function onKeyDown(e) {
  const k = e.key;
  if (k === "Tab") {
    e.preventDefault();
    cycleHotspotWithTab(e.shiftKey ? -1 : 1);
  } else if (k === "Enter" || k === " ") {
    e.preventDefault();
    activateFocusedHotspot();
  } else if (k === "Escape") {
    if (state.dialogueOpen) closeDialogueWithoutChoosing(state);
    else if (state.epilogueOpen) state.epilogueOpen = false;
    else if (state.combinePanel) state.combinePanel = null;
    else state.selectedItem = null;
  } else if (k === "ArrowLeft") {
    state.keys.left = true;
  } else if (k === "ArrowRight") {
    state.keys.right = true;
  } else if (k >= "1" && k <= "6") {
    const idx = Number(k) - 1;
    if (state.inventory[idx]) {
      const id = state.inventory[idx];
      if (state.selectedItem && state.selectedItem !== id) {
        const a = state.selectedItem;
        state.selectedItem = null;
        combineItems(state, a, id, hooks);
        saveHarborState(state);
      } else {
        state.selectedItem = state.selectedItem === id ? null : id;
      }
    }
  } else if (k === "Shift") {
    state.runHeld = true;
  }
}

function onKeyUp(e) {
  if (e.key === "ArrowLeft") state.keys.left = false;
  if (e.key === "ArrowRight") state.keys.right = false;
  if (e.key === "Shift") state.runHeld = false;
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawPanel(x, y, w, h, fill) {
  ctx.fillStyle = fill || "rgba(27,35,64,0.92)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = "#f2d492";
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawTitle(ctx, s) {
  ctx.fillStyle = "rgba(10,12,30,0.55)";
  ctx.fillRect(0, 0, 1280, 720);
  drawPanel(290, 150, 700, 400, "rgba(27,35,64,0.96)");
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2d492";
  ctx.font = "bold 58px Georgia, serif";
  ctx.fillText("THE LAST", 640, 238);
  ctx.fillText("FERRY BELL", 640, 302);
  ctx.font = "26px Georgia, serif";
  ctx.fillStyle = "#e8e4da";
  ctx.fillText("The dusk tide was missed. The bell-lamp is cold.", 640, 352);
  ctx.fillText("Light the harbor, raise the lamp, bring the ferry home.", 640, 388);
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillStyle = "#f7c873";
  ctx.fillText("Click or Tab to explore · Enter to use", 640, 448);
  ctx.font = "22px Georgia, serif";
  ctx.fillStyle = "#e8e4da";
  ctx.fillText("Click anywhere to begin", 640, 508);
  ctx.textAlign = "left";
}

function drawDialogue(ctx, s) {
  if (!s.dialogueOpen || !s.dialogue) return;
  const panel = dialoguePanelRect();
  drawPanel(panel.x, panel.y, panel.w, panel.h);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f7c873";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText(s.dialogue.speaker, panel.x + 32, panel.y + 40);
  const shownText = s.dialogue.line.slice(0, Math.floor(s.dialogue.shown));
  const lines = wrapText(shownText, panel.w - 64, "26px Georgia, serif");
  ctx.fillStyle = "#f7e8c0";
  ctx.font = "26px Georgia, serif";
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, panel.x + 32, panel.y + 80 + i * 34);
  });
  const chip = memoryChipText(s);
  if (chip && (s.dialogue.nodeId === "climax" || s.dialogue.nodeId === "truthDawn")) {
    ctx.font = "24px Georgia, serif";
    const w = ctx.measureText(chip).width + 36;
    ctx.fillStyle = "#8c4a3a";
    ctx.beginPath();
    ctx.roundRect(panel.x + 32, panel.y + 106, w, 40, 20);
    ctx.fill();
    ctx.fillStyle = "#f7e8c0";
    ctx.fillText(chip, panel.x + 50, panel.y + 134);
  }
  const choices = visibleChoices(s);
  choices.forEach((c, i) => {
    const r = choiceRect(i, choices.length);
    const focused = s.dialogue.focusChoice === i;
    ctx.fillStyle = focused ? "#f2d492" : "#2b3560";
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (focused) {
      ctx.strokeStyle = "#f7e8c0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
      ctx.stroke();
    }
    ctx.fillStyle = focused ? "#1b2340" : "#f7e8c0";
    ctx.font = "bold 23px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(c.text, r.x + r.w / 2, r.y + 34);
    ctx.textAlign = "left";
  });
}

function drawInventory(ctx, s) {
  const layout = inventoryLayout();
  const slots = Math.max(s.inventory.length, 2);
  const totalW = slots * layout.slot + (slots - 1) * layout.gap + 32;
  const x0 = layout.x - 16;
  drawPanel(x0, layout.y - 10, totalW, layout.slot + 38, "rgba(27,35,64,0.88)");
  for (let i = 0; i < slots; i++) {
    const sx = layout.x + i * (layout.slot + layout.gap);
    ctx.fillStyle = "rgba(242,212,146,0.14)";
    ctx.beginPath();
    ctx.roundRect(sx, layout.y, layout.slot, layout.slot, 10);
    ctx.fill();
    ctx.strokeStyle = s.selectedItem === s.inventory[i] ? "#f7c873" : "rgba(242,212,146,0.5)";
    ctx.lineWidth = s.selectedItem === s.inventory[i] ? 4 : 2;
    ctx.stroke();
    if (s.inventory[i]) {
      drawItemIcon(ctx, s.inventory[i], sx + layout.slot / 2, layout.y + layout.slot / 2 - 2, 60);
      ctx.fillStyle = "#f7e8c0";
      ctx.font = "bold 19px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(ITEMS[s.inventory[i]].name, sx + layout.slot / 2, layout.y + layout.slot + 16);
      ctx.textAlign = "left";
      ctx.fillStyle = "#f7c873";
      ctx.font = "bold 20px Georgia, serif";
      ctx.fillText(String(i + 1), sx + 7, layout.y + 22);
    }
  }
}

function drawCursorAndChip(ctx, s) {
  const h = s.hoverHotspot;
  if (h && !s.titleOpen) {
    const chipText = hoverChipFor(h, s);
    ctx.font = "bold 22px Georgia, serif";
    const w = ctx.measureText(chipText).width + 28;
    const cx = Math.max(36, Math.min(1280 - w - 36, h.x + h.w / 2 - w / 2));
    const cy = Math.max(56, h.y - 44);
    ctx.fillStyle = "rgba(27,35,64,0.92)";
    ctx.beginPath();
    ctx.roundRect(cx, cy, w, 38, 19);
    ctx.fill();
    ctx.strokeStyle = "#f2d492"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#f7e8c0";
    ctx.textAlign = "center";
    ctx.fillText(chipText, cx + w / 2, cy + 27);
    ctx.textAlign = "left";
  }
  if (s.mouse.inside && !s.titleOpen) {
    const label = h ? verbLabelFor(h, s) : (s.selectedItem ? "Use " + ITEMS[s.selectedItem].short + "…" : "");
    if (label) {
      ctx.font = "bold 22px Georgia, serif";
      const w = ctx.measureText(label).width + 24;
      const lx = Math.min(1280 - w - 20, s.mouse.x + 18);
      const ly = Math.max(44, s.mouse.y - 44);
      ctx.fillStyle = "rgba(27,35,64,0.94)";
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 36, 8);
      ctx.fill();
      ctx.strokeStyle = "#f2d492"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#f7e8c0";
      ctx.fillText(label, lx + 12, ly + 25);
    }
    ctx.strokeStyle = "#1b2340";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.mouse.x, s.mouse.y);
    ctx.lineTo(s.mouse.x, s.mouse.y + 19);
    ctx.lineTo(s.mouse.x + 5.5, s.mouse.y + 14);
    ctx.lineTo(s.mouse.x + 8.5, s.mouse.y + 22);
    ctx.lineTo(s.mouse.x + 11.5, s.mouse.y + 20.5);
    ctx.lineTo(s.mouse.x + 8.5, s.mouse.y + 12.5);
    ctx.lineTo(s.mouse.x + 14.5, s.mouse.y + 12.5);
    ctx.closePath();
    ctx.fillStyle = "#f7e8c0";
    ctx.fill();
    ctx.stroke();
  }
}

function drawFocusRing(ctx, s) {
  const list = focusableHotspots();
  const h = list[s.focusIndex];
  if (!h || s.dialogueOpen || s.titleOpen) return;
  ctx.strokeStyle = "#f7e8c0";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.roundRect(h.x - 6, h.y - 6, h.w + 12, h.h + 12, 14);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawNarration(ctx, s) {
  if (!s.narration || s.time > s.narrationUntil || s.dialogueOpen) return;
  const lines = wrapText(s.narration, 860, "26px Georgia, serif");
  const h = 30 + lines.length * 34;
  drawPanel(210, 596 - h - 108, 860, h, "rgba(27,35,64,0.92)");
  ctx.fillStyle = "#f7e8c0";
  ctx.font = "italic 26px Georgia, serif";
  ctx.textAlign = "center";
  lines.forEach((line, i) => ctx.fillText(line, 640, 596 - h - 108 + 40 + i * 34));
  ctx.textAlign = "left";
}

function drawCombinePanel(ctx, s) {
  if (!s.combinePanel) return;
  drawPanel(340, 380, 600, 210, "rgba(27,35,64,0.96)");
  ctx.fillStyle = "#f7e8c0";
  ctx.font = "bold 36px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("crank + rope = hoist", 640, 438);
  drawItemIcon(ctx, "crank", 470, 495, 110);
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("+", 555, 510);
  drawItemIcon(ctx, "rope", 630, 495, 110);
  ctx.fillText("→", 712, 510);
  drawItemIcon(ctx, "hoist", 795, 495, 110);
  ctx.font = "26px Georgia, serif";
  ctx.fillText("A crank and rope. Now the lamp can climb.", 640, 578);
  ctx.textAlign = "left";
}

function drawEpilogue(ctx, s) {
  if (!s.epilogueOpen) return;
  const dawn = s.flags.ending === "dawn";
  drawPanel(300, 70, 760, 290, "rgba(247,232,192,0.97)");
  ctx.textAlign = "center";
  ctx.fillStyle = "#1b2340";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText(dawn ? "THE FERRY COMES HOME" : "THE NOON FERRY", 680, 135);
  ctx.font = "26px Georgia, serif";
  const body = dawn
    ? "Dawn, 06:12. The bell rang true — because Wren told the truth, and Bram remembered the glove."
    : "Noon, 12:04. The bell rang late — Wren hauled the rope alone, and the ferry came home anyway.";
  wrapText(body, 660, "26px Georgia, serif").forEach((line, i) => {
    ctx.fillText(line, 680, 182 + i * 36);
  });
  ctx.font = "bold 22px Georgia, serif";
  ctx.fillStyle = "#8c4a3a";
  ctx.fillText(dawn ? "Ending 1 of 2 · NPC memory · combine puzzles · 2 endings · full keyboard" : "Ending 2 of 2 · NPC memory · combine puzzles · 2 endings · full keyboard", 680, 282);
  ctx.fillStyle = "#1b2340";
  ctx.beginPath();
  ctx.roundRect(530, 302, 300, 50, 12);
  ctx.fill();
  ctx.fillStyle = "#f7e8c0";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("Keep exploring", 680, 335);
  ctx.textAlign = "left";
}

function drawHud(ctx, s) {
  ctx.fillStyle = "rgba(27,35,64,0.85)";
  ctx.beginPath();
  ctx.roundRect(32, 26, 330, 48, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(242,212,146,0.6)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#f2d492";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("THE LAST FERRY BELL", 52, 58);
  if (!s.titleOpen && !s.dialogueOpen && !s.epilogueOpen) {
    ctx.font = "20px Georgia, serif";
    ctx.fillStyle = "rgba(247,232,192,0.85)";
    ctx.fillText("Click or Tab to explore · Enter to use", 40, 104);
  }
}

function render() {
  const s = state;
  paintHarborScene(ctx, s, s.time);
  drawBram(ctx, s, s.time);
  drawWren(ctx, s, s.time);
  drawFocusRing(ctx, s);
  drawHud(ctx, s);
  drawInventory(ctx, s);
  drawNarration(ctx, s);
  drawDialogue(ctx, s);
  drawCombinePanel(ctx, s);
  drawEpilogue(ctx, s);
  drawCursorAndChip(ctx, s);
  if (s.titleOpen) drawTitle(ctx, s);
}

function update(dt) {
  const s = state;
  s.time += dt;
  if (s.keys && s.keys.left && !s.dialogueOpen && !s.titleOpen) walkWithArrowKeys(-1, dt);
  if (s.keys && s.keys.right && !s.dialogueOpen && !s.titleOpen) walkWithArrowKeys(1, dt);
  if (s.wren.targetX !== null && !s.dialogueOpen) {
    if (walkToward(s, s.wren.targetX, dt)) runPendingAction();
  }
  if (s.dialogueOpen && s.dialogue) {
    s.dialogue.shown = Math.min(s.dialogue.line.length, s.dialogue.shown + dt * 55);
  }
  if (s.hoistAnim) {
    s.hoistAnim.t += dt / 1.2;
    if (s.hoistAnim.t >= 1) finishHoistLamp(s, hooks);
  }
  if (s.endingAnim) {
    s.endingAnim.t += dt / 2.4;
    if (s.endingAnim.t >= 1) {
      s.endingAnim = null;
      s.epilogueOpen = true;
      saveHarborState(s);
    }
  }
  if (s.combinePanel) {
    s.combinePanel.t += dt;
    if (s.combinePanel.t > 5 && !s.shotMode) s.combinePanel = null;
  }
}

function applyShotState(name) {
  const s = state;
  s.shotMode = name;
  s.titleOpen = false;
  s.keys = { left: false, right: false };
  if (name === "cover") {
    s.flags.gloveFound = true;
    s.flags.gloveReturned = true;
    s.flags.lanternLit = true;
    s.flags.keyRevealed = true;
    s.flags.ropeTaken = true;
    s.inventory = ["oilFlask", "rope"];
    rememberDeed(s, "returnedGlove");
    s.wren.x = 215; s.wren.y = 640; s.wren.facing = 1;
    sayLine(s, "midHint");
    s.dialogue.shown = s.dialogue.line.length;
    s.hoverHotspot = hotspotById("tidepool");
    s.mouse = { x: 455, y: 615, inside: true };
  } else if (name === "dialogue") {
    s.flags.gloveFound = true;
    s.flags.gloveReturned = true;
    s.flags.lanternLit = true;
    s.flags.keyTaken = true;
    s.flags.towerOpen = true;
    s.flags.crankTaken = true;
    s.flags.ropeTaken = true;
    s.flags.hoistReady = true;
    s.flags.lampHoisted = true;
    s.inventory = ["oilFlask", "brassKey", "hoist"];
    rememberDeed(s, "returnedGlove");
    s.wren.x = 215; s.wren.y = 640; s.wren.facing = 1;
    sayLine(s, "climax");
    s.dialogue.shown = s.dialogue.line.length;
    s.dialogue.focusChoice = 0;
    s.mouse = { x: 400, y: 300, inside: false };
  } else if (name === "puzzle") {
    s.flags.gloveFound = true;
    s.flags.lanternLit = true;
    s.flags.keyTaken = true;
    s.flags.towerOpen = true;
    s.flags.crankTaken = true;
    s.flags.ropeTaken = true;
    s.flags.hoistReady = true;
    s.inventory = ["oilFlask", "brassKey", "hoist"];
    s.hoistAnim = { t: 0.5 };
    s.wren.x = 990; s.wren.y = 620; s.wren.facing = 1;
    s.combinePanel = { a: "crank", b: "rope", result: "hoist", t: 0 };
    s.hoverHotspot = hotspotById("belltower");
    s.mouse = { x: 1090, y: 300, inside: true };
  } else if (name === "dawn") {
    s.flags.gloveFound = true;
    s.flags.gloveReturned = true;
    s.flags.lanternLit = true;
    s.flags.keyTaken = true;
    s.flags.towerOpen = true;
    s.flags.crankTaken = true;
    s.flags.ropeTaken = true;
    s.flags.hoistReady = true;
    s.flags.lampHoisted = true;
    s.flags.toldTruth = true;
    s.flags.ending = "dawn";
    s.inventory = ["oilFlask", "brassKey", "hoist"];
    rememberDeed(s, "returnedGlove");
    rememberDeed(s, "toldTruth");
    s.wren.x = 520; s.wren.y = 640; s.wren.facing = -1;
    s.epilogueOpen = true;
    s.mouse = { x: 400, y: 300, inside: false };
  }
}

function bootGame() {
  canvas = document.getElementById("stage");
  ctx = canvas.getContext("2d");
  state.keys = { left: false, right: false };
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (shot) {
    applyShotState(shot);
  } else {
    const loaded = loadHarborState();
    if (loaded && applyLoadedState(state, loaded)) {
      state.titleOpen = false;
      hooks.narrate("The harbor remembers where you left off.");
    }
  }
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (1280 / r.width),
      y: (e.clientY - r.top) * (720 / r.height),
    };
  };
  canvas.addEventListener("mousemove", (e) => {
    const p = toGame(e);
    state.mouse = { x: p.x, y: p.y, inside: true };
    if (!state.shotMode) state.hoverHotspot = hotspotAt(p.x, p.y);
  });
  canvas.addEventListener("mouseleave", () => {
    state.mouse.inside = false;
  });
  canvas.addEventListener("click", (e) => {
    const p = toGame(e);
    onCanvasClick(p.x, p.y);
  });
  canvas.addEventListener("dblclick", () => {
    state.runHeld = true;
    setTimeout(() => { state.runHeld = false; }, 900);
  });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!state.shotMode) update(dt);
    render();
    if (state.shotMode && !window.__shotReady) {
      requestAnimationFrame(() => { window.__shotReady = true; });
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  window.__harborState = state;
  window.__harborHooks = hooks;
}

document.addEventListener("DOMContentLoaded", bootGame);
