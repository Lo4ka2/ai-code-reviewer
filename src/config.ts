export {};// src/config.ts
export interface Config {
  apiKey?: string;
  model: string;
  maxTokens: number;
  temperature: number;
  rules: string[];
}

const defaultConfig: Config = {
  model: 'gpt-4o-mini',
  maxTokens: 1000,
  temperature: 0.7,
  rules: [
    'Check for potential bugs or edge cases',
    'Ensure error handling is present',
    'Look for code duplication',
    'Verify TypeScript types are properly used'
  ]
};

export function loadConfig(): Config {
  // Пока просто возвращаем дефолтный конфиг
  // API ключ нужно будет передавать через переменную окружения при запуске
  return { ...defaultConfig };
}