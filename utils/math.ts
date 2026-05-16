import { Difficulty, DIFFICULTY_CONFIG, Operation } from '../constants/game';

export const generateOperation = (difficulty: Difficulty, mode: string): Operation => {
  const config = DIFFICULTY_CONFIG[difficulty];
  const operators = config.operators;
  const operator = operators[Math.floor(Math.random() * operators.length)];
  const [min, max] = config.range;

  let a = Math.floor(Math.random() * (max - min + 1)) + min;
  let b = Math.floor(Math.random() * (max - min + 1)) + min;

  // Ensure division results in an integer and b is not 0
  if (operator === '/') {
    b = Math.floor(Math.random() * (max / 2 - min + 1)) + min;
    if (b === 0) b = 1;
    a = b * (Math.floor(Math.random() * 10) + 1);
  }

  let result: number;
  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/': result = a / b; break;
    default: result = a + b;
  }

  const text = `${a} ${operator} ${b}`;
  const operation: Operation = { text, result };

  if (mode === 'multiple_choice') {
    const options = new Set<number>();
    options.add(result);
    while (options.size < 4) {
      const offset = Math.floor(Math.random() * 11) - 5;
      const fakeResult = result + (offset === 0 ? 1 : offset);
      if (fakeResult >= 0) options.add(fakeResult);
    }
    operation.options = Array.from(options).sort(() => Math.random() - 0.5);
  }

  if (mode === 'true_false') {
    const isCorrect = Math.random() > 0.5;
    operation.isCorrect = isCorrect;
    if (!isCorrect) {
      const offset = Math.floor(Math.random() * 5) + 1;
      operation.result = result + (Math.random() > 0.5 ? offset : -offset);
    }
  }

  return operation;
};
