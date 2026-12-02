"use client";

import { useMemo, useState } from "react";

type DrawingType = "car" | "house" | "flower";

type ColorCombination = {
  name: string;
  colors: string[];
};

const initialColors = [
  "#FF6B6B", "#FF9F43", "#FECA57", "#1DD1A1", "#48DBFB",
  "#54A0FF", "#5F27CD", "#FF9FF3", "#F368E0", "#576574",
  "#EE5253", "#F8C291", "#F6E58D", "#78E08F", "#82CCDD",
  "#60A3BC", "#6A89CC", "#B8E994", "#E55039", "#4A69BD",
  "#EA2027", "#F79F1F", "#A3CB38", "#1289A7", "#D980FA",
  "#0652DD", "#9980FA", "#833471", "#12CBC4", "#C4E538",
  "#FDA7DF", "#ED4C67", "#B53471", "#006266", "#1B1464",
  "#5758BB", "#9980FA", "#D6A2E8", "#009432", "#A3CB38",
  "#FFC312", "#EE5A24", "#EA2027", "#0652DD", "#1289A7",
  "#D980FA", "#B53471", "#006266", "#6F1E51", "#C4E538",
  "#F8EFBA", "#F97F51", "#1B9CFC", "#25CCF7", "#EAB543",
  "#55E6C1", "#CAD3C8", "#F8A5C2", "#778BEB", "#E77F67",
  "#CF6A87", "#786FA6", "#F5CD79", "#63CDDA", "#EA8685",
  "#596275", "#303952", "#574B90", "#9AECDB", "#D6A2E8",
  "#B33771", "#3B3B98", "#FD7272", "#BDC581", "#2C3A47",
  "#FC427B", "#F8EFBA", "#1B9CFC", "#58B19F", "#2C3A47",
  "#F3A683", "#E77F67", "#C44569", "#786FA6", "#F5CD79",
  "#546DE5", "#574B90", "#E15F41", "#C4E538", "#009432",
  "#0652DD", "#1289A7", "#D980FA", "#B53471", "#006266",
];

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");

  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number) {
  const toHex = (value: number) =>
    Math.round(value).toString(16).padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hexToHsl(hex: string) {
  const { r, g, b } = hexToRgb(hex);

  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;

  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const delta = max - min;

    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case red:
        h = (green - blue) / delta + (green < blue ? 6 : 0);
        break;
      case green:
        h = (blue - red) / delta + 2;
        break;
      case blue:
        h = (red - green) / delta + 4;
        break;
    }

    h *= 60;
  }

  return {
    h,
    s: s * 100,
    l: l * 100,
  };
}

function hslToHex(h: number, s: number, l: number) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return rgbToHex(
    (r + m) * 255,
    (g + m) * 255,
    (b + m) * 255
  );
}

function getShades(color: string) {
  const { h, s } = hexToHsl(color);

  return [18, 30, 42, 54, 66, 78, 90].map((lightness) =>
    hslToHex(h, s, lightness)
  );
}

function getColorCombinations(color: string): ColorCombination[] {
  const { h, s, l } = hexToHsl(color);

  return [
    {
      name: "Complementary",
      colors: [
        color,
        hslToHex(h + 180, s, l),
      ],
    },
    {
      name: "Analogous",
      colors: [
        hslToHex(h - 30, s, l),
        color,
        hslToHex(h + 30, s, l),
      ],
    },
    {
      name: "Triadic",
      colors: [
        color,
        hslToHex(h + 120, s, l),
        hslToHex(h + 240, s, l),
      ],
    },
    {
      name: "Pastel",
      colors: [
        hslToHex(h - 25, Math.min(s, 55), 82),
        hslToHex(h, Math.min(s, 55), 82),
        hslToHex(h + 25, Math.min(s, 55), 82),
      ],
    },
  ];
}

function getMixingGuide(color: string) {
  const { h, s, l } = hexToHsl(color);

  const base = color;
  const light = hslToHex(h, s, Math.min(95, l + 20));
  const dark = hslToHex(h, s, Math.max(10, l - 20));

  return [
    { label: "Base color", color: base },
    { label: "Mix with white", color: light },
    { label: "Mix with black", color: dark },
  ];
}

function makePalette() {
  const colors: string[] = [];

  for (let row = 0; row < 10; row++) {
    for (let column = 0; column < 10; column++) {
      const hue = (column * 36 + row * 11) % 360;
      const saturation = 65 + ((row % 3) * 12);
      const lightness = 35 + column * 4.5 - row * 1.5;

      colors.push(
        hslToHex(
          hue,
          Math.min(95, saturation),
          Math.max(20, Math.min(85, lightness))
        )
      );
    }
  }

  return colors;
}

function Drawing({
  template,
  fill,
  onFill,
}: {
  template: DrawingType;
  fill: Record<string, string>;
  onFill: (part: string) => void;
}) {
  const partProps = (part: string) => ({
    fill: fill[part] || "#FFFFFF",
    stroke: "#253047",
    strokeWidth: 4,
    strokeLinejoin: "round" as const,
    onClick: () => onFill(part),
    style: { cursor: "pointer" },
  });

  if (template === "car") {
    return (
      <svg
        viewBox="0 0 500 300"
        className="drawing-svg"
        role="img"
        aria-label="Coloring car drawing"
      >
        <path
          d="M75 185 L100 125 Q112 105 145 105 L315 105 Q340 105 360 135 L410 165 Q430 175 430 200 L430 220 L70 220 L70 195 Z"
          {...partProps("car-body")}
        />

        <path
          d="M135 120 L190 120 L190 165 L110 165 Z"
          {...partProps("car-window-left")}
        />

        <path
          d="M205 120 L310 120 Q330 120 345 145 L355 165 L205 165 Z"
          {...partProps("car-window-right")}
        />

        <path
          d="M80 180 L120 180 L120 205 L80 205 Z"
          {...partProps("car-light")}
        />

        <path
          d="M380 180 L420 180 L420 205 L380 205 Z"
          {...partProps("car-light-right")}
        />

        <circle cx="145" cy="220" r="42" {...partProps("car-wheel-left")} />
        <circle cx="145" cy="220" r="20" {...partProps("car-wheel-center-left")} />

        <circle cx="355" cy="220" r="42" {...partProps("car-wheel-right")} />
        <circle cx="355" cy="220" r="20" {...partProps("car-wheel-center-right")} />

        <path
          d="M50 265 H450"
          fill="none"
          stroke="#253047"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (template === "house") {
    return (
      <svg
        viewBox="0 0 500 350"
        className="drawing-svg"
        role="img"
        aria-label="Coloring house drawing"
      >
        <path
          d="M65 155 L250 35 L435 155 L410 180 L250 75 L90 180 Z"
          {...partProps("house-roof")}
        />

        <rect
          x="100"
          y="155"
          width="300"
          height="165"
          {...partProps("house-wall")}
        />

        <rect
          x="220"
          y="220"
          width="65"
          height="100"
          {...partProps("house-door")}
        />

        <rect
          x="125"
          y="185"
          width="65"
          height="65"
          {...partProps("house-window-left")}
        />

        <path
          d="M157 185 V250 M125 217 H190"
          fill="none"
          stroke="#253047"
          strokeWidth="4"
          pointerEvents="none"
        />

        <rect
          x="310"
          y="185"
          width="65"
          height="65"
          {...partProps("house-window-right")}
        />

        <path
          d="M342 185 V250 M310 217 H375"
          fill="none"
          stroke="#253047"
          strokeWidth="4"
          pointerEvents="none"
        />

        <circle cx="270" cy="270" r="5" fill="#253047" />

        <path
          d="M50 320 H450"
          fill="none"
          stroke="#253047"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 400"
      className="drawing-svg"
      role="img"
      aria-label="Coloring flower drawing"
    >
      <path
        d="M190 210 Q180 280 200 345"
        fill="none"
        stroke="#253047"
        strokeWidth="15"
        strokeLinecap="round"
      />

      <path
        d="M195 285 Q125 230 105 275 Q130 325 195 300 Z"
        {...partProps("flower-leaf-left")}
      />

      <path
        d="M200 310 Q270 250 300 285 Q275 330 200 325 Z"
        {...partProps("flower-leaf-right")}
      />

      <ellipse cx="200" cy="100" rx="45" ry="70" {...partProps("flower-petal-top")} />
      <ellipse cx="200" cy="250" rx="45" ry="70" {...partProps("flower-petal-bottom")} />
      <ellipse cx="125" cy="175" rx="70" ry="45" {...partProps("flower-petal-left")} />
      <ellipse cx="275" cy="175" rx="70" ry="45" {...partProps("flower-petal-right")} />

      <ellipse
        cx="150"
        cy="125"
        rx="45"
        ry="65"
        transform="rotate(-45 150 125)"
        {...partProps("flower-petal-top-left")}
      />

      <ellipse
        cx="250"
        cy="125"
        rx="45"
        ry="65"
        transform="rotate(45 250 125)"
        {...partProps("flower-petal-top-right")}
      />

      <ellipse
        cx="150"
        cy="225"
        rx="45"
        ry="65"
        transform="rotate(45 150 225)"
        {...partProps("flower-petal-bottom-left")}
      />

      <ellipse
        cx="250"
        cy="225"
        rx="45"
        ry="65"
        transform="rotate(-45 250 225)"
        {...partProps("flower-petal-bottom-right")}
      />

      <circle cx="200" cy="175" r="52" {...partProps("flower-center")} />
    </svg>
  );
}

export default function Home() {
  const [selectedColor, setSelectedColor] = useState("#FF6B6B");
  const [palette, setPalette] = useState<string[]>(initialColors);
  const [lockedColors, setLockedColors] = useState<string[]>([]);
  const [template, setTemplate] = useState<DrawingType>("car");
  const [search, setSearch] = useState("");
  const [filledParts, setFilledParts] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState("");

  const shades = useMemo(
    () => getShades(selectedColor),
    [selectedColor]
  );

  const combinations = useMemo(
    () => getColorCombinations(selectedColor),
    [selectedColor]
  );

  const mixingGuide = useMemo(
    () => getMixingGuide(selectedColor),
    [selectedColor]
  );

  const handleGeneratePalette = () => {
    const newPalette = makePalette();

    setPalette(
      newPalette.map((color, index) =>
        lockedColors[index] ? palette[index] : color
      )
    );
  };

  const toggleLock = (color: string) => {
    setLockedColors((current) =>
      current.includes(color)
        ? current.filter((item) => item !== color)
        : [...current, color]
    );
  };

  const fillPart = (part: string) => {
    setFilledParts((current) => ({
      ...current,
      [part]: selectedColor,
    }));
  };

  const handleDrawingSearch = () => {
    const value = search.toLowerCase().trim();

    if (
      value.includes("car") ||
      value.includes("auto") ||
      value.includes("vehicle")
    ) {
      setTemplate("car");
      setFilledParts({});
      return;
    }

    if (
      value.includes("house") ||
      value.includes("home") ||
      value.includes("building")
    ) {
      setTemplate("house");
      setFilledParts({});
      return;
    }

    if (
      value.includes("flower") ||
      value.includes("plant") ||
      value.includes("rose")
    ) {
      setTemplate("flower");
      setFilledParts({});
      return;
    }

    alert("Try searching: car, house, or flower");
  };

  const copyColor = async (color: string) => {
    try {
      await navigator.clipboard.writeText(color);
      setCopied(color);

      setTimeout(() => {
        setCopied("");
      }, 1200);
    } catch {
      alert("Color copy nahi ho sakda. HEX manually copy kar lo.");
    }
  };

  const copyAllColors = async () => {
    try {
      await navigator.clipboard.writeText(palette.join(", "));
      setCopied("all");

      setTimeout(() => {
        setCopied("");
      }, 1200);
    } catch {
      alert("Colors copy nahi ho sake.");
    }
  };

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h1>ColorFlow</h1>
            <p>Color your imagination</p>
          </div>
        </div>

        <button className="generate-button" onClick={handleGeneratePalette}>
          <span>↻</span> Generate Colors
        </button>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">YOUR CREATIVE COLOR STUDIO</p>
          <h2>
            Pick a color.
            <br />
            <span>Make it yours.</span>
          </h2>
          <p className="hero-description">
            Explore colors, discover combinations and fill your favorite
            drawings.
          </p>
        </div>

        <div
          className="hero-color-preview"
          style={{ background: selectedColor }}
        >
          <span>{selectedColor}</span>
        </div>
      </section>

      <section className="drawing-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">COLORING STUDIO</p>
            <h2>Draw & Fill</h2>
          </div>

          <div className="drawing-search">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleDrawingSearch();
                }
              }}
              placeholder="Search: draw a car..."
            />

            <button onClick={handleDrawingSearch}>Search</button>
          </div>
        </div>

        <div className="template-buttons">
          {(["car", "house", "flower"] as DrawingType[]).map((item) => (
            <button
              key={item}
              className={template === item ? "template-button active" : "template-button"}
              onClick={() => {
                setTemplate(item);
                setFilledParts({});
              }}
            >
              {item === "car" ? "🚗" : item === "house" ? "🏠" : "🌸"}{" "}
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <div className="drawing-layout">
          <div className="drawing-workspace">
            <div className="drawing-toolbar">
              <span className="drawing-label">
                Coloring: {template}
              </span>

              <button
                className="active-color"
                onClick={() => copyColor(selectedColor)}
                title="Copy selected color"
              >
                <span style={{ background: selectedColor }} />
                {selectedColor}
              </button>
            </div>

            <Drawing
              template={template}
              fill={filledParts}
              onFill={fillPart}
            />

            <p className="drawing-hint">
              Select a color below, then click any part of the drawing to fill it.
            </p>
          </div>

          <aside className="combination-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">COLOR IDEAS</p>
                <h3>Color combinations</h3>
              </div>
              <span className="combination-icon">✦</span>
            </div>

            <p className="panel-description">
              Choose a combination and use its colors in your drawing.
            </p>

            {combinations.map((combination) => (
              <div className="combo-group" key={combination.name}>
                <h4>{combination.name}</h4>

                <div className="combo-swatches">
                  {combination.colors.map((color, index) => (
                    <button
                      key={`${combination.name}-${index}`}
                      className={
                        selectedColor === color
                          ? "combo-swatch selected"
                          : "combo-swatch"
                      }
                      style={{ background: color }}
                      title={`Select ${color}`}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>

                <div className="combo-hex">
                  {combination.colors.join(" · ")}
                </div>
              </div>
            ))}

            <div className="mixing-guide">
              <h4>Mixing guide</h4>

              {mixingGuide.map((item) => (
                <button
                  key={item.label}
                  className="mixing-row"
                  onClick={() => setSelectedColor(item.color)}
                >
                  <span style={{ background: item.color }} />
                  <span>{item.label}</span>
                  <small>{item.color}</small>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="shades-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">COLOR FAMILY</p>
            <h2>Different shades</h2>
          </div>
          <span className="selected-hex">{selectedColor}</span>
        </div>

        <div className="shades-grid">
          {shades.map((shade) => (
            <button
              key={shade}
              className="shade-card"
              onClick={() => setSelectedColor(shade)}
              title={`Select ${shade}`}
            >
              <span style={{ background: shade }} />
              <small>{shade}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="palette-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">100 COLOR COLLECTION</p>
            <h2>Explore the palette</h2>
            <p className="section-description">
              Click any color to select it. Use the lock to keep a color while
              generating a new palette.
            </p>
          </div>

          <button className="copy-all-button" onClick={copyAllColors}>
            {copied === "all" ? "Copied!" : "Copy all HEX"}
          </button>
        </div>

        <div className="palette-grid">
          {palette.map((color, index) => {
            const isLocked = lockedColors.includes(color);

            return (
              <div
                className={
                  selectedColor === color
                    ? "palette-card selected"
                    : "palette-card"
                }
                key={`${color}-${index}`}
              >
                <button
                  className="palette-color"
                  style={{ background: color }}
                  onClick={() => setSelectedColor(color)}
                  title={`Select ${color}`}
                />

                <div className="palette-card-footer">
                  <button
                    className="palette-hex"
                    onClick={() => copyColor(color)}
                    title="Copy HEX"
                  >
                    {copied === color ? "Copied!" : color}
                  </button>

                  <button
                    className={isLocked ? "lock-button locked" : "lock-button"}
                    onClick={() => toggleLock(color)}
                    title={isLocked ? "Unlock color" : "Lock color"}
                  >
                    {isLocked ? "🔒" : "🔓"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="footer">
        <span>ColorFlow</span>
        <span>Make something colorful today ✦</span>
      </footer>
    </main>
  );
}