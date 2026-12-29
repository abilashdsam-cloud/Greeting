"use client";

import * as THREE from "three";
import type { ExpressionType } from "@/types/character";

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function finalizeTexture(
  key: string,
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getWoodTexture(tone: "warm" | "dark" | "bench" | "door" = "warm"): THREE.CanvasTexture {
  const key = `wood-${tone}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 512);
  const palettes = {
    warm: ["#8e5a31", "#764622", "#a56f42"],
    dark: ["#3e2718", "#2d1b10", "#543520"],
    bench: ["#9a683a", "#7f522a", "#b07d4c"],
    door: ["#6e4223", "#563218", "#83522f"],
  };
  const [base, dark, light] = palettes[tone];
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) {
    const y = (i / 120) * 512;
    ctx.strokeStyle = i % 3 === 0 ? light : dark;
    ctx.globalAlpha = 0.08 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.14;
    ctx.lineWidth = 1 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.015 + i * 0.35) * 4.5);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = dark;
  for (let p = 0; p < 5; p++) {
    ctx.fillRect(0, p * 102, 512, 2);
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(key, c, 2, 2);
}

export function getPlasterWallTexture(color = "#eadcc4", accent = "#d7c3a4"): THREE.CanvasTexture {
  const key = `plaster-${color}-${accent}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137 + Math.floor(i / 7) * 29) % 512;
    const r = 4 + (i % 16);
    ctx.fillStyle = i % 2 === 0 ? accent : "#ffffff";
    ctx.globalAlpha = i % 2 === 0 ? 0.05 : 0.025;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(key, c, 2, 1);
}

export function getTerrazzoFloorTexture(baseColor = "#cbbda6"): THREE.CanvasTexture {
  const key = `terrazzo-${baseColor}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);
  const specks = ["#9f8f79", "#dfd4c1", "#7e6e5b", "#b69878", "#e8dfd0"];
  for (let i = 0; i < 1100; i++) {
    const x = (i * 97 + (i % 13) * 19) % 512;
    const y = (i * 193 + (i % 7) * 31) % 512;
    const sz = 2 + (i % 5);
    ctx.fillStyle = specks[i % specks.length];
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x, y, sz, sz);
  }
  // subtle tile grid
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "#6d5d4a";
  ctx.lineWidth = 3;
  for (let t = 0; t <= 512; t += 128) {
    ctx.beginPath();
    ctx.moveTo(t, 0);
    ctx.lineTo(t, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, t);
    ctx.lineTo(512, t);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(key, c, 4, 4);
}

export function getTerracottaRoofTexture(): THREE.CanvasTexture {
  const key = "terracotta-roof";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#9c4d32";
  ctx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) {
    const grad = ctx.createLinearGradient(x, 0, x + 32, 0);
    grad.addColorStop(0, "#71331f");
    grad.addColorStop(0.5, "#be6543");
    grad.addColorStop(1, "#6b2f1c");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 32, 512);
  }
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = "rgba(35, 12, 6, 0.25)";
    ctx.fillRect(0, y, 512, 6);
  }
  return finalizeTexture(key, c, 4, 2);
}

export function getChalkboardTexture(titleText: string, subtitleText: string, dateText: string): THREE.CanvasTexture {
  const key = `chalkboard-${titleText}-${subtitleText}-${dateText}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(1024, 512);
  // Dark green dusty slate
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, "#1f342a");
  grad.addColorStop(0.5, "#253e32");
  grad.addColorStop(1, "#1c2e25");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Chalk dust smudges
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = "#e8ede9";
    ctx.globalAlpha = 0.015 + (i % 4) * 0.008;
    ctx.beginPath();
    ctx.ellipse((i * 89) % 1024, (i * 53) % 512, 65, 22, (i % 5) * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 0.88;
  ctx.fillStyle = "#edf0ea";
  ctx.font = "italic 34px Georgia, serif";
  ctx.fillText(dateText, 58, 72);

  ctx.textAlign = "center";
  ctx.font = "bold 76px Georgia, serif";
  ctx.fillText(titleText, 512, 220);

  ctx.font = "36px Georgia, serif";
  ctx.globalAlpha = 0.8;
  ctx.fillText(subtitleText, 512, 295);

  // Decorative chalk underline & little star
  ctx.strokeStyle = "#e8eadf";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(270, 322);
  ctx.lineTo(754, 322);
  ctx.stroke();

  ctx.font = "28px Georgia, serif";
  ctx.fillStyle = "#f2dda2";
  ctx.globalAlpha = 0.8;
  ctx.fillText("A  B  C   •   1  2  3   •   Welcome Back", 512, 405);
  ctx.globalAlpha = 1;
  return finalizeTexture(key, c);
}

export function getBookCoverTexture(): THREE.CanvasTexture {
  const key = "storybook-cover";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(1024, 1400);
  const grad = ctx.createRadialGradient(512, 640, 120, 512, 700, 900);
  grad.addColorStop(0, "#5e2920");
  grad.addColorStop(0.6, "#3f1a15");
  grad.addColorStop(1, "#27100c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1400);

  // Subtle leather grain
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#7a3b2c" : "#190a07";
    ctx.globalAlpha = 0.06;
    ctx.fillRect((i * 179) % 1024, (i * 251) % 1400, 4, 4);
  }

  // Gold double border
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = "#dfba6f";
  ctx.lineWidth = 10;
  ctx.strokeRect(72, 86, 880, 1228);
  ctx.lineWidth = 3;
  ctx.strokeRect(98, 112, 828, 1176);

  // Corner flourishes
  const corners: [number, number][] = [
    [118, 132],
    [906, 132],
    [118, 1268],
    [906, 1268],
  ];
  ctx.fillStyle = "#e8c882";
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center embossed title
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2d694";
  ctx.font = "bold 124px Georgia, serif";
  ctx.fillText("SONG", 512, 540);

  ctx.strokeStyle = "#dfba6f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(280, 600);
  ctx.lineTo(744, 600);
  ctx.stroke();

  ctx.font = "italic 58px Georgia, serif";
  ctx.fillStyle = "#edd091";
  ctx.fillText("The Story of Us", 512, 690);

  ctx.font = "36px Georgia, serif";
  ctx.fillStyle = "#d8b46d";
  ctx.fillText("Since June 2008", 512, 790);

  ctx.font = "italic 28px Georgia, serif";
  ctx.fillStyle = "#c9a562";
  ctx.fillText("Phase I • Childhood Chapters", 512, 1140);
  ctx.globalAlpha = 1;
  return finalizeTexture(key, c);
}

export function getBookPageTexture(side: "left" | "right"): THREE.CanvasTexture {
  const key = `storybook-page-${side}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(768, 1024);
  const grad = ctx.createLinearGradient(side === "left" ? 768 : 0, 0, side === "left" ? 0 : 768, 0);
  grad.addColorStop(0, "#d9c59d");
  grad.addColorStop(0.18, "#f3e6ca");
  grad.addColorStop(1, "#efe0be");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  ctx.fillStyle = "#6e4e32";
  ctx.textAlign = "center";
  if (side === "left") {
    ctx.font = "italic 34px Georgia, serif";
    ctx.fillText("Chapter I", 384, 320);
    ctx.font = "bold 50px Georgia, serif";
    ctx.fillText("The Beginning", 384, 410);
    ctx.font = "italic 28px Georgia, serif";
    ctx.fillStyle = "#8d6744";
    ctx.fillText("June 2008 • UKG", 384, 490);
  } else {
    ctx.font = "italic 30px Georgia, serif";
    ctx.fillText("“Some memories never fade,", 384, 380);
    ctx.fillText("no matter how many years pass.”", 384, 435);
    ctx.font = "28px Georgia, serif";
    ctx.fillStyle = "#9c7045";
    ctx.fillText("— Page 1 —", 384, 920);
  }
  return finalizeTexture(key, c);
}

export function getDoorSignTexture(label: string, sublabel: string, accent = "#dfba6f"): THREE.CanvasTexture {
  const key = `doorsign-${label}-${sublabel}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 220);
  ctx.fillStyle = "#1f2e28";
  ctx.fillRect(0, 0, 512, 220);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 196);
  ctx.fillStyle = "#f4e7c6";
  ctx.textAlign = "center";
  ctx.font = "bold 58px Georgia, serif";
  ctx.fillText(label, 256, 108);
  ctx.font = "italic 30px Georgia, serif";
  ctx.fillStyle = accent;
  ctx.fillText(sublabel, 256, 165);
  return finalizeTexture(key, c);
}

export function getCalendarPageTexture(month: string, year: string): THREE.CanvasTexture {
  const key = `cal-${month}-${year}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(512, 640);
  ctx.fillStyle = "#f6efe0";
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = "#8c332d";
  ctx.fillRect(0, 0, 512, 150);
  ctx.fillStyle = "#f9efdd";
  ctx.textAlign = "center";
  ctx.font = "bold 58px Georgia, serif";
  ctx.fillText(month.toUpperCase(), 256, 95);
  ctx.fillStyle = "#4b3828";
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText(year, 256, 225);

  ctx.font = "26px sans-serif";
  ctx.fillStyle = "#6c5a49";
  let day = 1;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      if (day > 30) break;
      ctx.fillText(String(day), 56 + col * 66, 300 + row * 62);
      day++;
    }
  }
  return finalizeTexture(key, c);
}

export function getGlowParticleTexture(): THREE.CanvasTexture {
  const key = "glow-particle";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, "rgba(255, 244, 210, 1)");
  grad.addColorStop(0.3, "rgba(245, 198, 118, 0.72)");
  grad.addColorStop(0.7, "rgba(220, 150, 72, 0.16)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(key, c);
}

export function getSoftShadowTexture(): THREE.CanvasTexture {
  const key = "soft-shadow";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, "rgba(25, 15, 8, 0.42)");
  grad.addColorStop(1, "rgba(25, 15, 8, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(key, c, 1, 1, false);
}

/**
 * Authentic South Indian school uniform shirt fabric:
 * maroon base with tightly spaced black micro-checks.
 */
export function getMaroonMicroCheckTexture(): THREE.CanvasTexture {
  const key = "maroon-micro-check";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#6e1f28";
  ctx.fillRect(0, 0, 256, 256);

  // Tightly spaced vertical & horizontal black micro-check weave
  ctx.fillStyle = "rgba(18, 11, 12, 0.62)";
  for (let x = 0; x < 256; x += 8) {
    ctx.fillRect(x, 0, 2, 256);
  }
  for (let y = 0; y < 256; y += 8) {
    ctx.fillRect(0, y, 256, 2);
  }
  // Secondary fine weave intersection accent
  ctx.fillStyle = "rgba(135, 42, 52, 0.25)";
  for (let x = 4; x < 256; x += 8) {
    ctx.fillRect(x, 0, 1, 256);
  }
  return finalizeTexture(key, c, 2, 2, true);
}

/**
 * Decorative cultural program stage backdrop texture with warm soft curtains,
 * golden arch motif, and subtle stars.
 */
export function getStageBackdropTexture(festive = false): THREE.CanvasTexture {
  const key = `stage-backdrop-${festive ? "festive" : "angel"}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(1024, 512);
  const grad = ctx.createRadialGradient(512, 240, 40, 512, 280, 620);
  if (festive) {
    grad.addColorStop(0, "#4c2b59");
    grad.addColorStop(0.55, "#2b1d42");
    grad.addColorStop(1, "#181026");
  } else {
    grad.addColorStop(0, "#2f3d63");
    grad.addColorStop(0.6, "#1b2442");
    grad.addColorStop(1, "#101629");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Elegant golden ornamental arches
  ctx.strokeStyle = festive ? "rgba(242, 198, 106, 0.45)" : "rgba(245, 224, 175, 0.35)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(512, 420, 340, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(512, 420, 290, Math.PI, 0);
  ctx.stroke();

  // Scattered gentle stars / bokeh dots
  for (let i = 0; i < 65; i++) {
    const x = (i * 157 + 41) % 980 + 22;
    const y = (i * 97 + 23) % 360 + 20;
    const r = 1.8 + (i % 4) * 1.1;
    ctx.fillStyle = festive ? "#ffd98c" : "#fff4d4";
    ctx.globalAlpha = 0.28 + ((i * 13) % 10) * 0.055;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Cultural event banner text subtly across upper arch
  ctx.textAlign = "center";
  ctx.fillStyle = festive ? "#f4d28b" : "#f7ebd2";
  ctx.font = "italic 34px Georgia, serif";
  ctx.fillText(festive ? "Annual Day Celebrations" : "School Cultural Program", 512, 104);
  return finalizeTexture(key, c);
}

/**
 * Water surface ripple texture for the school courtyard fountain.
 */
export function getWaterTexture(): THREE.CanvasTexture {
  const key = "fountain-water";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  grad.addColorStop(0, "#8ad6ed");
  grad.addColorStop(0.55, "#4ca9cf");
  grad.addColorStop(1, "#2f7da3");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 3;
  [28, 56, 86, 110].forEach((r) => {
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  return finalizeTexture(key, c);
}

/**
 * Customizable outdoor birthday poster texture for Scene 18 (Residential Quarters).
 * Uses configurable placeholders — never invent actual sister's name or date.
 */
export function getBirthdayPosterTexture(
  sisterName: string,
  birthdayDate: string,
  heading = "Happy Birthday"
): THREE.CanvasTexture {
  const key = `bday-poster-${sisterName}-${birthdayDate}-${heading}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(768, 512);

  // Warm cream & pastel peach poster backdrop
  const grad = ctx.createLinearGradient(0, 0, 768, 512);
  grad.addColorStop(0, "#fff5e4");
  grad.addColorStop(0.5, "#fde5c8");
  grad.addColorStop(1, "#f9d6c2");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 512);

  // Festive border
  ctx.strokeStyle = "#c85b6a";
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, 728, 472);
  ctx.strokeStyle = "#e0ab4f";
  ctx.lineWidth = 4;
  ctx.strokeRect(38, 38, 692, 436);

  // Decorative bunting triangles across top
  const buntingColors = ["#d95b6c", "#e5a93c", "#4b89a8", "#5f966a", "#b86d9b"];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = buntingColors[i % buntingColors.length];
    ctx.beginPath();
    ctx.moveTo(48 + i * 67, 44);
    ctx.lineTo(115 + i * 67, 44);
    ctx.lineTo(81 + i * 67, 102);
    ctx.closePath();
    ctx.fill();
  }

  // Soft balloons flanking sides
  const balloons = [
    { x: 112, y: 270, col: "#e06d7d" },
    { x: 158, y: 315, col: "#e6b44e" },
    { x: 656, y: 265, col: "#528db0" },
    { x: 610, y: 318, col: "#d9826c" },
  ];
  for (const b of balloons) {
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6e5648";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + 42);
    ctx.quadraticCurveTo(b.x + 8, b.y + 72, b.x - 4, b.y + 100);
    ctx.stroke();
  }

  // Heading, Sister Name placeholder & Birthday Date placeholder
  ctx.textAlign = "center";
  ctx.fillStyle = "#b0394e";
  ctx.font = "italic bold 56px Georgia, serif";
  ctx.fillText(heading, 384, 195);

  ctx.fillStyle = "#3a2520";
  ctx.font = "bold 52px Georgia, serif";
  ctx.fillText(sisterName, 384, 285);

  ctx.fillStyle = "#8a4d2c";
  ctx.font = "italic 34px Georgia, serif";
  ctx.fillText(birthdayDate, 384, 348);

  ctx.fillStyle = "#6e5042";
  ctx.font = "24px Georgia, serif";
  ctx.fillText("Wishing you smiles & happiness!", 384, 415);

  return finalizeTexture(key, c);
}

/**
 * Classroom notebook cover & lined page texture for 3D desk props.
 */
export function getNotebookCoverTexture(label: string, color = "#3d6b8e"): THREE.CanvasTexture {
  const key = `nb-cover-${label}-${color}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const [c, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = "#f7eedb";
  ctx.fillRect(42, 68, 172, 108);
  ctx.strokeStyle = "#7a5e44";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 74, 160, 96);
  ctx.fillStyle = "#2e2018";
  ctx.textAlign = "center";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText(label, 128, 130);
  return finalizeTexture(key, c);
}

export function getFaceTexture(
  skinTone: string,
  expression: ExpressionType,
  blinking: boolean,
  bindiColor?: string,
  mustache?: boolean
): THREE.CanvasTexture {
  const key = `face-${skinTone}-${expression}-${blinking ? 1 : 0}-${bindiColor ?? ""}-${mustache ? 1 : 0}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 256, 256);

  // Soft warm cheeks
  ctx.fillStyle = expression === "laughing" || expression === "smiling" || expression === "shy"
    ? "rgba(218, 108, 100, 0.32)"
    : "rgba(205, 105, 95, 0.18)";
  ctx.beginPath();
  ctx.ellipse(72, 156, 22, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(184, 156, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Optional bindi
  if (bindiColor) {
    ctx.fillStyle = bindiColor;
    ctx.beginPath();
    ctx.arc(128, 86, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  ctx.strokeStyle = "#261a14";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  if (expression === "surprised") {
    ctx.beginPath();
    ctx.arc(88, 104, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(168, 104, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expression === "sad" || expression === "crying") {
    ctx.beginPath();
    ctx.moveTo(68, 108);
    ctx.lineTo(106, 98);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(188, 108);
    ctx.lineTo(150, 98);
    ctx.stroke();
  } else if (expression === "determined") {
    ctx.beginPath();
    ctx.moveTo(68, 98);
    ctx.lineTo(108, 106);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(188, 98);
    ctx.lineTo(148, 106);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(70, 104);
    ctx.quadraticCurveTo(88, 96, 106, 103);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(150, 103);
    ctx.quadraticCurveTo(168, 96, 186, 104);
    ctx.stroke();
  }

  // Eyes
  const drawClosedEye = (cx: number, cy: number, happy: boolean) => {
    ctx.strokeStyle = "#201510";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    if (happy) {
      ctx.arc(cx, cy + 4, 14, Math.PI * 1.1, Math.PI * 1.9);
    } else {
      ctx.arc(cx, cy - 2, 14, Math.PI * 0.15, Math.PI * 0.85);
    }
    ctx.stroke();
  };

  const drawOpenEye = (cx: number, cy: number, big: boolean) => {
    const rx = big ? 17 : 15;
    const ry = big ? 19 : 16;
    ctx.fillStyle = "#faf6f0";
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#221611";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 1, big ? 10.5 : 9.5, big ? 11.5 : 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular catchlights for warm animated-film appeal
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx - 3.5, cy - 3.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 3, cy + 3.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  };

  if (blinking || expression === "laughing") {
    drawClosedEye(88, 128, expression === "laughing");
    drawClosedEye(168, 128, expression === "laughing");
  } else if (expression === "crying") {
    drawClosedEye(88, 130, false);
    drawClosedEye(168, 130, false);
  } else {
    drawOpenEye(88, 128, expression === "surprised");
    drawOpenEye(168, 128, expression === "surprised");
  }

  // Tears when crying
  if (expression === "crying") {
    ctx.fillStyle = "rgba(155, 212, 245, 0.88)";
    ctx.beginPath();
    ctx.ellipse(80, 152, 5, 11, -0.15, 0, Math.PI * 2);
    ctx.ellipse(176, 152, 5, 11, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft tiny nose
  ctx.strokeStyle = "rgba(85, 50, 30, 0.45)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(128, 152, 7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  // Optional mustache (father / uncle)
  if (mustache) {
    ctx.fillStyle = "#221a16";
    ctx.beginPath();
    ctx.moveTo(128, 166);
    ctx.quadraticCurveTo(106, 162, 96, 174);
    ctx.quadraticCurveTo(116, 178, 128, 173);
    ctx.quadraticCurveTo(140, 178, 160, 174);
    ctx.quadraticCurveTo(150, 162, 128, 166);
    ctx.fill();
  }

  // Mouth
  ctx.strokeStyle = "#5c2a24";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  if (expression === "smiling" || expression === "shy" || expression === "playful") {
    ctx.beginPath();
    ctx.arc(expression === "playful" ? 134 : 128, 168, 22, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
  } else if (expression === "laughing") {
    ctx.fillStyle = "#8f3430";
    ctx.beginPath();
    ctx.arc(128, 174, 24, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f9f3ea";
    ctx.fillRect(108, 174, 40, 8);
  } else if (expression === "surprised") {
    ctx.fillStyle = "#7c322e";
    ctx.beginPath();
    ctx.ellipse(128, 184, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === "confused") {
    ctx.beginPath();
    ctx.moveTo(106, 184);
    ctx.quadraticCurveTo(122, 176, 134, 186);
    ctx.quadraticCurveTo(144, 192, 152, 182);
    ctx.stroke();
  } else if (expression === "pouting") {
    ctx.beginPath();
    ctx.arc(128, 194, 14, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expression === "sad" || expression === "crying") {
    ctx.beginPath();
    ctx.arc(128, 200, 19, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else if (expression === "talking") {
    ctx.fillStyle = "#7c322e";
    ctx.beginPath();
    ctx.ellipse(128, 182, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(128, 172, 16, Math.PI * 0.25, Math.PI * 0.75);
    ctx.stroke();
  }

  return finalizeTexture(key, c);
}
