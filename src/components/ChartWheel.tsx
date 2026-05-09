import type { NatalChartData, Aspect } from "../lib/natalChart";
import "./ChartWheel.css";

interface Props {
  data: NatalChartData;
}

const CX = 250, CY = 250;
const R_OUTER      = 230;
const R_SIGN_INNER = 195;
const R_HOUSE_OUTER = 195;
const R_HOUSE_INNER = 165;
const R_PLANET     = 140;
const R_INNER      = 80;

const SIGNS_META = [
  { symbol: "♈", name: "Овен",      element: "Огонь",  quality: "Кардинальный", ruler: "Марс",    color: "#d94f4f" },
  { symbol: "♉", name: "Телец",     element: "Земля",  quality: "Фиксированный", ruler: "Венера",  color: "#7ab84a" },
  { symbol: "♊", name: "Близнецы",  element: "Воздух", quality: "Мутабельный",  ruler: "Меркурий",color: "#4a9fd4" },
  { symbol: "♋", name: "Рак",       element: "Вода",   quality: "Кардинальный", ruler: "Луна",    color: "#4ab89a" },
  { symbol: "♌", name: "Лев",       element: "Огонь",  quality: "Фиксированный", ruler: "Солнце",  color: "#d94f4f" },
  { symbol: "♍", name: "Дева",      element: "Земля",  quality: "Мутабельный",  ruler: "Меркурий",color: "#7ab84a" },
  { symbol: "♎", name: "Весы",      element: "Воздух", quality: "Кардинальный", ruler: "Венера",  color: "#4a9fd4" },
  { symbol: "♏", name: "Скорпион",  element: "Вода",   quality: "Фиксированный", ruler: "Плутон",  color: "#4ab89a" },
  { symbol: "♐", name: "Стрелец",  element: "Огонь",  quality: "Мутабельный",  ruler: "Юпитер",  color: "#d94f4f" },
  { symbol: "♑", name: "Козерог",  element: "Земля",  quality: "Кардинальный", ruler: "Сатурн",  color: "#7ab84a" },
  { symbol: "♒", name: "Водолей",  element: "Воздух", quality: "Фиксированный", ruler: "Уран",    color: "#4a9fd4" },
  { symbol: "♓", name: "Рыбы",     element: "Вода",   quality: "Мутабельный",  ruler: "Нептун",  color: "#4ab89a" },
];

function toRad(d: number) { return d * Math.PI / 180; }

function polar(r: number, angleDeg: number) {
  const rad = toRad(angleDeg);
  return { x: CX + r * Math.cos(rad), y: CY - r * Math.sin(rad) };
}

// Ecliptic longitude → SVG angle (ASC at 9 o'clock = 180° math)
function lonToAngle(lon: number, asc: number): number {
  return 180 + lon - asc;
}

function arcPath(r: number, startAngle: number, endAngle: number): string {
  const s = polar(r, startAngle);
  const e = polar(r, endAngle);
  const large = ((endAngle - startAngle + 360) % 360) > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
}

function AspectLines({ aspects, planets, ascendant, spreadAngles }: {
  aspects: Aspect[];
  planets: NatalChartData["planets"];
  ascendant: number;
  spreadAngles: Map<string, number>;
}) {
  const R_ASP = 78; // slightly inside inner ring
  return (
    <>
      {aspects.map((asp, i) => {
        const a1 = spreadAngles.get(asp.planet1) ?? lonToAngle(planets.find(p => p.name === asp.planet1)!.longitude, ascendant);
        const a2 = spreadAngles.get(asp.planet2) ?? lonToAngle(planets.find(p => p.name === asp.planet2)!.longitude, ascendant);
        const p1 = polar(R_ASP, a1);
        const p2 = polar(R_ASP, a2);
        return (
          <line
            key={i}
            x1={p1.x} y1={p1.y}
            x2={p2.x} y2={p2.y}
            stroke={asp.color}
            strokeWidth={1}
            opacity={0.45}
          />
        );
      })}
    </>
  );
}

export function ChartWheel({ data }: Props) {
  const { planets, ascendant, mc, houses, aspects } = data;

  // Spread planets that are too close together
  const sorted = [...planets].sort((a, b) => a.longitude - b.longitude);
  const MIN_GAP = 8;
  const spread: number[] = sorted.map(p => lonToAngle(p.longitude, ascendant));
  for (let iter = 0; iter < 5; iter++) {
    for (let i = 0; i < spread.length; i++) {
      const j = (i + 1) % spread.length;
      let diff = spread[j] - spread[i];
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      if (Math.abs(diff) < MIN_GAP) {
        const push = (MIN_GAP - Math.abs(diff)) / 2;
        spread[i] -= push;
        spread[j] += push;
      }
    }
  }
  const spreadAngles = new Map(sorted.map((p, i) => [p.name, spread[i]]));

  return (
    <svg className="chart-wheel" viewBox="0 0 500 500" width="560" height="560">
      {/* Outer circle */}
      <circle cx={CX} cy={CY} r={R_OUTER} className="cw-ring" />
      <circle cx={CX} cy={CY} r={R_SIGN_INNER} className="cw-ring" />
      <circle cx={CX} cy={CY} r={R_HOUSE_INNER} className="cw-ring" />
      <circle cx={CX} cy={CY} r={R_INNER} className="cw-ring cw-ring--inner" />

      {/* Zodiac sign sectors */}
      {SIGNS_META.map((sign, i) => {
        const startLon   = i * 30;
        const startAngle = lonToAngle(startLon, ascendant);
        const endAngle   = lonToAngle(startLon + 30, ascendant);
        const midAngle   = lonToAngle(startLon + 15, ascendant);
        const labelPos   = polar((R_OUTER + R_SIGN_INNER) / 2, midAngle);
        const s = polar(R_OUTER, startAngle);
        const e = polar(R_SIGN_INNER, startAngle);
        const large = ((endAngle - startAngle + 360) % 360) > 180 ? 1 : 0;

        return (
          <g key={i} className="cw-sign-sector">
            <title>{sign.name} {sign.symbol} · {sign.element} · {sign.quality} · Управитель: {sign.ruler}</title>
            <path
              d={arcPath(R_OUTER, startAngle, endAngle) +
                 ` L ${polar(R_SIGN_INNER, endAngle).x} ${polar(R_SIGN_INNER, endAngle).y}` +
                 ` A ${R_SIGN_INNER} ${R_SIGN_INNER} 0 ${large} 1 ${polar(R_SIGN_INNER, startAngle).x} ${polar(R_SIGN_INNER, startAngle).y} Z`}
              fill={sign.color}
              opacity="0.3"
              className="cw-sign-path"
            />
            <line x1={s.x} y1={s.y} x2={e.x} y2={e.y} className="cw-divider" />
            <text x={labelPos.x} y={labelPos.y} className="cw-sign-label" textAnchor="middle" dominantBaseline="middle">
              {sign.symbol}
            </text>
          </g>
        );
      })}

      {/* House lines */}
      {houses.map((cusp, i) => {
        const angle = lonToAngle(cusp, ascendant);
        const outer = polar(R_HOUSE_OUTER, angle);
        const inner = polar(R_INNER, angle);
        const labelPos = polar((R_HOUSE_OUTER + R_HOUSE_INNER) / 2, lonToAngle(cusp + 15, ascendant));
        const isAngle = i === 0 || i === 3 || i === 6 || i === 9;
        return (
          <g key={i}>
            <line
              x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y}
              className={isAngle ? "cw-house-axis" : "cw-house-line"}
            />
            <text x={labelPos.x} y={labelPos.y} className="cw-house-label" textAnchor="middle" dominantBaseline="middle">
              {i + 1}
            </text>
          </g>
        );
      })}

      {/* ASC / MC labels */}
      {(() => {
        const ascAngle = lonToAngle(ascendant, ascendant);
        const mcAngle  = lonToAngle(mc, ascendant);
        const ascPos   = polar(R_HOUSE_INNER - 16, ascAngle);
        const mcPos    = polar(R_HOUSE_INNER - 16, mcAngle);
        return (
          <>
            <text x={ascPos.x} y={ascPos.y} className="cw-angle-label" textAnchor="middle" dominantBaseline="middle">AC</text>
            <text x={mcPos.x}  y={mcPos.y}  className="cw-angle-label" textAnchor="middle" dominantBaseline="middle">MC</text>
          </>
        );
      })()}

      {/* Aspect lines */}
      <AspectLines aspects={aspects} planets={planets} ascendant={ascendant} spreadAngles={spreadAngles} />

      {/* Planets */}
      {planets.map((planet) => {
        const angle = spreadAngles.get(planet.name) ?? lonToAngle(planet.longitude, ascendant);
        const exactAngle = lonToAngle(planet.longitude, ascendant);
        const pos  = polar(R_PLANET, angle);
        const tick = polar(R_HOUSE_INNER - 2, exactAngle);
        const tickOuter = polar(R_HOUSE_INNER - 10, exactAngle);

        return (
          <g key={planet.name}>
            <line x1={tick.x} y1={tick.y} x2={tickOuter.x} y2={tickOuter.y} className="cw-planet-tick" />
            <circle cx={pos.x} cy={pos.y} r={13} className="cw-planet-bg" />
            <text x={pos.x} y={pos.y} className="cw-planet-symbol" textAnchor="middle" dominantBaseline="middle">
              {planet.symbol}
            </text>
            {planet.retrograde && (
              <text x={pos.x + 10} y={pos.y - 10} className="cw-retrograde" textAnchor="middle">℞</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
