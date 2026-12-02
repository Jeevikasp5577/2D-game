const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

const sceneWidth = 1000;
const sceneHeight = 562.5;
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const particles = Array.from({ length: 42 }, (_, index) => ({
  x: (index * 239 + 37) % sceneWidth,
  y: 120 + ((index * 137 + 19) % 360),
  size: 1 + (index % 3) * 0.55,
  phase: index * 0.73,
  color: index % 3 === 0 ? "#ffc6ec" : index % 3 === 1 ? "#9deaff" : "#d6b3ff"
}));

function drawBackground(time) {
  const sky = context.createLinearGradient(0, 0, 0, sceneHeight);
  sky.addColorStop(0, "#11152d");
  sky.addColorStop(0.48, "#28264d");
  sky.addColorStop(0.78, "#514071");
  sky.addColorStop(1, "#22213e");
  context.fillStyle = sky;
  context.fillRect(0, 0, sceneWidth, sceneHeight);

  const horizon = context.createRadialGradient(495, 374, 20, 495, 374, 480);
  horizon.addColorStop(0, "rgba(214, 125, 201, 0.22)");
  horizon.addColorStop(1, "rgba(91, 83, 169, 0)");
  context.fillStyle = horizon;
  context.fillRect(0, 120, sceneWidth, 440);

  context.save();
  context.globalAlpha = 0.11 + Math.sin(time * 0.3) * 0.025;
  const aurora = context.createLinearGradient(0, 100, 0, 250);
  aurora.addColorStop(0, "rgba(107, 218, 255, 0)");
  aurora.addColorStop(0.5, "rgba(116, 196, 255, 0.5)");
  aurora.addColorStop(1, "rgba(207, 123, 255, 0)");
  context.fillStyle = aurora;
  context.beginPath();
  context.moveTo(0, 169);
  context.bezierCurveTo(190, 96, 330, 224, 505, 153);
  context.bezierCurveTo(692, 78, 829, 198, 1000, 120);
  context.lineTo(1000, 231);
  context.bezierCurveTo(800, 293, 650, 191, 493, 249);
  context.bezierCurveTo(313, 311, 171, 191, 0, 278);
  context.closePath();
  context.fill();
  context.restore();

  const moonGlow = context.createRadialGradient(747, 174, 8, 747, 174, 180);
  moonGlow.addColorStop(0, "rgba(204, 189, 255, 0.22)");
  moonGlow.addColorStop(1, "rgba(132, 112, 218, 0)");
  context.fillStyle = moonGlow;
  context.fillRect(560, 0, 380, 360);

  context.beginPath();
  context.arc(747, 174, 43, 0, Math.PI * 2);
  context.fillStyle = "#e3ddff";
  context.shadowColor = "rgba(200, 185, 255, 0.75)";
  context.shadowBlur = 32;
  context.fill();
  context.shadowBlur = 0;

  context.beginPath();
  context.arc(765, 160, 39, 0, Math.PI * 2);
  context.fillStyle = "#292547";
  context.fill();
}

function drawStars(time) {
  for (let index = 0; index < 92; index += 1) {
    const x = (index * 137 + 41) % sceneWidth;
    const y = (index * 79 + 23) % 315;
    const twinkle = 0.55 + Math.sin(time * 1.4 + index) * 0.3;
    const radius = index % 11 === 0 ? 1.8 : 0.8;

    context.globalAlpha = twinkle;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = index % 4 === 0 ? "#e7c7ff" : "#c5e9ff";
    context.fill();

    if (index % 11 === 0) {
      context.fillRect(x - 4, y - 0.5, 8, 1);
      context.fillRect(x - 0.5, y - 4, 1, 8);
    }
  }
  context.globalAlpha = 1;
}

function drawCloud(x, y, width, opacity, time, speed) {
  const drift = ((time * speed) % (sceneWidth + width)) - width / 2;
  const cloudX = (x + drift + sceneWidth + width) % (sceneWidth + width) - width / 2;

  context.save();
  context.globalAlpha = opacity;
  context.fillStyle = "#9c93c5";
  context.beginPath();
  context.ellipse(cloudX, y, width * 0.5, 13, 0, 0, Math.PI * 2);
  context.ellipse(cloudX - width * 0.2, y - 8, width * 0.25, 16, 0, 0, Math.PI * 2);
  context.ellipse(cloudX + width * 0.16, y - 6, width * 0.29, 19, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawIsland(x, y, width, height, topColor) {
  context.save();
  context.shadowColor = "rgba(152, 114, 255, 0.38)";
  context.shadowBlur = 20;

  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + width, y);
  context.lineTo(x + width * 0.86, y + height * 0.28);
  context.lineTo(x + width * 0.65, y + height * 0.62);
  context.lineTo(x + width * 0.46, y + height);
  context.lineTo(x + width * 0.27, y + height * 0.65);
  context.lineTo(x + width * 0.1, y + height * 0.34);
  context.closePath();

  const rock = context.createLinearGradient(0, y, 0, y + height);
  rock.addColorStop(0, "#554768");
  rock.addColorStop(0.45, "#39334f");
  rock.addColorStop(1, "#1a1b31");
  context.fillStyle = rock;
  context.fill();
  context.shadowBlur = 0;

  context.save();
  context.clip();
  for (let index = 0; index < 11; index += 1) {
    const stoneX = x + ((index * 71 + 24) % Math.max(width, 1));
    const stoneY = y + 17 + ((index * 29 + 10) % Math.max(height - 16, 1));
    context.strokeStyle = index % 2 === 0
      ? "rgba(198, 180, 226, 0.2)"
      : "rgba(13, 15, 34, 0.3)";
    context.lineWidth = index % 3 === 0 ? 2 : 1;
    context.beginPath();
    context.moveTo(stoneX, stoneY);
    context.lineTo(stoneX + 9 + (index % 4) * 3, stoneY - 3);
    context.lineTo(stoneX + 15 + (index % 3) * 2, stoneY + 2);
    context.stroke();
  }
  context.restore();

  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width * 0.5, y - 15, x + width, y);
  context.quadraticCurveTo(x + width * 0.52, y + 16, x, y);
  context.closePath();
  context.fillStyle = topColor;
  context.fill();

  context.save();
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width * 0.5, y - 15, x + width, y);
  context.quadraticCurveTo(x + width * 0.52, y + 16, x, y);
  context.closePath();
  context.clip();

  const grass = context.createLinearGradient(0, y - 10, 0, y + 11);
  grass.addColorStop(0, "rgba(180, 255, 215, 0.45)");
  grass.addColorStop(1, "rgba(71, 139, 128, 0.08)");
  context.fillStyle = grass;
  context.fillRect(x, y - 15, width, 27);

  for (let index = 0; index < 15; index += 1) {
    const tuftX = x + 9 + index * (width - 18) / 14;
    const edgeDistance = Math.abs(tuftX - (x + width / 2)) / (width / 2);
    const tuftY = y - 10 * (1 - edgeDistance) + 1;
    context.strokeStyle = index % 2 === 0 ? "#b4f1c5" : "#88d6ac";
    context.lineWidth = 1.3;
    context.beginPath();
    context.moveTo(tuftX, tuftY + 4);
    context.lineTo(tuftX - 2, tuftY);
    context.moveTo(tuftX, tuftY + 4);
    context.lineTo(tuftX + 2, tuftY - 1);
    context.stroke();
  }
  context.restore();
  context.restore();
}

function drawPlatform(x, y, width) {
  context.save();
  context.shadowColor = "rgba(112, 213, 255, 0.72)";
  context.shadowBlur = 15;
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width / 2, y - 10, x + width, y);
  context.lineTo(x + width - 8, y + 15);
  context.lineTo(x + 8, y + 15);
  context.closePath();

  const stone = context.createLinearGradient(0, y, 0, y + 16);
  stone.addColorStop(0, "#9feaff");
  stone.addColorStop(0.34, "#7187da");
  stone.addColorStop(1, "#393857");
  context.fillStyle = stone;
  context.fill();
  context.restore();

  context.save();
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width / 2, y - 10, x + width, y);
  context.lineTo(x + width - 8, y + 15);
  context.lineTo(x + 8, y + 15);
  context.closePath();
  context.clip();

  context.strokeStyle = "rgba(37, 43, 78, 0.62)";
  context.lineWidth = 1.2;
  context.beginPath();
  context.moveTo(x + width * 0.38, y + 7);
  context.lineTo(x + width * 0.45, y + 11);
  context.lineTo(x + width * 0.42, y + 15);
  context.moveTo(x + width * 0.72, y + 4);
  context.lineTo(x + width * 0.66, y + 9);
  context.stroke();

  context.strokeStyle = "rgba(196, 255, 211, 0.9)";
  context.lineWidth = 1.4;
  for (let index = 0; index < 4; index += 1) {
    const grassX = x + 8 + index * (width - 16) / 3;
    context.beginPath();
    context.moveTo(grassX, y + 2);
    context.lineTo(grassX - 2, y - 3);
    context.moveTo(grassX, y + 2);
    context.lineTo(grassX + 2, y - 4);
    context.stroke();
  }
  context.restore();
}

function drawBridge() {
  const bridgeGlow = context.createLinearGradient(240, 0, 805, 0);
  bridgeGlow.addColorStop(0, "rgba(188, 130, 255, 0.05)");
  bridgeGlow.addColorStop(0.5, "rgba(120, 211, 255, 0.48)");
  bridgeGlow.addColorStop(1, "rgba(188, 130, 255, 0.08)");

  context.save();
  context.shadowColor = "#b98bff";
  context.shadowBlur = 16;
  context.strokeStyle = bridgeGlow;
  context.lineWidth = 3;
  context.setLineDash([12, 9]);
  context.beginPath();
  context.moveTo(238, 423);
  context.bezierCurveTo(395, 400, 595, 423, 805, 397);
  context.stroke();
  context.setLineDash([]);
  context.restore();

  drawPlatform(275, 411, 78);
  drawPlatform(400, 391, 66);
  drawPlatform(520, 401, 84);
  drawPlatform(658, 382, 72);
  drawPlatform(751, 392, 55);
}

function drawTree(x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = "#342c4c";
  context.fillRect(-3, -28, 6, 32);
  context.fillStyle = "#5b497d";
  context.beginPath();
  context.moveTo(0, -72);
  context.lineTo(-19, -35);
  context.lineTo(19, -35);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(0, -56);
  context.lineTo(-24, -23);
  context.lineTo(24, -23);
  context.closePath();
  context.fillStyle = "#453765";
  context.fill();
  context.restore();
}

function drawPlayer() {
  const x = 183;
  const y = 432;

  context.save();
  context.translate(x, y);
  context.shadowColor = "rgba(207, 151, 255, 0.75)";
  context.shadowBlur = 18;

  context.fillStyle = "#c29bff";
  context.beginPath();
  context.ellipse(0, -8, 16, 22, 0, Math.PI, 0);
  context.lineTo(14, 0);
  context.lineTo(-14, 0);
  context.closePath();
  context.fill();
  context.shadowBlur = 0;

  context.fillStyle = "#e9c9ff";
  context.beginPath();
  context.arc(0, -36, 11, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#302543";
  context.beginPath();
  context.arc(0, -39, 12, Math.PI, Math.PI * 2);
  context.lineTo(11, -34);
  context.lineTo(-11, -34);
  context.closePath();
  context.fill();

  context.fillStyle = "#7deaff";
  context.beginPath();
  context.arc(4, -35, 1.4, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawParticles(time) {
  for (const particle of particles) {
    const drift = Math.sin(time * 0.45 + particle.phase) * 9;
    const float = Math.sin(time * 1.2 + particle.phase) * 8;
    const glow = 0.45 + (Math.sin(time * 2 + particle.phase) + 1) * 0.25;

    context.save();
    context.globalAlpha = glow;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 11;
    context.beginPath();
    context.arc(particle.x + drift, particle.y + float, particle.size, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

function drawScene(time = 0) {
  context.clearRect(0, 0, sceneWidth, sceneHeight);
  drawBackground(time);
  drawStars(time);

  drawCloud(125, 278, 152, 0.2, time, 2.2);
  drawCloud(481, 236, 132, 0.16, time, 1.3);
  drawCloud(861, 298, 184, 0.2, time, 1.7);

  drawIsland(45, 326, 115, 48, "#66788a");
  drawIsland(342, 299, 112, 48, "#6b6589");
  drawIsland(572, 335, 130, 57, "#63778a");
  drawIsland(869, 285, 105, 50, "#75648c");
  drawIsland(-35, 432, 315, 91, "#63517f");
  drawIsland(759, 404, 295, 88, "#65507f");

  drawBridge();

  drawTree(83, 428, 0.78);
  drawTree(275, 428, 0.58);
  drawTree(921, 400, 0.72);
  drawTree(393, 293, 0.37);
  drawTree(628, 328, 0.4);
  drawPlayer();
  drawParticles(time);

  const mist = context.createLinearGradient(0, 420, 0, sceneHeight);
  mist.addColorStop(0, "rgba(135, 118, 207, 0)");
  mist.addColorStop(1, "rgba(106, 98, 160, 0.18)");
  context.fillStyle = mist;
  context.fillRect(0, 420, sceneWidth, sceneHeight - 420);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(
    canvas.width / sceneWidth,
    0,
    0,
    canvas.height / sceneHeight,
    0,
    0
  );
  drawScene(performance.now() / 1000);
}

function animate(timestamp) {
  drawScene(timestamp / 1000);
  window.requestAnimationFrame(animate);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

if (!prefersReducedMotion) {
  window.requestAnimationFrame(animate);
}
