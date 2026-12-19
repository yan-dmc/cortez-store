// Utilitários de cor usados pela Roda de cores.
// A "semelhança" entre duas cores é calculada no espaço de cor Lab,
// que mede a diferença do jeito que o olho humano percebe.

export type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: RGB) {
  return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
}

// h em graus (0 a 360), s e l de 0 a 1.
export function hslToHex(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return rgbToHex([f(0), f(8), f(4)]);
}

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function toLab(hex: string) {
  const lin = (c: number) => {
    c /= 255;
    return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92;
  };
  const [r, g, b] = hexToRgb(hex).map(lin);
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

// Semelhança de 0 a 100 (%) entre duas cores.
export function similarity(a: string, b: string) {
  const [l1, a1, b1] = toLab(a);
  const [l2, a2, b2] = toLab(b);
  const dE = Math.hypot(l1 - l2, a1 - a2, b1 - b2);
  return Math.max(0, Math.round(100 - dE * 0.6));
}

// Brilho percebido, de 0 (preto) a 1 (branco).
export function brightness(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function isLight(hex: string) {
  return brightness(hex) > 0.55;
}

// Nomes aproximados para mostrar a cor escolhida na Roda.
export function describeColor(hex: string) {
  const [h, s, l] = hexToHsl(hex);
  if (l < 0.12) return "Preto";
  if (l > 0.92) return "Branco";
  if (s < 0.12) return l > 0.6 ? "Cinza claro" : l < 0.35 ? "Grafite" : "Cinza";
  const names: [number, string][] = [
    [15, "Vermelho"], [40, "Laranja"], [65, "Amarelo"], [90, "Lima"], [160, "Verde"],
    [195, "Turquesa"], [250, "Azul"], [285, "Roxo"], [330, "Magenta"], [360, "Vermelho"],
  ];
  const base = names.find(([max]) => h <= max)?.[1] ?? "Vermelho";
  const tone = l < 0.3 ? " escuro" : l > 0.72 ? " claro" : "";
  return base + tone;
}
