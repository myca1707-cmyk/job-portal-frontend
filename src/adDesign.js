// Draws a CoreTech Talents job ad on a <canvas>, in the Premium corporate theme.
// Sizes: YouTube Short (1080x1920, vertical) and WhatsApp (1080x1080, square).

export const AD_SIZES = {
  youtube: { w: 1080, h: 1920, label: "YouTube Short (1080 × 1920)", file: "youtube-short" },
  whatsapp: { w: 1080, h: 1080, label: "WhatsApp (1080 × 1080)", file: "whatsapp" },
};

const FONT = "Manrope, 'Segoe UI', Arial, sans-serif";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Wrap text into lines that fit maxWidth; returns at most maxLines lines (last one gets "…")
function wrap(ctx, text, maxWidth, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !line) line = test;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (ctx.measureText(last + "…").width > maxWidth && last.length > 1) last = last.slice(0, -1);
    kept[maxLines - 1] = last + "…";
    return kept;
  }
  return lines;
}

export function drawAd(canvas, ad, sizeKey) {
  const { w, h } = AD_SIZES[sizeKey];
  const tall = sizeKey === "youtube";
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const job = ad.job || {};
  const pad = 80;

  // Background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#17153B");
  bg.addColorStop(0.55, "#312E81");
  bg.addColorStop(1, "#6D28D9");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // soft circles
  ctx.fillStyle = "rgba(196,181,253,0.10)";
  ctx.beginPath(); ctx.arc(w - 60, 120, 260, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(40, h - 80, 220, 0, Math.PI * 2); ctx.fill();

  let y = tall ? 150 : 90;

  // Brand
  ctx.fillStyle = "#C4B5FD";
  ctx.font = `800 ${tall ? 38 : 32}px ${FONT}`;
  ctx.textBaseline = "top";
  ctx.fillText("CORETECH TALENTS", pad, y);
  y += tall ? 90 : 70;

  // "We're hiring" pill
  ctx.font = `800 ${tall ? 36 : 30}px ${FONT}`;
  const pill = "WE'RE HIRING";
  const pw = ctx.measureText(pill).width + 56;
  const ph = tall ? 70 : 58;
  ctx.fillStyle = "#FBBF24";
  roundRect(ctx, pad, y, pw, ph, ph / 2);
  ctx.fill();
  ctx.fillStyle = "#17153B";
  ctx.fillText(pill, pad + 28, y + (ph - (tall ? 36 : 30)) / 2 + 2);
  y += ph + (tall ? 60 : 40);

  // Headline
  const headSize = tall ? 92 : 64;
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 ${headSize}px ${FONT}`;
  for (const line of wrap(ctx, ad.ad_headline || `We're hiring: ${job.title || ""}`, w - pad * 2, tall ? 4 : 2)) {
    ctx.fillText(line, pad, y);
    y += headSize * 1.15;
  }
  y += tall ? 20 : 10;

  // Tagline
  if (ad.ad_tagline) {
    const tagSize = tall ? 44 : 36;
    ctx.fillStyle = "#DDD6FE";
    ctx.font = `600 ${tagSize}px ${FONT}`;
    for (const line of wrap(ctx, ad.ad_tagline, w - pad * 2, 2)) {
      ctx.fillText(line, pad, y);
      y += tagSize * 1.3;
    }
  }
  y += tall ? 60 : 30;

  // Detail card
  const rows = [
    ["Location", job.location],
    ["Salary", job.salary],
    ["Experience", job.experience_required],
    ["Job type", [job.employment_type, job.shift, job.work_mode].filter(Boolean).join(" · ")],
  ].filter(([, v]) => v).slice(0, tall ? 4 : 3);
  const rowH = tall ? 112 : 76;
  const showSkills = tall && job.skills_required;
  const skills = showSkills ? job.skills_required.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 6) : [];
  const cardH = rows.length * rowH + (skills.length ? 190 : 0) + 40;
  if (rows.length || skills.length) {
    ctx.fillStyle = "rgba(255,255,255,0.97)";
    roundRect(ctx, pad, y, w - pad * 2, cardH, 36);
    ctx.fill();
    let ry = y + 28;
    rows.forEach(([label, value], i) => {
      ctx.fillStyle = "#6D6B80";
      ctx.font = `700 ${tall ? 28 : 24}px ${FONT}`;
      ctx.fillText(label.toUpperCase(), pad + 44, ry + 8);
      ctx.fillStyle = "#17153B";
      ctx.font = `800 ${tall ? 42 : 34}px ${FONT}`;
      const v = wrap(ctx, value, w - pad * 2 - 88, 1)[0];
      ctx.fillText(v, pad + 44, ry + (tall ? 46 : 38));
      if (i < rows.length - 1 || skills.length) {
        ctx.fillStyle = "#E3E2EC";
        ctx.fillRect(pad + 44, ry + rowH - 8, w - pad * 2 - 88, 2);
      }
      ry += rowH;
    });
    if (skills.length) {
      ctx.fillStyle = "#6D6B80";
      ctx.font = `700 28px ${FONT}`;
      ctx.fillText("SKILLS", pad + 44, ry + 14);
      let sx = pad + 44;
      let sy = ry + 60;
      ctx.font = `700 30px ${FONT}`;
      for (const s of skills) {
        const sw = ctx.measureText(s).width + 44;
        if (sx + sw > w - pad - 44) { sx = pad + 44; sy += 64; }
        if (sy > ry + 150) break;
        ctx.fillStyle = "#F2F0FD";
        roundRect(ctx, sx, sy, sw, 52, 26);
        ctx.fill();
        ctx.fillStyle = "#3F31B5";
        ctx.fillText(s, sx + 22, sy + 10);
        sx += sw + 14;
      }
    }
    y += cardH;
  }

  // Call to action (pinned near the bottom)
  const ctaH = tall ? 130 : 104;
  const footH = tall ? 150 : 100;
  const ctaY = h - footH - ctaH - (tall ? 60 : 20);
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, pad, ctaY, w - pad * 2, ctaH, ctaH / 2);
  ctx.fill();
  ctx.fillStyle = "#4338CA";
  ctx.font = `800 ${tall ? 46 : 38}px ${FONT}`;
  const cta = wrap(ctx, ad.ad_cta || "Apply free on coretechtalents.com", w - pad * 2 - 80, 1)[0];
  ctx.textAlign = "center";
  ctx.fillText(cta, w / 2, ctaY + (ctaH - (tall ? 46 : 38)) / 2);

  // Footer: Job ID + no-fee line
  ctx.fillStyle = "#C4B5FD";
  ctx.font = `700 ${tall ? 32 : 26}px ${FONT}`;
  const foot1 = job.job_code ? `Job ID ${job.job_code}` : "coretechtalents.com";
  ctx.fillText(foot1, w / 2, h - footH + (tall ? 20 : 8));
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = `600 ${tall ? 28 : 22}px ${FONT}`;
  ctx.fillText("CoreTech Talents never asks candidates for money", w / 2, h - footH + (tall ? 68 : 44));
  ctx.textAlign = "left";
}

export async function downloadAd(ad, sizeKey) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const canvas = document.createElement("canvas");
  drawAd(canvas, ad, sizeKey);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${ad.request_code || "coretech-ad"}-${AD_SIZES[sizeKey].file}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
