import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { DateForm } from "./components/DateForm";
import { Results } from "./components/Results";
import { ZodiacPage } from "./components/ZodiacPage";
import { NatalChartPage } from "./components/NatalChartPage";
import { ThemeToggle } from "./components/ThemeToggle";
import { calculate } from "./lib/numerology";
import type { NumerologyResult } from "./lib/numerology";
import "./App.css";

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(true);

  const [date, setDate] = useState<Date | null>(() => {
    const saved = localStorage.getItem("astral_date");
    return saved ? new Date(saved) : null;
  });

  const [result, setResult] = useState<NumerologyResult | null>(() => {
    const saved = localStorage.getItem("astral_date");
    return saved ? calculate(new Date(saved)) : null;
  });

  function handleToggleTheme() {
    setDark((v) => {
      const next = !v;
      document.documentElement.classList.toggle("light", !next);
      return next;
    });
  }

  function handleDateChange(d: Date) {
    setDate(d);
    setResult(calculate(d));
    localStorage.setItem("astral_date", d.toISOString());
  }

  const sidebarWidth = collapsed ? 56 : 200;

  return (
    <div className="app">
      <div className="app__bg" />
      <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />
      <ThemeToggle dark={dark} onToggle={handleToggleTheme} />
      <div className="app__main" style={{ marginLeft: sidebarWidth }}>
        <main className="app__content">
          <Routes>
            <Route path="/" element={<Navigate to="/numerology" replace />} />
            <Route path="/numerology" element={
              <>
                <header className="app__header">
                  <div className="app__icon">✦</div>
                  <h1 className="app__title">Нумерология</h1>
                  <p className="app__desc">
                    Введите дату рождения — и узнайте что числа говорят о вас
                  </p>
                </header>
                <DateForm onSubmit={handleDateChange} initialDate={date} />
                {result && date && <Results result={result} date={date} />}
              </>
            } />
            <Route path="/zodiac" element={
              <ZodiacPage date={date} onDateChange={handleDateChange} />
            } />
            <Route path="/natal" element={
              <NatalChartPage date={date} onDateChange={handleDateChange} />
            } />
            <Route path="*" element={<Navigate to="/numerology" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
