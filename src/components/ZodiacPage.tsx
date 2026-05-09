import { DateForm } from "./DateForm";
import { getZodiacSign } from "../lib/zodiac";
import { getZodiacAspects } from "../data/zodiacAspects";
import { ExploreLinks } from "./ExploreLinks";
import "./ZodiacPage.css";

const SIGN_SYMBOLS: Record<string, string> = {
  "Овен": "♈", "Телец": "♉", "Близнецы": "♊", "Рак": "♋",
  "Лев": "♌", "Дева": "♍", "Весы": "♎", "Скорпион": "♏",
  "Стрелец": "♐", "Козерог": "♑", "Водолей": "♒", "Рыбы": "♓",
};

interface Props {
  date: Date | null;
  onDateChange: (d: Date) => void;
}

const ASPECT_CONFIG: { key: string; label: string; icon: string }[] = [
  { key: "love",       label: "Любовь и отношения", icon: "♡" },
  { key: "career",     label: "Карьера",             icon: "✦" },
  { key: "money",      label: "Финансы",             icon: "◈" },
  { key: "health",     label: "Здоровье",            icon: "⊕" },
  { key: "friendship", label: "Дружба",              icon: "⚭" },
  { key: "growth",     label: "Личный рост",         icon: "△" },
];

export function ZodiacPage({ date, onDateChange }: Props) {
  const sign = date ? getZodiacSign(date) : null;
  const aspects = sign ? getZodiacAspects(sign.name) : null;

  const formatted = date?.toLocaleDateString("ru-RU", {
    day: "numeric", month: "long", year: "numeric",
  });

  return (
    <div className="zodiac-page">
      <header className="app__header">
        <div className="app__icon">✦</div>
        <h1 className="app__title">Знак зодиака</h1>
        <p className="app__desc">
          Введите дату рождения — и узнайте ваш знак и его характеристики
        </p>
      </header>

      <DateForm onSubmit={onDateChange} initialDate={date} />

      {sign && (
        <div className="zodiac-result">
          <p className="zodiac-result__subtitle">Знак зодиака для {formatted}</p>

          <div className="zodiac-card">
            <div className="zodiac-card__symbol">{sign.symbol}</div>
            <div className="zodiac-card__info">
              <h2 className="zodiac-card__name">{sign.name}</h2>
              <p className="zodiac-card__dates">{sign.dates}</p>
              <div className="zodiac-card__meta">
                <span className="zodiac-card__meta-item">
                  <span className="zodiac-card__meta-label">Стихия</span>
                  {sign.element}
                </span>
                <span className="zodiac-card__meta-item">
                  <span className="zodiac-card__meta-label">Планета</span>
                  {sign.planet}
                </span>
              </div>
            </div>
          </div>

          <div className="zodiac-traits">
            {sign.traits.map((t) => (
              <span key={t} className="zodiac-trait">{t}</span>
            ))}
          </div>

          <div className="zodiac-desc">
            <p>{sign.description}</p>
          </div>

          {aspects && (
            <>
              <div className="zodiac-aspects-grid">
                {ASPECT_CONFIG.map(({ key, label, icon }) => (
                  <div key={key} className="zodiac-aspect-card">
                    <div className="zodiac-aspect-card__header">
                      <span className="zodiac-aspect-card__icon">{icon}</span>
                      <span className="zodiac-aspect-card__label">{label}</span>
                    </div>
                    <p className="zodiac-aspect-card__text">
                      {(aspects as unknown as Record<string, string>)[key]}
                    </p>
                  </div>
                ))}
              </div>

              <div className="zodiac-swrow">
                <div className="zodiac-sw-card zodiac-sw-card--strengths">
                  <h4 className="zodiac-sw-card__title">Сильные стороны</h4>
                  <ul className="zodiac-sw-list">
                    {aspects.strengths.map(s => (
                      <li key={s} className="zodiac-sw-item zodiac-sw-item--strength">{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="zodiac-sw-card zodiac-sw-card--weaknesses">
                  <h4 className="zodiac-sw-card__title">Зоны роста</h4>
                  <ul className="zodiac-sw-list">
                    {aspects.weaknesses.map(w => (
                      <li key={w} className="zodiac-sw-item zodiac-sw-item--weakness">{w}</li>
                    ))}
                  </ul>
                </div>
                <div className="zodiac-sw-card zodiac-sw-card--compatible">
                  <h4 className="zodiac-sw-card__title">Совместимость</h4>
                  <div className="zodiac-compatible-list">
                    {aspects.compatible.map(c => (
                      <span key={c} className="zodiac-compatible-item">
                        <span className="zodiac-compatible-item__icon">{SIGN_SYMBOLS[c]}</span>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {sign && <ExploreLinks current="/zodiac" />}
    </div>
  );
}
