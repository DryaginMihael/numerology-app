import { useState, useRef, useEffect, useCallback } from "react";
import { DayPicker } from "react-day-picker";
import { ru } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { calculateNatalChart, ELEMENT_NAMES, QUALITY_NAMES } from "../lib/natalChart";
import type { NatalChartData } from "../lib/natalChart";
import { DOMINANT_PLANET_DESC, ELEMENT_DESC, QUALITY_DESC, PLANET_IN_SIGN } from "../data/interpretations";
import { searchPlaces } from "../lib/geocoding";
import type { GeoPlace } from "../lib/geocoding";
import { ChartWheel } from "./ChartWheel";
import { ExploreLinks } from "./ExploreLinks";
import "./NatalChartPage.css";

interface Props {
  date: Date | null;
  onDateChange: (d: Date) => void;
}

export function NatalChartPage({ date, onDateChange }: Props) {
  const [time, setTime] = useState("12:00");
  const [cityQuery, setCityQuery] = useState("");
  const [places, setPlaces] = useState<GeoPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<GeoPlace | null>(null);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [chartData, setChartData] = useState<NatalChartData | null>(null);
  const [calOpen, setCalOpen] = useState(false);
  const [calMonth, setCalMonth] = useState<Date>(date ?? new Date(2000, 0));
  const calRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (calRef.current && !calRef.current.contains(e.target as Node)) setCalOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleCityInput = useCallback((q: string) => {
    setCityQuery(q);
    setSelectedPlace(null);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (!q.trim()) { setPlaces([]); return; }
    searchTimer.current = setTimeout(async () => {
      setLoadingPlaces(true);
      const results = await searchPlaces(q);
      setPlaces(results);
      setLoadingPlaces(false);
    }, 300);
  }, []);

  function handleSelectPlace(p: GeoPlace) {
    setSelectedPlace(p);
    setCityQuery(p.name.split(",")[0]);
    setPlaces([]);
  }

  function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !selectedPlace) return;
    const [h, m] = time.split(":").map(Number);
    // Approximate UTC offset from longitude
    const utcOffset = selectedPlace.lon / 15;
    const utcDate = new Date(date);
    utcDate.setHours(h - utcOffset, m, 0, 0);
    const result = calculateNatalChart(utcDate, selectedPlace.lat, selectedPlace.lon);
    setChartData(result);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const dateLabel = date
    ? date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
    : "Выберите дату";

  return (
    <div className="natal-page">
      <header className="app__header">
        <div className="app__icon">✦</div>
        <h1 className="app__title">Натальная карта</h1>
        <p className="app__desc">
          Введите дату, время и место рождения для построения натальной карты
        </p>
      </header>

      <form className="natal-form" onSubmit={handleCalculate}>
        {/* Date picker */}
        <div className="natal-form__field">
          <label className="natal-form__label">Дата рождения</label>
          <div className="date-form__picker-wrap" ref={calRef}>
            <button
              type="button"
              className={`date-form__trigger ${calOpen ? "date-form__trigger--open" : ""} ${date ? "date-form__trigger--filled" : ""}`}
              onClick={() => setCalOpen(v => !v)}
            >
              <span className="date-form__trigger-icon">☽</span>
              <span className="date-form__trigger-label">{dateLabel}</span>
              <span className="date-form__trigger-arrow">{calOpen ? "▲" : "▼"}</span>
            </button>
            {calOpen && (
              <div className="date-form__popover">
                <DayPicker
                  mode="single"
                  locale={ru}
                  selected={date ?? undefined}
                  onSelect={(d) => { if (d) { onDateChange(d); setCalOpen(false); } }}
                  month={calMonth}
                  onMonthChange={setCalMonth}
                  disabled={{ after: new Date() }}
                  captionLayout="dropdown"
                  navLayout="around"
                  startMonth={new Date(1920, 0)}
                  endMonth={new Date()}
                />
              </div>
            )}
          </div>
        </div>

        {/* Time */}
        <div className="natal-form__field">
          <label className="natal-form__label" htmlFor="birth-time">Время рождения</label>
          <input
            id="birth-time"
            type="time"
            className="natal-form__input natal-form__input--time"
            value={time}
            onChange={e => setTime(e.target.value)}
          />
        </div>

        {/* City */}
        <div className="natal-form__field natal-form__field--city">
          <label className="natal-form__label" htmlFor="birth-city">Место рождения</label>
          <div className="natal-form__city-wrap">
            <input
              id="birth-city"
              type="text"
              className="natal-form__input"
              placeholder="Начните вводить город..."
              value={cityQuery}
              onChange={e => handleCityInput(e.target.value)}
              autoComplete="off"
            />
            {loadingPlaces && <span className="natal-form__city-loading">...</span>}
            {places.length > 0 && (
              <ul className="natal-form__city-list">
                {places.map((p, i) => (
                  <li key={i} className="natal-form__city-item" onClick={() => handleSelectPlace(p)}>
                    {p.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {selectedPlace && (
            <p className="natal-form__coords">
              {selectedPlace.lat.toFixed(4)}°, {selectedPlace.lon.toFixed(4)}°
            </p>
          )}
        </div>

        <button
          type="submit"
          className="date-form__button natal-form__submit"
          disabled={!date || !selectedPlace}
        >
          Построить карту
        </button>
      </form>

      {chartData && (
        <div className="natal-result" ref={resultRef}>
          <ChartWheel data={chartData} />

          {/* Elements & Qualities */}
          <div className="natal-section">
            <h3 className="natal-section__title">Стихии и качества</h3>
            <div className="natal-elements">
              {(["fire","earth","air","water"] as const).map(el => (
                <div key={el} className={`natal-element natal-element--${el}`}>
                  <span className="natal-element__name">{ELEMENT_NAMES[el]}</span>
                  <span className="natal-element__count">{chartData.elements[el]}</span>
                </div>
              ))}
            </div>
            <div className="natal-qualities">
              {(["cardinal","fixed","mutable"] as const).map(q => (
                <div key={q} className="natal-quality">
                  <span className="natal-quality__name">{QUALITY_NAMES[q]}</span>
                  <span className="natal-quality__count">{chartData.elements[q]}</span>
                </div>
              ))}
            </div>
            <p className="natal-dominant-text">
              Доминирует: <strong>{ELEMENT_NAMES[chartData.elements.dominantElement]}</strong> · <strong>{QUALITY_NAMES[chartData.elements.dominantQuality]}</strong>
            </p>
            <p className="natal-interp">{ELEMENT_DESC[chartData.elements.dominantElement]}</p>
            <p className="natal-interp">{QUALITY_DESC[chartData.elements.dominantQuality]}</p>
          </div>

          {/* Dominant planet */}
          <div className="natal-section">
            <h3 className="natal-section__title">Доминирующая планета</h3>
            <div className="natal-dominant">
              <span className="natal-dominant__symbol">{chartData.dominant.symbol}</span>
              <div className="natal-dominant__info">
                <span className="natal-dominant__name">{chartData.dominant.name}</span>
                <span className="natal-dominant__reasons">{chartData.dominant.reasons.join(" · ")}</span>
              </div>
              <span className="natal-dominant__score">{chartData.dominant.score} очков</span>
            </div>
            {DOMINANT_PLANET_DESC[chartData.dominant.name] && (
              <p className="natal-interp">{DOMINANT_PLANET_DESC[chartData.dominant.name]}</p>
            )}
          </div>

          {/* Planets */}
          <div className="natal-section">
            <h3 className="natal-section__title">Планеты</h3>
            <div className="natal-planet-table">
              {chartData.planets.map(p => {
                const interp = PLANET_IN_SIGN[p.name]?.[p.sign];
                return (
                  <div key={p.name} className={`natal-planet-row ${interp ? "natal-planet-row--expandable" : ""}`}>
                    <div className="natal-planet-row__main">
                      <span className="natal-planet-symbol">{p.symbol}</span>
                      <span className="natal-planet-name">{p.name}</span>
                      <span className="natal-planet-sign">{p.signSymbol} {p.sign}</span>
                      <span className="natal-planet-deg">{Math.floor(p.degree)}°{Math.round((p.degree % 1) * 60)}′</span>
                      <span className="natal-planet-house">Дом {p.house}</span>
                      {p.retrograde && <span className="natal-planet-retro">℞</span>}
                    </div>
                    {interp && (
                      <p className="natal-planet-interp">{interp}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Aspects */}
          {chartData.aspects.length > 0 && (
            <div className="natal-section">
              <h3 className="natal-section__title">Аспекты</h3>
              <div className="natal-aspects">
                {chartData.aspects.map((asp, i) => (
                  <div key={i} className="natal-aspect-row">
                    <span className="natal-aspect-planets">
                      {asp.symbol1} {asp.planet1}
                    </span>
                    <span className="natal-aspect-glyph" style={{ color: asp.color }}>{asp.glyph}</span>
                    <span className="natal-aspect-type" style={{ color: asp.color }}>{asp.type}</span>
                    <span className="natal-aspect-planets">
                      {asp.symbol2} {asp.planet2}
                    </span>
                    <span className="natal-aspect-orb">{asp.orb}°</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {chartData && <ExploreLinks current="/natal" />}
    </div>
  );
}
