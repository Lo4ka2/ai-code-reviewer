TypeScript CLI tool that reviews your code using OpenAI API

# 🤖 AI Code Reviewer

CLI-инструмент для автоматического ревью кода через AI.

## Установка

```bash
npm install
Использование
# Показать изменения без вызова AI
npx tsx src/index.ts --dry-run

# Показать правила проверки
npx tsx src/index.ts --rules

# Полное ревью (нужен OpenAI API ключ)
export OPENAI_API_KEY="ваш-ключ"
npx tsx src/index.ts
