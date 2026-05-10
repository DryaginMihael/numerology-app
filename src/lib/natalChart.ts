import * as Astronomy from "astronomy-engine";

export interface PlanetPosition {
  name: string;
  symbol: string;
  longitude: number;
  sign: string;
  signSymbol: string;
  signIndex: number;
  degree: number;
  house: number;
  retrograde: boolean;
}

export interface Aspect {
  planet1: string;
  planet2: string;
  symbol1: string;
  symbol2: string;
  type: string;
  glyph: string;
  angle: number;
  orb: number;
  harmonious: boolean;
  color: string;
}

export interface ElementStats {
  fire: number; earth: number; air: number; water: number;
  cardinal: number; fixed: number; mutable: number;
  dominantElement: string;
  dominantQuality: string;
}

export interface DominantPlanetInfo {
  name: string;
  symbol: string;
  score: number;
  reasons: string[];
}

export interface NatalChartData {
  planets: PlanetPosition[];
  ascendant: number;
  ascSign: string;
  mc: number;
  houses: number[];
  aspects: Aspect[];
  elements: ElementStats;
  dominant: DominantPlanetInfo;
}

// ── Constants ────────────────────────────────────────────────────────────────

const PLANETS: { name: string; symbol: string; body: Astronomy.Body }[] = [
  { name: "Солнце",   symbol: "☉", body: "Sun"     as Astronomy.Body },
  { name: "Луна",     symbol: "☽", body: "Moon"    as Astronomy.Body },
  { name: "Меркурий", symbol: "☿", body: "Mercury" as Astronomy.Body },
  { name: "Венера",   symbol: "♀", body: "Venus"   as Astronomy.Body },
  { name: "Марс",     symbol: "♂", body: "Mars"    as Astronomy.Body },
  { name: "Юпитер",   symbol: "♃", body: "Jupiter" as Astronomy.Body },
  { name: "Сатурн",   symbol: "♄", body: "Saturn"  as Astronomy.Body },
  { name: "Уран",     symbol: "♅", body: "Uranus"  as Astronomy.Body },
  { name: "Нептун",   symbol: "♆", body: "Neptune" as Astronomy.Body },
  { name: "Плутон",   symbol: "♇", body: "Pluto"   as Astronomy.Body },
];

const SIGNS = [
  { name: "Овен",     symbol: "♈", element: "fire",  quality: "cardinal" },
  { name: "Телец",    symbol: "♉", element: "earth", quality: "fixed"    },
  { name: "Близнецы", symbol: "♊", element: "air",   quality: "mutable"  },
  { name: "Рак",      symbol: "♋", element: "water", quality: "cardinal" },
  { name: "Лев",      symbol: "♌", element: "fire",  quality: "fixed"    },
  { name: "Дева",     symbol: "♍", element: "earth", quality: "mutable"  },
  { name: "Весы",     symbol: "♎", element: "air",   quality: "cardinal" },
  { name: "Скорпион", symbol: "♏", element: "water", quality: "fixed"    },
  { name: "Стрелец",  symbol: "♐", element: "fire",  quality: "mutable"  },
  { name: "Козерог",  symbol: "♑", element: "earth", quality: "cardinal" },
  { name: "Водолей",  symbol: "♒", element: "air",   quality: "fixed"    },
  { name: "Рыбы",     symbol: "♓", element: "water", quality: "mutable"  },
];

// Home signs for each planet (for dominance scoring)
const HOME_SIGNS: Record<string, number[]> = {
  "Солнце":   [4],     // Leo
  "Луна":     [3],     // Cancer
  "Меркурий": [2, 5],  // Gemini, Virgo
  "Венера":   [1, 6],  // Taurus, Libra
  "Марс":     [0, 7],  // Aries, Scorpio
  "Юпитер":   [8, 2],  // Sagittarius, Pisces
  "Сатурн":   [9, 10], // Capricorn, Aquarius
  "Уран":     [10],
  "Нептун":   [11],
  "Плутон":   [7],
};

// Exaltation signs
const EXALT_SIGNS: Record<string, number> = {
  "Солнце":   0,  // Aries
  "Луна":     1,  // Taurus
  "Меркурий": 5,  // Virgo
  "Венера":   11, // Pisces
  "Марс":     9,  // Capricorn
  "Юпитер":   3,  // Cancer
  "Сатурн":   6,  // Libra
  "Уран":     3,
  "Нептун":   9,
  "Плутон":   0,
};

const ASPECT_TYPES = [
  { name: "Соединение",  glyph: "☌", angle: 0,   orb: 8, harmonious: true,  color: "#a78bfa" },
  { name: "Оппозиция",   glyph: "☍", angle: 180, orb: 8, harmonious: false, color: "#f97316" },
  { name: "Трин",        glyph: "△", angle: 120, orb: 7, harmonious: true,  color: "#3b82f6" },
  { name: "Квадрат",     glyph: "□", angle: 90,  orb: 7, harmonious: false, color: "#ef4444" },
  { name: "Секстиль",    glyph: "⚹", angle: 60,  orb: 5, harmonious: true,  color: "#22c55e" },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

function mod360(x: number): number { return ((x % 360) + 360) % 360; }
function toRad(d: number) { return d * Math.PI / 180; }
function toDeg(r: number) { return r * 180 / Math.PI; }

function meanObliquity(date: Date): number {
  const T = Astronomy.MakeTime(date).tt / 36525;
  return 23.4392911 - 0.013004167 * T;
}

function calcAscendant(gmst: number, lon: number, lat: number, obl: number): number {
  const ramc = mod360(gmst * 15 + lon);
  const y = -Math.cos(toRad(ramc));
  const x =  Math.sin(toRad(ramc)) * Math.cos(toRad(obl)) + Math.tan(toRad(lat)) * Math.sin(toRad(obl));
  let asc = toDeg(Math.atan2(y, x));
  if (x < 0) asc += 180;
  return mod360(asc);
}

function calcMC(gmst: number, lon: number, obl: number): number {
  const ramc = mod360(gmst * 15 + lon);
  let mc = toDeg(Math.atan2(Math.tan(toRad(ramc)), Math.cos(toRad(obl))));
  if (ramc > 180) mc += 180;
  return mod360(mc);
}

function signOf(lon: number) {
  const idx = Math.floor(mod360(lon) / 30);
  return { ...SIGNS[idx], index: idx, degree: mod360(lon) % 30 };
}

function houseOf(lon: number, asc: number): number {
  return Math.floor(mod360(lon - asc) / 30) + 1;
}

function getPlanetLongitude(body: Astronomy.Body, date: Date): number {
  if (body === "Sun") return Astronomy.SunPosition(date).elon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon;
}

function isRetrograde(body: Astronomy.Body, date: Date): boolean {
  if (body === "Sun" || body === "Moon") return false;
  const d0 = getPlanetLongitude(body, new Date(date.getTime() - 2 * 86400000));
  const d1 = getPlanetLongitude(body, new Date(date.getTime() + 2 * 86400000));
  let diff = d1 - d0;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff < 0;
}

function calcLunarNodes(date: Date): { north: number; south: number } {
  const T = Astronomy.MakeTime(date).tt / 36525;
  const north = mod360(125.0445479 - 1934.1362608 * T + 0.0020754 * T * T);
  return { north, south: mod360(north + 180) };
}

// ── Aspects ──────────────────────────────────────────────────────────────────

function calcAspects(planets: PlanetPosition[]): Aspect[] {
  const aspects: Aspect[] = [];
  for (let i = 0; i < planets.length - 1; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      let diff = Math.abs(planets[i].longitude - planets[j].longitude);
      if (diff > 180) diff = 360 - diff;
      for (const type of ASPECT_TYPES) {
        const orb = Math.abs(diff - type.angle);
        if (orb <= type.orb) {
          aspects.push({
            planet1: planets[i].name,
            planet2: planets[j].name,
            symbol1: planets[i].symbol,
            symbol2: planets[j].symbol,
            type: type.name,
            glyph: type.glyph,
            angle: type.angle,
            orb: Math.round(orb * 10) / 10,
            harmonious: type.harmonious,
            color: type.color,
          });
          break;
        }
      }
    }
  }
  return aspects.sort((a, b) => a.orb - b.orb);
}

// ── Element / Quality stats ───────────────────────────────────────────────────

function calcElementStats(planets: PlanetPosition[]): ElementStats {
  const stats = { fire: 0, earth: 0, air: 0, water: 0, cardinal: 0, fixed: 0, mutable: 0 };
  for (const p of planets) {
    const sign = SIGNS[p.signIndex];
    (stats as Record<string, number>)[sign.element]++;
    (stats as Record<string, number>)[sign.quality]++;
  }
  const elements = ["fire", "earth", "air", "water"] as const;
  const qualities = ["cardinal", "fixed", "mutable"] as const;
  const dominantElement = elements.reduce((a, b) => stats[a] >= stats[b] ? a : b);
  const dominantQuality = qualities.reduce((a, b) => stats[a] >= stats[b] ? a : b);
  return { ...stats, dominantElement, dominantQuality };
}

const ELEMENT_NAMES: Record<string, string> = { fire: "Огонь", earth: "Земля", air: "Воздух", water: "Вода" };
const QUALITY_NAMES: Record<string, string> = { cardinal: "Кардинальное", fixed: "Фиксированное", mutable: "Мутабельное" };

// ── Dominant planet ───────────────────────────────────────────────────────────

// Transpersonal planets define a generation, not an individual — exclude from dominance
const TRANSPERSONAL = new Set(["Уран", "Нептун", "Плутон"]);

function calcDominant(planets: PlanetPosition[], aspects: Aspect[], ascSignIndex: number): DominantPlanetInfo {
  const personal = planets.filter(p => !TRANSPERSONAL.has(p.name));

  const scores = personal.map(p => {
    let score = 0;
    const reasons: string[] = [];

    if ((HOME_SIGNS[p.name] ?? []).includes(p.signIndex)) {
      score += 4; reasons.push("в домашнем знаке");
    }
    if (EXALT_SIGNS[p.name] === p.signIndex) {
      score += 3; reasons.push("в экзальтации");
    }
    if ([1, 4, 7, 10].includes(p.house)) {
      score += 3; reasons.push("угловой дом");
    }
    const ascRulers = Object.entries(HOME_SIGNS).filter(([, signs]) => signs.includes(ascSignIndex)).map(([name]) => name);
    if (ascRulers.includes(p.name)) {
      score += 3; reasons.push("управитель асцендента");
    }
    const aspectCount = aspects.filter(a => a.planet1 === p.name || a.planet2 === p.name).length;
    score += aspectCount;
    if (aspectCount > 0) reasons.push(`${aspectCount} аспект${aspectCount > 1 ? "а" : ""}`);

    return { ...p, score, reasons };
  });

  const best = scores.reduce((a, b) => a.score > b.score ? a : b);
  return { name: best.name, symbol: best.symbol, score: best.score, reasons: best.reasons };
}

// ── Main ──────────────────────────────────────────────────────────────────────

export { ELEMENT_NAMES, QUALITY_NAMES };

export function calculateNatalChart(date: Date, lat: number, lon: number): NatalChartData {
  const gmst = Astronomy.SiderealTime(date);
  const obl  = meanObliquity(date);
  const asc  = calcAscendant(gmst, lon, lat, obl);
  const mc   = calcMC(gmst, lon, obl);
  const houses = Array.from({ length: 12 }, (_, i) => mod360(asc + i * 30));

  const planets: PlanetPosition[] = PLANETS.map(({ name, symbol, body }) => {
    const longitude = getPlanetLongitude(body, date);
    const sign = signOf(longitude);
    return { name, symbol, longitude, sign: sign.name, signSymbol: sign.symbol, signIndex: sign.index, degree: sign.degree, house: houseOf(longitude, asc), retrograde: isRetrograde(body, date) };
  });

  // Lunar nodes
  const nodes = calcLunarNodes(date);
  const northSign = signOf(nodes.north);
  const southSign = signOf(nodes.south);
  planets.push({
    name: "Сев. узел", symbol: "☊", longitude: nodes.north,
    sign: northSign.name, signSymbol: northSign.symbol, signIndex: northSign.index,
    degree: northSign.degree, house: houseOf(nodes.north, asc), retrograde: false,
  });
  planets.push({
    name: "Юж. узел", symbol: "☋", longitude: nodes.south,
    sign: southSign.name, signSymbol: southSign.symbol, signIndex: southSign.index,
    degree: southSign.degree, house: houseOf(nodes.south, asc), retrograde: false,
  });

  const aspects  = calcAspects(planets.slice(0, 10)); // only main planets
  const elements = calcElementStats(planets.slice(0, 10));
  const ascSign  = signOf(asc);
  const dominant = calcDominant(planets.slice(0, 10), aspects, ascSign.index);

  return {
    planets, ascendant: asc, ascSign: ascSign.name, mc, houses,
    aspects, elements, dominant,
  };
}
