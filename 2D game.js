const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

const sceneWidth = 1000;
const sceneHeight = 562.5;

function drawBackground() {
  const sky = context.createLinearGradient(0, 0, 0, sceneHeight);
  sky.addColorStop(0, "#17152f");
  sky.addColorStop(0.55, "#282044");
  sky.addColorStop(1, "#17182e");
  context.fillStyle = sky;
  context.fillRect(0, 0, sceneWidth, sceneHeight);

  const moonGlow = context.createRadialGradient(746, 184, 8, 746, 184, 220);
  moonGlow.addColorStop(0, "rgba(151, 129, 255, 0.2)");
  moonGlow.addColorStop(1, "rgba(110, 91, 199, 0)");
  context.fillStyle = moonGlow;
  context.fillRect(490, 0, 510, 420);

  context.beginPath();
  context.arc(746, 179, 54, 0, Math.PI * 2);
  context.fillStyle = "#d9d4ff";
  context.shadowColor = "rgba(190, 177, 255, 0.8)";
  context.shadowBlur = 36;
  context.fill();
  context.shadowBlur = 0;

  context.beginPath();
  context.arc(768, 163, 48, 0, Math.PI * 2);
  context.fillStyle = "#24203e";
  context.fill();
}

function drawStars() {
  for (let i = 0; i < 75; i += 1) {
    const x = (i * 137 + 41) % sceneWidth;
    const y = (i * 79 + 23) % 310;
    const radius = i % 9 === 0 ? 1.8 : 0.9;

    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = i % 4 === 0
      ? "rgba(222, 190, 255, 0.85)"
      : "rgba(197, 211, 255, 0.65)";
    context.fill();

    if (i % 9 === 0) {
      context.fillRect(x - 4, y - 0.5, 8, 1);
      context.fillRect(x - 0.5, y - 4, 1, 8);
    }
  }
}

function drawCloud(x, y, width, opacity) {
  context.save();
  context.globalAlpha = opacity;
  context.fillStyle = "#7770a0";
  context.beginPath();
  context.ellipse(x, y, width * 0.5, 14, 0, 0, Math.PI * 2);
  context.ellipse(x - width * 0.2, y - 7, width * 0.25, 16, 0, 0, Math.PI * 2);
  context.ellipse(x + width * 0.16, y - 5, width * 0.29, 19, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawIsland(x, y, width, topColor) {
  context.save();
  context.shadowColor = "rgba(157, 109, 255, 0.36)";
  context.shadowBlur = 20;

  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + width, y);
  context.lineTo(x + width * 0.84, y + 22);
  context.lineTo(x + width * 0.62, y + 43);
  context.lineTo(x + width * 0.43, y + 65);
  context.lineTo(x + width * 0.25, y + 42);
  context.lineTo(x + width * 0.1, y + 29);
  context.closePath();

  const rock = context.createLinearGradient(0, y, 0, y + 68);
  rock.addColorStop(0, "#403557");
  rock.addColorStop(1, "#17182d");
  context.fillStyle = rock;
  context.fill();
  context.shadowBlur = 0;

  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width * 0.5, y - 15, x + width, y);
  context.quadraticCurveTo(x + width * 0.52, y + 15, x, y);
  context.closePath();
  context.fillStyle = topColor;
  context.fill();
  context.restore();
}

function drawPlatform(x, y, width) {
  context.save();
  context.shadowColor = "rgba(112, 213, 255, 0.72)";
  context.shadowBlur = 15;
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(x + width / 2, y - 10, x + width, y);
  context.lineTo(x + width - 8, y + 12);
  context.lineTo(x + 8, y + 12);
  context.closePath();

  const platformColor = context.createLinearGradient(0, y, 0, y + 14);
  platformColor.addColorStop(0, "#9feaff");
  platformColor.addColorStop(0.35, "#7187da");
  platformColor.addColorStop(1, "#413d7d");
  context.fillStyle = platformColor;
  context.fill();
  context.restore();

  context.fillStyle = "rgba(232, 199, 255, 0.8)";
  context.fillRect(x + width * 0.26, y + 4, width * 0.18, 2);
}

function drawBridge() {
  const bridgeGlow = context.createLinearGradient(240, 0, 805, 0);
  bridgeGlow.addColorStop(0, "rgba(188, 130, 255, 0.05)");
  bridgeGlow.addColorStop(0.5, "rgba(120, 211, 255, 0.42)");
  bridgeGlow.addColorStop(1, "rgba(188, 130, 255, 0.08)");

  context.save();
  context.shadowColor = "#b98bff";
  context.shadowBlur = 16;
  context.strokeStyle = bridgeGlow;
  context.lineWidth = 3;
  context.setLineDash([12, 9]);
  context.beginPath();
  context.moveTo(238, 399);
  context.bezierCurveTo(395, 376, 595, 417, 805, 390);
  context.stroke();
  context.setLineDash([]);
  context.restore();

  drawPlatform(275, 392, 78);
  drawPlatform(403, 382, 66);
  drawPlatform(522, 395, 84);
  drawPlatform(660, 385, 72);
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
  const y = 395;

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

function drawScene() {
  context.clearRect(0, 0, sceneWidth, sceneHeight);
  drawBackground();
  drawStars();
  drawCloud(161, 303, 138, 0.19);
  drawCloud(801, 302, 174, 0.17);

  drawIsland(-35, 413, 315, "#68528b");
  drawIsland(727, 409, 330, "#625080");
  drawBridge();

  drawTree(83, 389, 0.78);
  drawTree(274, 392, 0.58);
  drawTree(921, 386, 0.72);
  drawPlayer();

  context.fillStyle = "rgba(157, 131, 225, 0.12)";
  context.fillRect(0, 448, sceneWidth, 114.5);

  const mist = context.createLinearGradient(0, 420, 0, 562);
  mist.addColorStop(0, "rgba(135, 118, 207, 0)");
  mist.addColorStop(1, "rgba(106, 98, 160, 0.16)");
  context.fillStyle = mist;
  context.fillRect(0, 420, sceneWidth, 142.5);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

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
  drawScene();
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
