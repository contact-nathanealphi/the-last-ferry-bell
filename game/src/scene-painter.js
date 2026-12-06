// The painted harbor: a dusk dock under a bell tower, repainted gold at
// dawn. Every layer is drawn from the seeded harbor random so the scene
// renders the same on every machine and every run.
const PALETTE = {
  skyTop: "#141c3d", skyMid: "#2b3560", skyGlow: "#7a4a5e", horizon: "#e08a4c",
  seaDeep: "#1d2a4a", seaLight: "#3a5a7a", dockWood: "#5a4030", dockDark: "#3d2a20",
  brick: "#8c4a3a", brickDark: "#6e382c", roof: "#2e2a4a", cream: "#f2d492",
  amber: "#e8a34c", indigo: "#1b2340", scarf: "#d94f30",
};

const DAWN_PALETTE = {
  skyTop: "#8fb8d8", skyMid: "#e8a0a8", skyGlow: "#f7c873", horizon: "#f7c873",
  seaDeep: "#5a7a8a", seaLight: "#c9a86a", dockWood: "#7a5a40", dockDark: "#5a4030",
  brick: "#a86a52", brickDark: "#8c5440", roof: "#4a3a4a", cream: "#f7e8c0",
  amber: "#f7c873", indigo: "#3a3a5a", scarf: "#d94f30",
};

function seededHarborRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paletteFor(s) {
  return s.flags.ending ? DAWN_PALETTE : PALETTE;
}

function paintSky(ctx, s, W, H) {
  const p = paletteFor(s);
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(0.82, p.skyGlow);
  g.addColorStop(1, p.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 460);
  const rnd = seededHarborRandom(11);
  if (!s.flags.ending) {
    ctx.fillStyle = "rgba(247,232,192,0.9)";
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W, y = rnd() * 300, r = rnd() * 1.8 + 0.5;
      ctx.globalAlpha = 0.25 + rnd() * 0.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const moonGlow = ctx.createRadialGradient(872, 84, 20, 872, 84, 90);
    moonGlow.addColorStop(0, "rgba(247,232,192,0.35)");
    moonGlow.addColorStop(1, "rgba(247,232,192,0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(772, -16, 200, 200);
    ctx.fillStyle = "#f7e8c0";
    ctx.beginPath(); ctx.arc(872, 84, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(201,168,106,0.5)";
    ctx.beginPath(); ctx.arc(862, 76, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(882, 94, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    const sun = ctx.createRadialGradient(1085, 120, 10, 1085, 120, 190);
    sun.addColorStop(0, "rgba(247,200,115,0.95)");
    sun.addColorStop(1, "rgba(247,200,115,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(880, 0, 400, 340);
    ctx.fillStyle = "#fff3d0";
    ctx.beginPath(); ctx.arc(1085, 120, 30, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = s.flags.ending ? "rgba(255,240,210,0.5)" : "rgba(27,35,64,0.55)";
  for (let i = 0; i < 7; i++) {
    const cx = 120 + i * 170 + rnd() * 60, cy = 60 + rnd() * 130;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 90 + rnd() * 60, 16 + rnd() * 10, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 50, cy + 8, 60, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintSeaAndHills(ctx, s, W, H) {
  const p = paletteFor(s);
  ctx.fillStyle = s.flags.ending ? "#7a6a7a" : "#232c52";
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.quadraticCurveTo(220, 380, 460, 415);
  ctx.quadraticCurveTo(700, 445, 960, 405);
  ctx.quadraticCurveTo(1120, 385, 1280, 415);
  ctx.lineTo(1280, 470); ctx.lineTo(0, 470);
  ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, 440, 0, 560);
  g.addColorStop(0, p.seaLight);
  g.addColorStop(1, p.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 440, W, 120);
  const rnd = seededHarborRandom(23);
  ctx.strokeStyle = s.flags.ending ? "rgba(247,200,115,0.55)" : "rgba(247,232,192,0.4)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = 448 + rnd() * 100, len = 14 + rnd() * 42;
    ctx.globalAlpha = 0.2 + rnd() * 0.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (!s.flags.ending) {
    ctx.strokeStyle = "rgba(247,232,192,0.5)";
    for (let i = 0; i < 14; i++) {
      const y = 452 + i * 7, w = 26 + rnd() * 50;
      ctx.beginPath(); ctx.moveTo(858 - w / 2 + rnd() * 10, y); ctx.lineTo(858 + w / 2, y); ctx.stroke();
    }
  }
}

function paintFerry(ctx, s, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = s.flags.ending ? "#4a3a4a" : "#2e2a4a";
  ctx.beginPath();
  ctx.moveTo(-120, 0); ctx.lineTo(120, 0); ctx.lineTo(96, 30); ctx.lineTo(-96, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-70, -34, 130, 34);
  ctx.fillRect(30, -58, 26, 26);
  ctx.fillStyle = "#f7c873";
  for (let i = 0; i < 5; i++) ctx.fillRect(-58 + i * 26, -26, 15, 13);
  ctx.fillStyle = s.flags.ending ? "#4a3a4a" : "#2e2a4a";
  ctx.fillRect(-6, -78, 5, 46);
  ctx.beginPath(); ctx.moveTo(-1, -78); ctx.lineTo(30, -66); ctx.lineTo(-1, -56); ctx.closePath();
  ctx.fillStyle = "#d94f30";
  ctx.fill();
  ctx.restore();
}

function paintDock(ctx, s, W, H) {
  const p = paletteFor(s);
  ctx.fillStyle = p.dockDark;
  ctx.fillRect(0, 545, W, 175);
  ctx.fillStyle = p.dockWood;
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(W, 545); ctx.lineTo(W, 720); ctx.lineTo(0, 720);
  ctx.closePath(); ctx.fill();
  const rnd = seededHarborRandom(37);
  ctx.strokeStyle = "rgba(30,18,10,0.5)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 575 + i * 17;
    ctx.beginPath(); ctx.moveTo(0, y + rnd() * 4); ctx.lineTo(W, y - 6 + rnd() * 4); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(30,18,10,0.35)";
  for (let i = 0; i < 16; i++) {
    const x = 40 + i * 80 + rnd() * 20;
    ctx.beginPath(); ctx.moveTo(x, 565); ctx.lineTo(x - 14, 720); ctx.stroke();
  }
  ctx.fillStyle = "rgba(232,163,76,0.10)";
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(rnd() * W, 560 + rnd() * 150, 30 + rnd() * 60, 3);
  }
}

function paintCrates(ctx, s) {
  const done = s.flags.gloveFound;
  ctx.save();
  ctx.translate(150, 470);
  const box = (x, y, w, h, tone) => {
    ctx.fillStyle = tone;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#2e1a0c"; ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
    ctx.strokeStyle = "rgba(46,26,12,0.55)"; ctx.lineWidth = 2;
    ctx.stroke();
  };
  box(0, 55, 95, 65, "#8a5f38");
  box(85, 65, 80, 55, "#7a5230");
  box(30, 0, 80, 58, "#96693f");
  ctx.fillStyle = "#f2d492";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("LAMP", 70, 28);
  ctx.fillText("OIL", 70, 47);
  if (!done) {
    ctx.fillStyle = "#c97b2d";
    ctx.fillRect(122, 38, 20, 30);
    ctx.fillStyle = "#5a3a1a";
    ctx.fillRect(127, 31, 10, 8);
    ctx.fillStyle = "#7a4a2b";
    ctx.beginPath();
    ctx.ellipse(52, 52, 15, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintBoat(ctx, s) {
  ctx.save();
  ctx.translate(40, 380);
  ctx.fillStyle = "#4a3226";
  ctx.beginPath();
  ctx.moveTo(10, 70); ctx.lineTo(260, 70); ctx.lineTo(230, 108); ctx.lineTo(40, 108);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6e4a32";
  ctx.fillRect(8, 58, 254, 14);
  ctx.fillStyle = "#3d2a20";
  ctx.fillRect(128, -60, 7, 122);
  ctx.beginPath();
  ctx.moveTo(135, -58); ctx.lineTo(205, 40); ctx.lineTo(135, 40);
  ctx.closePath();
  ctx.fillStyle = "rgba(242,212,146,0.85)";
  ctx.fill();
  ctx.fillStyle = "#2e1a0c";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("MORNING", 44, 90);
  ctx.fillText("STAR", 44, 106);
  if (!s.flags.ropeTaken) {
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(215, 62 - i * 7, 22 - i * 3, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paintLanternPost(ctx, s, t) {
  const lit = s.flags.lanternLit;
  ctx.save();
  ctx.translate(345, 300);
  if (lit) {
    const flicker = 1 + Math.sin(t * 7) * 0.04;
    const g = ctx.createRadialGradient(0, 6, 8, 0, 6, 240 * flicker);
    g.addColorStop(0, "rgba(232,163,76,0.55)");
    g.addColorStop(0.4, "rgba(232,163,76,0.22)");
    g.addColorStop(1, "rgba(232,163,76,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-250, -180, 500, 520);
  }
  ctx.fillStyle = "#23283d";
  ctx.fillRect(-7, 20, 14, 280);
  ctx.fillRect(-20, 292, 40, 12);
  ctx.beginPath();
  ctx.moveTo(-26, -34); ctx.lineTo(26, -34); ctx.lineTo(0, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? "#f7c873" : "#3a4266";
  ctx.fillRect(-19, -32, 38, 52);
  ctx.strokeStyle = "#141c3d"; ctx.lineWidth = 4;
  ctx.strokeRect(-19, -32, 38, 52);
  ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(0, 20); ctx.stroke();
  if (lit) {
    ctx.fillStyle = "#fff3d0";
    ctx.beginPath();
    ctx.ellipse(0, -2, 8, 15 + Math.sin(t * 9) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8a34c";
    ctx.beginPath();
    ctx.ellipse(0, 4, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintTidePool(ctx, s, t) {
  ctx.save();
  ctx.translate(405, 605);
  ctx.fillStyle = "#232c52";
  ctx.beginPath();
  ctx.ellipse(0, 0, 140, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(-20, -8, 6, 0, 0, 130);
  g.addColorStop(0, s.flags.lanternLit ? "#4a6a8a" : "#2b3560");
  g.addColorStop(1, "#141c3d");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 128, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(242,212,146,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(-30 + i * 30, -4 + i * 6, 26 - i * 4, 7, 0, 0.3, Math.PI * 1.5);
    ctx.stroke();
  }
  if (s.flags.lanternLit && !s.flags.keyTaken) {
    const glint = 0.75 + Math.sin(t * 3) * 0.25;
    ctx.save();
    ctx.translate(18, 2);
    ctx.globalAlpha = glint;
    ctx.fillStyle = "#f7e8c0";
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(4, -4); ctx.lineTo(16, 0); ctx.lineTo(4, 4);
    ctx.lineTo(0, 16); ctx.lineTo(-4, 4); ctx.lineTo(-16, 0); ctx.lineTo(-4, -4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-8, 8, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 11); ctx.lineTo(8, 18); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#3d2a20";
  ctx.beginPath(); ctx.ellipse(-128, 16, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(122, 20, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintNoticeBoard(ctx, s) {
  ctx.save();
  ctx.translate(120, 420);
  ctx.fillStyle = "#3d2a20";
  ctx.fillRect(-60, 30, 14, 100);
  ctx.fillStyle = "#6e4a32";
  ctx.fillRect(-66, -62, 132, 100);
  ctx.strokeStyle = "#2e1a0c"; ctx.lineWidth = 3;
  ctx.strokeRect(-66, -62, 132, 100);
  ctx.fillStyle = "#f2d492";
  ctx.fillRect(-54, -52, 108, 84);
  ctx.fillStyle = "#1b2340";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("FERRY", 0, -28);
  ctx.font = "16px Georgia, serif";
  ctx.fillText("dawn 06:12", 0, -6);
  ctx.font = "14px Georgia, serif";
  ctx.fillText("lamp must burn", 0, 12);
  if (s.flags.ending) {
    ctx.fillStyle = "#8c4a3a";
    ctx.font = "italic bold 13px Georgia, serif";
    ctx.fillText("She burned. —B.", 0, 28);
  }
  ctx.restore();
}

function paintBellTower(ctx, s, t) {
  const p = paletteFor(s);
  const hoistT = s.hoistAnim ? s.hoistAnim.t : (s.flags.lampHoisted ? 1 : 0);
  ctx.save();
  ctx.translate(1090, 90);
  ctx.fillStyle = p.brickDark;
  ctx.beginPath();
  ctx.moveTo(-78, 530); ctx.lineTo(-62, 60); ctx.lineTo(62, 60); ctx.lineTo(78, 530);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.brick;
  ctx.beginPath();
  ctx.moveTo(-66, 530); ctx.lineTo(-52, 60); ctx.lineTo(52, 60); ctx.lineTo(66, 530);
  ctx.closePath(); ctx.fill();
  const rnd = seededHarborRandom(53);
  ctx.strokeStyle = "rgba(46,20,14,0.35)";
  ctx.lineWidth = 2;
  for (let y = 90; y < 520; y += 26) {
    ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(60, y); ctx.stroke();
    for (let x = -45; x < 55; x += 30) {
      ctx.beginPath(); ctx.moveTo(x + rnd() * 6, y); ctx.lineTo(x + rnd() * 6, y + 26); ctx.stroke();
    }
  }
  ctx.fillStyle = p.roof;
  ctx.beginPath();
  ctx.moveTo(-80, 64); ctx.lineTo(0, -24); ctx.lineTo(80, 64);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f7c873";
  ctx.beginPath(); ctx.arc(0, -30, 7, 0, Math.PI * 2); ctx.fill();
  const lampY = 330 - hoistT * 190;
  if (s.flags.lampHoisted || hoistT > 0.05) {
    const g = ctx.createRadialGradient(0, lampY + 16, 6, 0, lampY + 16, 200);
    g.addColorStop(0, "rgba(247,200,115,0.6)");
    g.addColorStop(1, "rgba(247,200,115,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-210, lampY - 190, 420, 420);
  }
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, lampY); ctx.stroke();
  ctx.fillStyle = "#23283d";
  ctx.fillRect(-24, lampY, 48, 58);
  ctx.fillStyle = (s.flags.lampHoisted || hoistT > 0.05) ? "#f7c873" : "#3a4266";
  ctx.fillRect(-16, lampY + 8, 32, 40);
  ctx.strokeStyle = "#141c3d"; ctx.lineWidth = 3;
  ctx.strokeRect(-16, lampY + 8, 32, 40);
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.moveTo(-20, lampY + 62); ctx.quadraticCurveTo(0, lampY + 84, 20, lampY + 62);
  ctx.lineTo(14, lampY + 56); ctx.lineTo(-14, lampY + 56);
  ctx.closePath(); ctx.fill();
  if (s.flags.hoistReady && !s.flags.lampHoisted) {
    ctx.strokeStyle = "#f2d492";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-58, 500); ctx.lineTo(0, lampY + 30); ctx.stroke();
  }
  if (s.flags.lampHoisted) {
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-30, 120); ctx.lineTo(-108, 480); ctx.stroke();
    ctx.fillStyle = "#8a5f38";
    ctx.fillRect(-118, 474, 18, 10);
  }
  const doorOpen = s.flags.towerOpen;
  ctx.fillStyle = doorOpen ? "#1b2340" : "#4a3226";
  ctx.beginPath();
  ctx.moveTo(-38, 530); ctx.lineTo(-38, 430);
  ctx.quadraticCurveTo(0, 398, 38, 430);
  ctx.lineTo(38, 530);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2e1a0c"; ctx.lineWidth = 4;
  ctx.stroke();
  if (!doorOpen) {
    ctx.strokeStyle = "rgba(30,18,10,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 410); ctx.lineTo(0, 530); ctx.stroke();
    ctx.fillStyle = "#d9a441";
    ctx.beginPath(); ctx.arc(14, 480, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(11, 480, 6, 14);
  } else if (!s.flags.crankTaken) {
    ctx.fillStyle = "#6e4a32";
    ctx.fillRect(-26, 452, 52, 66);
    ctx.strokeStyle = "#f2d492"; ctx.lineWidth = 2;
    ctx.strokeRect(-26, 452, 52, 66);
    ctx.strokeStyle = "#9aa3b5"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-12, 500); ctx.lineTo(6, 478); ctx.lineTo(16, 478); ctx.stroke();
  }
  ctx.restore();
}

function paintGull(ctx, s, t) {
  const x = 352;
  const y = 238;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#e8e4da";
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath(); ctx.arc(20, -12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8a34c";
  ctx.beginPath(); ctx.moveTo(29, -12); ctx.lineTo(42, -8); ctx.lineTo(29, -5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1b2340";
  ctx.beginPath(); ctx.arc(22, -14, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b8b2a4"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-20, 2, -30, 8); ctx.stroke();
  ctx.strokeStyle = "#e8a34c"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-2, 13); ctx.lineTo(-2, 22); ctx.moveTo(8, 13); ctx.lineTo(8, 22); ctx.stroke();
  ctx.restore();
}

function drawBadgeIcon(ctx, kind) {
  ctx.fillStyle = "#1b2340";
  ctx.strokeStyle = "#1b2340";
  ctx.lineWidth = 3;
  if (kind === "flame") {
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(8, -2, 6, 5);
    ctx.quadraticCurveTo(4, 11, 0, 11);
    ctx.quadraticCurveTo(-4, 11, -6, 5);
    ctx.quadraticCurveTo(-8, -2, 0, -11);
    ctx.fill();
  } else if (kind === "eye") {
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(0, -9, 11, 0);
    ctx.quadraticCurveTo(0, 9, -11, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "key") {
    ctx.beginPath(); ctx.arc(-5, -4, 5.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(9, 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 5); ctx.lineTo(10, 3); ctx.stroke();
  } else if (kind === "hand") {
    ctx.beginPath();
    ctx.moveTo(-7, 10); ctx.lineTo(-7, -2);
    ctx.quadraticCurveTo(-7, -8, -3, -8);
    ctx.lineTo(-2, -11); ctx.quadraticCurveTo(2, -12, 2, -7);
    ctx.lineTo(3, -4); ctx.quadraticCurveTo(7, -5, 7, 0);
    ctx.lineTo(8, 6); ctx.lineTo(5, 10);
    ctx.closePath(); ctx.fill();
  } else if (kind === "bell") {
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.quadraticCurveTo(-8, -6, 0, -9);
    ctx.quadraticCurveTo(8, -6, 8, 8);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 11, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "talk") {
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 13, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 5); ctx.lineTo(-7, 12); ctx.lineTo(2, 5);
    ctx.closePath(); ctx.fill();
  }
}

function paintHotspotBadges(ctx, s, t) {
  for (const h of HOTSPOTS) {
    if (!hotspotVisible(h, s)) continue;
    if (!hotspotProductive(h, s)) continue;
    const bx = h.bx;
    const by = h.by;
    const pulse = 1 + Math.sin(t * 2.6 + bx * 0.01) * 0.06;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#f2d492";
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#1b2340"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(242,212,146,0.5)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.stroke();
    drawBadgeIcon(ctx, h.badge);
    ctx.restore();
  }
}

function paintBrushDabs(ctx, s) {
  const rnd = seededHarborRandom(97);
  const dawn = !!s.flags.ending;
  const skyTones = dawn
    ? ["rgba(247,200,115,0.13)", "rgba(232,140,160,0.11)", "rgba(255,243,208,0.14)"]
    : ["rgba(122,74,94,0.15)", "rgba(224,138,76,0.10)", "rgba(58,90,122,0.13)", "rgba(247,232,192,0.07)"];
  for (let i = 0; i < 190; i++) {
    const x = rnd() * 1280;
    const y = Math.pow(rnd(), 1.4) * 440;
    const len = 12 + rnd() * 30;
    ctx.strokeStyle = skyTones[Math.floor(rnd() * skyTones.length)];
    ctx.lineWidth = 4 + rnd() * 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rnd() - 0.5) * 7);
    ctx.stroke();
  }
  const seaTones = dawn
    ? ["rgba(247,200,115,0.30)", "rgba(255,243,208,0.25)"]
    : ["rgba(247,232,192,0.20)", "rgba(232,163,76,0.18)", "rgba(58,90,122,0.30)"];
  for (let i = 0; i < 150; i++) {
    const x = rnd() * 1280;
    const y = 446 + rnd() * 108;
    ctx.strokeStyle = seaTones[Math.floor(rnd() * seaTones.length)];
    ctx.lineWidth = 2 + rnd() * 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 12 + rnd() * 38, y);
    ctx.stroke();
  }
  for (let i = 0; i < 130; i++) {
    const x = rnd() * 1280;
    const y = 556 + rnd() * 158;
    ctx.strokeStyle = rnd() > 0.5 ? "rgba(232,163,76,0.10)" : "rgba(20,12,6,0.16)";
    ctx.lineWidth = 3 + rnd() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22 + rnd() * 52, y + (rnd() - 0.5) * 5);
    ctx.stroke();
  }
  if (!dawn) {
    ctx.strokeStyle = "rgba(20,24,48,0.8)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const x = 560 + i * 64 + rnd() * 30;
      const y = 130 + rnd() * 70;
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.quadraticCurveTo(x, y - 6, x + 1, y);
      ctx.quadraticCurveTo(x + 3, y - 6, x + 11, y);
      ctx.stroke();
    }
  }
}

function paintLanternLightPool(ctx, s) {
  if (!s.flags.lanternLit) return;
  const g = ctx.createRadialGradient(345, 622, 10, 345, 622, 230);
  g.addColorStop(0, "rgba(232,163,76,0.30)");
  g.addColorStop(1, "rgba(232,163,76,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(345, 622, 230, 52, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintHarborScene(ctx, s, t) {
  const W = 1280, H = 720;
  paintSky(ctx, s, W, H);
  paintBrushDabs(ctx, s);
  paintSeaAndHills(ctx, s, W, H);
  if (s.flags.ending) {
    const fx = s.endingAnim ? 300 + Math.min(s.endingAnim.t, 1) * 130 : 430;
    paintFerry(ctx, s, fx, 485, 1.15);
  } else {
    paintFerry(ctx, s, 475, 456, 0.45);
  }
  paintDock(ctx, s, W, H);
  paintLanternLightPool(ctx, s);
  paintBoat(ctx, s);
  paintCrates(ctx, s);
  paintBellTower(ctx, s, t);
  paintNoticeBoard(ctx, s);
  paintLanternPost(ctx, s, t);
  paintTidePool(ctx, s, t);
  paintGull(ctx, s, t);
  paintHotspotBadges(ctx, s, t);
  const vg = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vg.addColorStop(0, "rgba(10,12,30,0)");
  vg.addColorStop(1, "rgba(10,12,30,0.28)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
