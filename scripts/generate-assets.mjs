import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodeRgbaPng(width, height, rgba) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function pointInTri(px, py, a, b, c) {
  const d1 = (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
  const d2 = (px - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (py - c[1]);
  const d3 = (px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1]);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function distToSegment(px, py, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / lenSq));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}

function roundedRectDist(px, py, cx, cy, halfW, halfH, r) {
  const dx = Math.max(Math.abs(px - cx) - halfW + r, 0);
  const dy = Math.max(Math.abs(py - cy) - halfH + r, 0);
  return Math.hypot(dx, dy) - r;
}

function renderObsidianIconPng(size = 256) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = size / 256;

  // Faceted hexagonal crystal coordinates in 256x256 space
  const top = [128, 36];
  const upperLeft = [58, 84];
  const upperRight = [198, 84];
  const lowerLeft = [58, 172];
  const lowerRight = [198, 172];
  const bottom = [128, 220];
  const innerTop = [128, 88];
  const innerLeft = [92, 128];
  const innerRight = [164, 128];
  const innerBottom = [128, 174];

  const facets = [
    { pts: [top, upperLeft, innerLeft], color: [34, 33, 42] },
    { pts: [top, innerLeft, innerTop], color: [46, 44, 56] },
    { pts: [top, innerTop, innerRight], color: [29, 28, 36] },
    { pts: [top, innerRight, upperRight], color: [21, 20, 26] },
    { pts: [upperLeft, lowerLeft, innerLeft], color: [24, 23, 30] },
    { pts: [upperRight, innerRight, lowerRight], color: [16, 15, 20] },
    { pts: [innerTop, innerLeft, innerBottom], color: [38, 36, 46] },
    { pts: [innerTop, innerBottom, innerRight], color: [26, 25, 32] },
    { pts: [innerLeft, lowerLeft, bottom], color: [19, 18, 24] },
    { pts: [innerLeft, bottom, innerBottom], color: [29, 28, 35] },
    { pts: [innerBottom, bottom, innerRight], color: [18, 17, 23] },
    { pts: [innerRight, bottom, lowerRight], color: [13, 13, 17] },
  ];

  const goldEdges = [
    [top, upperLeft, 2.8],
    [upperLeft, lowerLeft, 2.8],
    [lowerLeft, bottom, 2.8],
    [bottom, lowerRight, 2.8],
    [lowerRight, upperRight, 2.8],
    [upperRight, top, 2.8],
    [top, innerTop, 2.0],
    [innerTop, innerLeft, 2.0],
    [innerTop, innerRight, 2.0],
    [innerLeft, innerBottom, 2.0],
    [innerRight, innerBottom, 2.0],
    [innerBottom, bottom, 2.0],
    [upperLeft, innerLeft, 1.4],
    [upperRight, innerRight, 1.4],
  ];

  const sub = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < sub; sy++) {
        for (let sx = 0; sx < sub; sx++) {
          const px = (x + (sx + 0.5) / sub) / scale;
          const py = (y + (sy + 0.5) / sub) / scale;

          const cardDist = roundedRectDist(px, py, 128, 128, 118, 118, 34);
          if (cardDist > 0.75) {
            continue;
          }
          const cardAlpha = cardDist < -0.75 ? 1 : Math.max(0, Math.min(1, 0.5 - cardDist));

          // Base dark obsidian surface with subtle radial vignette
          const radial = Math.min(1, Math.hypot(px - 128, py - 110) / 145);
          let r = 17 - radial * 7;
          let g = 17 - radial * 7;
          let b = 21 - radial * 9;

          // Subtle gold rim on rounded tile border
          const borderDist = Math.abs(cardDist + 2.2);
          if (borderDist < 1.5) {
            const blend = 1 - borderDist / 1.5;
            r = r * (1 - blend * 0.45) + 125 * (blend * 0.45);
            g = g * (1 - blend * 0.45) + 99 * (blend * 0.45);
            b = b * (1 - blend * 0.45) + 52 * (blend * 0.45);
          }

          for (const facet of facets) {
            if (pointInTri(px, py, facet.pts[0], facet.pts[1], facet.pts[2])) {
              [r, g, b] = facet.color;
              break;
            }
          }

          // Champagne gold bevel lines
          let edgeStrength = 0;
          let highlight = false;
          for (const [a, bPt, halfWidth] of goldEdges) {
            const d = distToSegment(px, py, a, bPt);
            if (d < halfWidth) {
              const s = Math.min(1, (halfWidth - d) / 1.15);
              if (s > edgeStrength) {
                edgeStrength = s;
                highlight = halfWidth >= 2.5 && (a[1] < 130 || bPt[1] < 130);
              }
            }
          }

          if (edgeStrength > 0) {
            const target = highlight ? [226, 189, 120] : [206, 164, 92];
            r = r * (1 - edgeStrength) + target[0] * edgeStrength;
            g = g * (1 - edgeStrength) + target[1] * edgeStrength;
            b = b * (1 - edgeStrength) + target[2] * edgeStrength;
          }

          rAcc += r * cardAlpha;
          gAcc += g * cardAlpha;
          bAcc += b * cardAlpha;
          aAcc += cardAlpha;
        }
      }

      const samples = sub * sub;
      const idx = (y * size + x) * 4;
      const alpha = aAcc / samples;
      rgba[idx] = alpha > 0 ? Math.round(rAcc / aAcc) : 0;
      rgba[idx + 1] = alpha > 0 ? Math.round(gAcc / aAcc) : 0;
      rgba[idx + 2] = alpha > 0 ? Math.round(bAcc / aAcc) : 0;
      rgba[idx + 3] = Math.round(alpha * 255);
    }
  }

  return encodeRgbaPng(size, size, rgba);
}

function writeOut(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none">
  <rect x="10" y="10" width="236" height="236" rx="34" fill="#0B0B0D" stroke="#7A6237" stroke-width="2.5"/>
  <polygon points="128,36 58,84 92,128" fill="#22212A"/>
  <polygon points="128,36 92,128 128,88" fill="#2E2C38"/>
  <polygon points="128,36 128,88 164,128" fill="#1D1C24"/>
  <polygon points="128,36 164,128 198,84" fill="#15141A"/>
  <polygon points="58,84 58,172 92,128" fill="#18171E"/>
  <polygon points="198,84 164,128 198,172" fill="#100F14"/>
  <polygon points="128,88 92,128 128,174" fill="#26242E"/>
  <polygon points="128,88 128,174 164,128" fill="#1A1920"/>
  <polygon points="92,128 58,172 128,220" fill="#131218"/>
  <polygon points="92,128 128,220 128,174" fill="#1D1C23"/>
  <polygon points="128,174 128,220 164,128" fill="#121117"/>
  <polygon points="164,128 128,220 198,172" fill="#0D0D11"/>
  <polygon points="128,36 58,84 58,172 128,220 198,172 198,84" stroke="#E2BD78" stroke-width="4" stroke-linejoin="round"/>
  <path d="M128 36V88L92 128L128 174V220M128 88L164 128L128 174M58 84L92 128M198 84L164 128" stroke="#D6AD60" stroke-width="2.5" stroke-linejoin="round"/>
</svg>
`;

const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 320" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1280" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B0B0D"/>
      <stop offset="60%" stop-color="#111115"/>
      <stop offset="100%" stop-color="#17161C"/>
    </linearGradient>
    <radialGradient id="glow" cx="240" cy="160" r="240" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#D6AD60" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0B0B0D" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="320" fill="url(#bg)"/>
  <rect width="1280" height="320" fill="url(#glow)"/>
  <line x1="0" y1="319" x2="1280" y2="319" stroke="#242329" stroke-width="2"/>
  <g transform="translate(120, 64) scale(0.75)">
    <polygon points="128,36 58,84 92,128" fill="#22212A"/>
    <polygon points="128,36 92,128 128,88" fill="#2E2C38"/>
    <polygon points="128,36 128,88 164,128" fill="#1D1C24"/>
    <polygon points="128,36 164,128 198,84" fill="#15141A"/>
    <polygon points="58,84 58,172 92,128" fill="#18171E"/>
    <polygon points="198,84 164,128 198,172" fill="#100F14"/>
    <polygon points="128,88 92,128 128,174" fill="#26242E"/>
    <polygon points="128,88 128,174 164,128" fill="#1A1920"/>
    <polygon points="92,128 58,172 128,220" fill="#131218"/>
    <polygon points="92,128 128,220 128,174" fill="#1D1C23"/>
    <polygon points="128,174 128,220 164,128" fill="#121117"/>
    <polygon points="164,128 128,220 198,172" fill="#0D0D11"/>
    <polygon points="128,36 58,84 58,172 128,220 198,172 198,84" stroke="#E2BD78" stroke-width="4" stroke-linejoin="round"/>
    <path d="M128 36V88L92 128L128 174V220M128 88L164 128L128 174M58 84L92 128M198 84L164 128" stroke="#D6AD60" stroke-width="2.5" stroke-linejoin="round"/>
  </g>
  <text x="355" y="150" fill="#E8E2D7" font-family="Segoe UI, Inter, system-ui, sans-serif" font-size="60" font-weight="600" letter-spacing="10">OBSIDIAN</text>
  <text x="358" y="196" fill="#D6AD60" font-family="Segoe UI, Inter, system-ui, sans-serif" font-size="22" font-weight="500" letter-spacing="2">INDEPENDENT DEVELOPER THEME ECOSYSTEM</text>
  <text x="358" y="236" fill="#938F99" font-family="Segoe UI, Inter, system-ui, sans-serif" font-size="18">Dark · Midnight · Light · Original SVG Icons · Snippets</text>
</svg>
`;

function wallpaperSvg({ bg1, bg2, facetA, facetB, stroke, accent }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3840 2160" fill="none">
  <defs>
    <linearGradient id="wbg" x1="0" y1="0" x2="3840" y2="2160" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="wglow" cx="1920" cy="1080" r="1100" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="${bg1}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="3840" height="2160" fill="url(#wbg)"/>
  <rect width="3840" height="2160" fill="url(#wglow)"/>
  <g opacity="0.9">
    <polygon points="1920,460 1440,790 1685,1080" fill="${facetA}"/>
    <polygon points="1920,460 1685,1080 1920,810" fill="${facetB}"/>
    <polygon points="1920,460 1920,810 2155,1080" fill="${facetA}"/>
    <polygon points="1920,460 2155,1080 2400,790" fill="${facetB}"/>
    <polygon points="1440,790 1440,1370 1685,1080" fill="${facetB}"/>
    <polygon points="2400,790 2155,1080 2400,1370" fill="${facetA}"/>
    <polygon points="1685,1080 1440,1370 1920,1700" fill="${facetA}"/>
    <polygon points="1685,1080 1920,1700 1920,1370" fill="${facetB}"/>
    <polygon points="2155,1080 1920,1370 1920,1700" fill="${facetA}"/>
    <polygon points="2155,1080 1920,1700 2400,1370" fill="${facetB}"/>
    <polygon points="1920,460 1440,790 1440,1370 1920,1700 2400,1370 2400,790" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M1920 460V810L1685 1080L1920 1370V1700M1920 810L2155 1080L1920 1370M1440 790L1685 1080M2400 790L2155 1080" stroke="${stroke}" stroke-opacity="0.55" stroke-width="2.5" stroke-linejoin="round"/>
  </g>
</svg>
`;
}

writeOut("extensions/obsidian-theme/images/icon.png", renderObsidianIconPng(256));
writeOut("assets/logo/obsidian-logo.svg", logoSvg);
writeOut("assets/banners/obsidian-banner.svg", bannerSvg);
writeOut(
  "assets/wallpapers/obsidian-dark-wallpaper.svg",
  wallpaperSvg({ bg1: "#0B0B0D", bg2: "#141418", facetA: "#16161B", facetB: "#1C1B22", stroke: "#D6AD60", accent: "#D6AD60" })
);
writeOut(
  "assets/wallpapers/obsidian-midnight-wallpaper.svg",
  wallpaperSvg({ bg1: "#000000", bg2: "#08080B", facetA: "#0B0B0F", facetB: "#111116", stroke: "#DCB66B", accent: "#DCB66B" })
);
writeOut(
  "assets/wallpapers/obsidian-light-wallpaper.svg",
  wallpaperSvg({ bg1: "#EFEAE0", bg2: "#FAF7F1", facetA: "#EDE6D9", facetB: "#E5DEC9", stroke: "#8C5E14", accent: "#9A6E21" })
);

console.log("Generated extension icon PNG and SVG brand/wallpaper assets.");
