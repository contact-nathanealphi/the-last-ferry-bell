// Wren the keeper and Bram the ferryman, drawn tall enough to read by
// silhouette: her wide hat and red scarf, his hunched coat and white beard.
function depthScaleAt(y) {
  return 0.82 + Math.max(0, Math.min(1, (y - 500) / 160)) * 0.3;
}

function drawWren(ctx, s, t) {
  const w = s.wren;
  const scale = depthScaleAt(w.y);
  const h = 250 * scale;
  const walking = w.targetX !== null && Math.abs(w.targetX - w.x) > 4;
  const bob = walking ? Math.abs(Math.sin(t * 10)) * 5 : Math.sin(t * 1.8) * 1.6;
  const legSwing = walking ? Math.sin(t * 10) * 14 : 0;
  ctx.save();
  ctx.translate(w.x, w.y - bob);
  ctx.scale(w.facing * scale, scale);
  ctx.fillStyle = "rgba(10,12,30,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2e2a3a";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -78); ctx.lineTo(-8 + legSwing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -78); ctx.lineTo(8 - legSwing, -6); ctx.stroke();
  ctx.fillStyle = "#1b1b26";
  ctx.fillRect(-16 + legSwing, -12, 20, 9);
  ctx.fillRect(2 - legSwing, -12, 20, 9);
  const coat = ctx.createLinearGradient(0, -190, 0, -70);
  coat.addColorStop(0, "#2e5a66");
  coat.addColorStop(1, "#1e3a44");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-26, -186);
  ctx.quadraticCurveTo(0, -200, 26, -186);
  ctx.lineTo(34, -72);
  ctx.quadraticCurveTo(0, -60, -34, -72);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#12262e"; ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#e8a34c";
  ctx.beginPath(); ctx.arc(0, -150, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -128, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -106, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2e5a66";
  ctx.lineWidth = 12;
  const armSwing = walking ? Math.sin(t * 10) * 8 : Math.sin(t * 1.8) * 2;
  ctx.beginPath(); ctx.moveTo(-24, -178); ctx.lineTo(-36, -118 + armSwing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -178); ctx.lineTo(36, -118 - armSwing); ctx.stroke();
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath(); ctx.arc(-36, -114 + armSwing, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(36, -114 - armSwing, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2a1e";
  ctx.beginPath(); ctx.arc(-19, -202, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(19, -202, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath(); ctx.arc(0, -208, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2a1e";
  ctx.beginPath();
  ctx.arc(0, -216, 20, Math.PI * 1.08, Math.PI * 1.92);
  ctx.quadraticCurveTo(0, -206, -19, -212);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1b2340";
  ctx.beginPath(); ctx.arc(7, -208, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-6, -208, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8c5a3a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(6, -200, 6, 0.2, 1.6); ctx.stroke();
  ctx.fillStyle = "#d94f30";
  ctx.beginPath();
  ctx.moveTo(-20, -192);
  ctx.quadraticCurveTo(0, -182, 20, -192);
  ctx.lineTo(18, -178);
  ctx.quadraticCurveTo(0, -170, -18, -178);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -180);
  ctx.quadraticCurveTo(30 + Math.sin(t * 2.4) * 5, -150, 24, -118);
  ctx.lineTo(12, -124);
  ctx.quadraticCurveTo(16, -152, 4, -176);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a4a2b";
  ctx.beginPath(); ctx.ellipse(0, -226, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, -226);
  ctx.quadraticCurveTo(-20, -250, 0, -252);
  ctx.quadraticCurveTo(20, -250, 22, -226);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5a3a1e";
  ctx.fillRect(-22, -232, 44, 7);
  ctx.restore();
  return h;
}

function drawBram(ctx, s, t) {
  const standing = !!s.flags.ending;
  ctx.save();
  ctx.translate(300, 600);
  ctx.fillStyle = "rgba(10,12,30,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 2, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (!standing) {
    ctx.fillStyle = "#6e4a32";
    ctx.fillRect(-34, -46, 68, 46);
    ctx.strokeStyle = "#2e1a0c"; ctx.lineWidth = 3;
    ctx.strokeRect(-34, -46, 68, 46);
  }
  const baseY = standing ? 0 : -44;
  ctx.strokeStyle = "#33302e";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  if (standing) {
    ctx.beginPath(); ctx.moveTo(-8, -80); ctx.lineTo(-10, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -80); ctx.lineTo(12, -4); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-10, baseY - 30); ctx.lineTo(-30, baseY + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, baseY - 30); ctx.lineTo(30, baseY + 8); ctx.stroke();
  }
  const coatTop = standing ? -196 : baseY - 128;
  const coat = ctx.createLinearGradient(0, coatTop, 0, baseY);
  coat.addColorStop(0, "#5a4a3a");
  coat.addColorStop(1, "#3d3226");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-34, coatTop + 14);
  ctx.quadraticCurveTo(-6, coatTop - 8, 28, coatTop + 10);
  ctx.lineTo(38, baseY - 6);
  ctx.quadraticCurveTo(0, baseY + 6, -38, baseY - 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#241a10"; ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "#5a4a3a";
  ctx.lineWidth = 12;
  if (s.flags.ending === "dawn") {
    ctx.beginPath(); ctx.moveTo(24, coatTop + 24); ctx.lineTo(58, coatTop - 26); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(26, coatTop + 26); ctx.lineTo(40, baseY - 34); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-26, coatTop + 26); ctx.lineTo(-38, baseY - 32); ctx.stroke();
  ctx.fillStyle = "#d8a878";
  ctx.beginPath(); ctx.arc(40, baseY - 30, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-38, baseY - 28, 7, 0, Math.PI * 2); ctx.fill();
  const headY = coatTop - 16;
  ctx.fillStyle = "#d8a878";
  ctx.beginPath(); ctx.arc(-2, headY, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8e4da";
  ctx.beginPath();
  ctx.moveTo(-17, headY + 2);
  ctx.quadraticCurveTo(-16, headY + 26, -6, headY + 36);
  ctx.quadraticCurveTo(2, headY + 40, 8, headY + 32);
  ctx.quadraticCurveTo(15, headY + 20, 13, headY + 0);
  ctx.quadraticCurveTo(0, headY + 12, -17, headY + 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1b2340";
  ctx.beginPath(); ctx.arc(-9, headY - 3, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e8e4da"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-16, headY - 10); ctx.lineTo(-3, headY - 11); ctx.stroke();
  ctx.fillStyle = "#2e2a4a";
  ctx.beginPath(); ctx.ellipse(-2, headY - 16, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, headY - 16);
  ctx.quadraticCurveTo(-14, headY - 34, 0, headY - 34);
  ctx.quadraticCurveTo(12, headY - 34, 12, headY - 16);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function walkToward(s, targetX, dt) {
  const w = s.wren;
  const dx = targetX - w.x;
  if (Math.abs(dx) <= 4) {
    w.targetX = null;
    return true;
  }
  const speed = s.runHeld ? 520 : 260;
  const step = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  w.x += step;
  w.facing = dx > 0 ? 1 : -1;
  return Math.abs(targetX - w.x) <= 4;
}
