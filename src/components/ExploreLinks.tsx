import { Link } from "react-router-dom";
import "./ExploreLinks.css";

const ALL_SECTIONS = [
  { path: "/numerology", icon: "✦", title: "Нумерология",     desc: "Числа жизненного пути и судьбы" },
  { path: "/zodiac",     icon: "☽", title: "Знак зодиака",    desc: "Любовь, карьера, здоровье и совместимость" },
  { path: "/natal",      icon: "⊕", title: "Натальная карта", desc: "Положение планет в момент рождения" },
];

interface Props {
  current: "/numerology" | "/zodiac" | "/natal";
}

export function ExploreLinks({ current }: Props) {
  const links = ALL_SECTIONS.filter(s => s.path !== current);
  return (
    <div className="explore">
      <p className="explore__title">Хотите узнать больше?</p>
      <div className="explore__links">
        {links.map(s => (
          <Link key={s.path} to={s.path} className="explore__card">
            <span className="explore__icon">{s.icon}</span>
            <div>
              <p className="explore__card-title">{s.title}</p>
              <p className="explore__card-desc">{s.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
