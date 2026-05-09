import { useState } from "react";
import "./PremiumSection.css";

const FEATURES = [
  {
    icon: "◎",
    title: "Персональный год",
    desc: "Узнайте число, управляющее вашим текущим годом, и что оно означает для карьеры, отношений и здоровья.",
  },
  {
    icon: "⟡",
    title: "Совместимость",
    desc: "Введите даты рождения двух людей — и получите детальный анализ нумерологической совместимости.",
  },
  {
    icon: "↗",
    title: "Поделиться результатом",
    desc: "Сохраните красивую карточку с вашим портретом или отправьте другу ссылку с расчётами.",
  },
];

export function PremiumSection() {
  const [open, setOpen] = useState(true);
  const [toast, setToast] = useState(false);

  function handleCta() {
    setToast(true);
    setTimeout(() => setToast(false), 3000);
  }

  return (
    <div className={`premium ${open ? "premium--open" : ""}`}>
      <button className="premium__toggle" onClick={() => setOpen((v) => !v)}>
        <span className="premium__toggle-left">
          <span className="premium__lock">✦</span>
          <span className="premium__toggle-text">
            <span className="premium__toggle-title">Расширенный анализ</span>
            <span className="premium__toggle-sub">3 функции доступны по подписке</span>
          </span>
        </span>
        <span className="premium__chevron">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="premium__body">
          <div className="premium__features">
            {FEATURES.map((f) => (
              <div key={f.title} className="premium__feature">
                <span className="premium__feature-icon">{f.icon}</span>
                <div>
                  <p className="premium__feature-title">{f.title}</p>
                  <p className="premium__feature-desc">{f.desc}</p>
                </div>
                <span className="premium__feature-lock">🔒</span>
              </div>
            ))}
          </div>

          <div className="premium__cta">
            <p className="premium__cta-text">
              Откройте полный нумерологический портрет — персональный год, совместимость и многое другое.
            </p>
            <button className="premium__cta-btn" onClick={handleCta}>
              Получить полный доступ
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="premium__toast">
          🛠 Функционал пока в разработке
        </div>
      )}
    </div>
  );
}
