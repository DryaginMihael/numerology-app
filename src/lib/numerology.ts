export interface NumerologyResult {
  lifePathNumber: number;
  birthdayNumber: number;
  yearNumber: number;
  hints: {
    lifePath: string;
    birthday: string;
    year: string;
  };
}

function reduceToSingleDigit(n: number): number {
  if (n === 11 || n === 22 || n === 33) return n;
  if (n < 10) return n;
  return reduceToSingleDigit(
    String(n)
      .split("")
      .reduce((sum, d) => sum + Number(d), 0)
  );
}

function sumDigits(n: number): number {
  return String(n)
    .split("")
    .reduce((sum, d) => sum + Number(d), 0);
}

function reductionSteps(n: number): string {
  const steps: string[] = [String(n)];
  let current = n;
  while (current >= 10 && current !== 11 && current !== 22 && current !== 33) {
    const digits = String(current).split("").join("+");
    const next = sumDigits(current);
    steps.push(`${digits} = ${next}`);
    current = next;
  }
  return steps.join(" → ");
}

export function calculate(date: Date): NumerologyResult {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  const dayReduced = reduceToSingleDigit(sumDigits(day));
  const monthReduced = reduceToSingleDigit(month);
  const yearReduced = reduceToSingleDigit(sumDigits(year));

  const lifePathSum = dayReduced + monthReduced + yearReduced;
  const lifePathNumber = reduceToSingleDigit(lifePathSum);
  const birthdayNumber = reduceToSingleDigit(day);
  const yearNumber = reduceToSingleDigit(sumDigits(year));

  const hints = {
    birthday: `День рождения: ${reductionSteps(day)}`,
    year: `Год: ${reductionSteps(year)}`,
    lifePath: [
      `День ${day} → ${dayReduced}`,
      `Месяц ${month} → ${monthReduced}`,
      `Год ${year} → ${yearReduced}`,
      `Сумма: ${dayReduced}+${monthReduced}+${yearReduced} = ${lifePathSum}`,
      ...(lifePathSum !== lifePathNumber ? [`${reductionSteps(lifePathSum)}`] : []),
    ].join("\n"),
  };

  return { lifePathNumber, birthdayNumber, yearNumber, hints };
}
