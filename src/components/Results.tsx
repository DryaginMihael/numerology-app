import type { NumerologyResult } from "../lib/numerology";
import { NumberCard } from "./NumberCard";
import { PremiumSection } from "./PremiumSection";
import { ExploreLinks } from "./ExploreLinks";
import "./Results.css";

interface Props {
  result: NumerologyResult;
  date: Date;
}

export function Results({ result, date }: Props) {
  const formatted = date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="results">
      <p className="results__subtitle">Нумерологический портрет для {formatted}</p>
      <div className="results__grid">
        <NumberCard
          number={result.lifePathNumber}
          label="Число жизненного пути"
          hint={result.hints.lifePath}
          index={0}
        />
        <NumberCard
          number={result.birthdayNumber}
          label="Число дня рождения"
          hint={result.hints.birthday}
          index={1}
        />
        <NumberCard
          number={result.yearNumber}
          label="Число года рождения"
          hint={result.hints.year}
          index={2}
        />
      </div>
      <ExploreLinks current="/numerology" />
      <PremiumSection />
    </div>
  );
}
