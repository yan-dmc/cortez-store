// Desenho simples de camiseta em SVG, colorido pela variação escolhida.
// Serve de imagem provisória até termos fotos reais dos produtos.

type Props = {
  color: string;
  view?: "front" | "back";
  className?: string;
  label?: string;
};

function isLight(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export function Shirt({ color, view = "front", className, label }: Props) {
  const ink = isLight(color) ? "#1a1a1a" : "#efe6d3";
  return (
    <svg
      viewBox="0 0 200 220"
      className={className}
      role="img"
      aria-label={label ?? "Camiseta"}
    >
      <path
        d="M70 18 L40 28 L8 62 L30 88 L48 74 L48 206 L152 206 L152 74 L170 88 L192 62 L160 28 L130 18 C124 32 112 38 100 38 C88 38 76 32 70 18 Z"
        fill={color}
        stroke={isLight(color) ? "rgba(0,0,0,.25)" : "rgba(239,230,211,.22)"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {view === "front" ? (
        <>
          <path
            d="M70 18 C76 32 88 38 100 38 C112 38 124 32 130 18"
            fill="none"
            stroke="rgba(0,0,0,.3)"
            strokeWidth="3"
          />
          <text
            x="100"
            y="80"
            textAnchor="middle"
            fontSize="11"
            letterSpacing="4"
            fill={ink}
            fontFamily="var(--font-display), serif"
          >
            CORTEZ
          </text>
        </>
      ) : (
        <>
          <path
            d="M72 20 C82 26 92 28 100 28 C108 28 118 26 128 20"
            fill="none"
            stroke="rgba(0,0,0,.3)"
            strokeWidth="3"
          />
          <text
            x="100"
            y="70"
            textAnchor="middle"
            fontSize="12"
            letterSpacing="5"
            fill={ink}
            fontFamily="var(--font-display), serif"
          >
            CORTEZ
          </text>
          <circle cx="100" cy="125" r="34" fill="none" stroke={ink} strokeWidth="2" opacity=".8" />
          <text
            x="100"
            y="132"
            textAnchor="middle"
            fontSize="20"
            fill={ink}
            fontFamily="var(--font-display), serif"
          >
            CS
          </text>
        </>
      )}
    </svg>
  );
}

// Manequim estilizado vestindo a camiseta (terceira etapa da capa).
export function ShirtOnMannequin({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 260" className={className} role="img" aria-label="Camiseta no manequim">
      <ellipse cx="100" cy="30" rx="20" ry="24" fill="#c9b9a0" />
      <rect x="92" y="50" width="16" height="14" fill="#c9b9a0" />
      <g transform="translate(0 40)">
        <path
          d="M70 18 L40 28 L14 60 L32 80 L50 68 L50 200 L150 200 L150 68 L168 80 L186 60 L160 28 L130 18 C124 30 112 34 100 34 C88 34 76 30 70 18 Z"
          fill={color}
          stroke={isLight(color) ? "rgba(0,0,0,.25)" : "rgba(239,230,211,.22)"}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
      <rect x="96" y="240" width="8" height="20" fill="#8a7a63" />
    </svg>
  );
}
