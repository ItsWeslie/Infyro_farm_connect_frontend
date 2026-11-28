
import { mkdir } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ShieldCheck,
  Clock,
  ShieldAlert,
} from "lucide-react";
import sharp from "sharp";

const output = "public/email-assets";

await mkdir(output, { recursive: true });

// Create an actual circular PNG logo.
const size = 120;

const circleMask = Buffer.from(`
  <svg width="${size}" height="${size}">
    <circle cx="60" cy="60" r="60" fill="white"/>
  </svg>
`);

await sharp("public/infyro-farm-logo-3.png")
  .resize(size, size, { fit: "cover" })
  .flatten({ background: "#ffffff" })
  .ensureAlpha()
  .composite([
    {
      input: circleMask,
      blend: "dest-in",
    },
  ])
  .png()
  .toFile(`${output}/brand-logo.png`);

// Export original Lucide icons as PNG images.
const icons = [
  {
    component: ShieldCheck,
    name: "shield-check",
    color: "#416C32",
  },
  {
    component: Clock,
    name: "clock",
    color: "#66745F",
  },
  {
    component: ShieldAlert,
    name: "shield-alert",
    color: "#A27B27",
  },
];

for (const { component, name, color } of icons) {
  const svg = renderToStaticMarkup(
    createElement(component, {
      size: 72,
      color,
      strokeWidth: 1.75,
    })
  );

  await sharp(Buffer.from(svg))
    .png()
    .toFile(`${output}/${name}.png`);
}

console.log("Email assets generated successfully.");
