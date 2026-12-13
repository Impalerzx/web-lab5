'use strict';

function rgb(hex) {
  return [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
}

function mix(first, second, amount) {
  const end = rgb(second);
  const channels = rgb(first).map((channel, index) => Math.round(channel + (end[index] - channel) * amount));
  return 'rgb(' + channels.join(', ') + ')';
}

function luminance(hex) {
  const weights = [0.2126, 0.7152, 0.0722];
  return rgb(hex).reduce((total, byte, index) => {
    const channel = byte / 255;
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return total + linear * weights[index];
  }, 0);
}

function legibleColor(background, preferred) {
  const bg = luminance(background);
  const fg = luminance(preferred);
  const contrast = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
  if (contrast >= 4.5) return preferred;
  return bg > 0.179 ? '#000000' : '#ffffff';
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  } else {
    ctx.stroke();
  }
}

function vessel(ctx, body, glaze) {
  const outline = [
    [0, 59], [12, 63], [27, 58], [49, 53], [72, 65],
    [98, 88], [125, 102], [151, 105], [181, 97], [207, 79],
    [224, 56], [228, 51]
  ];

  function radius(y) {
    const i = outline.findIndex(([height]) => height >= y);
    if (i <= 0) return outline[i === 0 ? 0 : outline.length - 1][1];
    const [y0, r0] = outline[i - 1];
    const [y1, r1] = outline[i];
    const t = (y - y0) / (y1 - y0);
    return r0 + (r1 - r0) * t;
  }

  const shading = ctx.createLinearGradient(-105, 0, 109, 13);
  shading.addColorStop(0, mix(body, '#000000', .33));
  shading.addColorStop(.31, mix(body, glaze, .35));
  shading.addColorStop(.61, body);
  shading.addColorStop(1, mix(body, '#000000', .35));
  ctx.beginPath();
  ctx.moveTo(-radius(0), 0);
  for (let y = 1; y <= 228; y++) ctx.lineTo(-radius(y), y);
  ctx.quadraticCurveTo(0, 247, radius(228), 228);
  for (let y = 227; y >= 0; y--) ctx.lineTo(radius(y), y);
  ctx.closePath();
  ctx.fillStyle = shading;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let y = 6; y < 234; y += 6) {
    const r = radius(y);
    ctx.beginPath();
    ctx.ellipse(0, y, r + 1, r * .19, 0, .03, Math.PI - .03);
    ctx.lineWidth = y % 12 ? 1 : 1.6;
    ctx.strokeStyle = mix(body, glaze, y % 12 ? .62 : .46);
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, 0, 1, 59, 14, mix(body, glaze, .69));
  ellipse(ctx, 0, 1, 52, 10, mix(body, '#000000', .52));
  ctx.strokeStyle = mix(body, glaze, .43);
  ctx.lineWidth = 1;
  ellipse(ctx, 0, 1, 56, 12);
}

function drawArt(canvas, paper, ink) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mode = canvas.dataset.vessel;
  const hero = mode === 'hero';
  const social = mode === 'social';
  const background = social ? ink : paper;
  const body = legibleColor(background, social ? paper : ink);
  const glaze = social ? ink : paper;
  ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 540, 0, 0);
  ctx.clearRect(0, 0, 720, 540);

  if (hero) {
    const ground = ctx.createLinearGradient(0, 0, 720, 540);
    ground.addColorStop(0, '#faccaf');
    ground.addColorStop(1, '#e58a76');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 720, 540);
    ellipse(ctx, 384, 264, 182, 182, '#ea8067');
    ctx.strokeStyle = '#72434c80';
    ctx.lineWidth = 1;
    ellipse(ctx, 384, 264, 202, 202);
    ctx.save();
    ctx.translate(380, 287);
    ctx.rotate(-.27);
    ellipse(ctx, 0, 0, 270, 99);
    ellipse(ctx, 0, 0, 285, 116);
    ctx.restore();
    // A repeatable grain keeps the print-like finish consistent.
    let seed = 83;
    ctx.fillStyle = '#3a233319';
    for (let dot = 0; dot < 8500; dot++) {
      seed = (seed * 16807) % 2147483647;
      const x = seed % 720;
      seed = (seed * 16807) % 2147483647;
      ctx.fillRect(x, seed % 540, 1, 1);
    }
  } else {
    ellipse(ctx, 365, 270, 189, 189, mix(background, body, .17));
    ctx.strokeStyle = mix(background, body, .48);
    ctx.lineWidth = 1.4;
    ellipse(ctx, 365, 270, 205, 205);
    ellipse(ctx, 365, 270, 221, 130);
  }

  ctx.save();
  ctx.translate(363, 103);
  ctx.rotate(hero ? -.20 : -.26);
  ctx.scale(1.43, 1.43);
  vessel(ctx, body, hero ? '#f5ae9c' : glaze);
  ctx.restore();
}

drawArt(document.querySelector('[data-vessel=hero]'), '#f6ab93', '#2b253f');
