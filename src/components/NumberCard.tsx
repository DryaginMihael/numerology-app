import { numberDescriptions } from "../data/descriptions";
import "./NumberCard.css";

interface Props {
  number: number;
  label: string;
  hint: string;
  index?: number;
}

export function NumberCard({ number, label, hint, index = 0 }: Props) {
  const desc = numberDescriptions[number];

  return (
    <div
      className="number-card"
      style={{ animationDelay: `${index * 120}ms` }}
    >
      <div className="number-card__header">
        <span className="number-card__label">{label}</span>
        <span className="number-card__number">{number}</span>
      </div>
      <div className="number-card__hint-wrap">
        <button className="number-card__hint-btn" aria-label="Как считалось">?</button>
        <div className="number-card__tooltip">
          <p className="number-card__tooltip-title">Как считалось</p>
          <pre className="number-card__tooltip-body">{hint}</pre>
        </div>
      </div>
      {desc && (
        <>
          <p className="number-card__title">{desc.title}</p>
          <div className="number-card__traits">
            {desc.traits.map((t) => (
              <span key={t} className="number-card__trait">
                {t}
              </span>
            ))}
          </div>
          <p className="number-card__description">{desc.description}</p>
        </>
      )}
    </div>
  );
}
