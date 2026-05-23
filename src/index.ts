#!/usr/bin/env node 
// src/index.ts
import { program } from 'commander';
import chalk from 'chalk';
import { getStagedDiff } from './git.js';
import { reviewCode } from './reviewer.js';
import { formatReview } from './formatter.js';
import { loadConfig } from './config.js';

program
  .name('ai-review')
  .description('AI-powered code review for staged git changes')
  .version('1.0.0')
  .option('-m, --model <model>', 'OpenAI model to use', 'gpt-4o-mini')
  .option('-r, --rules', 'Show current review rules')
  .option('--dry-run', 'Show diff without calling AI')
  .parse(process.argv);

const options = program.opts();

async function main() {
  try {
    console.log(chalk.gray('🔍 Fetching staged changes...'));
    const diffInfo = await getStagedDiff();
    
    if (diffInfo.stagedDiff.trim() === '') {
      console.log(chalk.yellow('⚠️ No changes in staged files.'));
      process.exit(0);
    }
    
    if (options.dryRun) {
      console.log(chalk.cyan('\n📄 Staged diff:\n'));
      console.log(diffInfo.stagedDiff);
      console.log(chalk.gray(`\nFiles: ${diffInfo.stats.files}, +${diffInfo.stats.insertions}/-${diffInfo.stats.deletions}`));
      process.exit(0);
    }
    
    if (options.rules) {
      const config = loadConfig();
      console.log(chalk.cyan('\n📋 Current review rules:\n'));
      config.rules.forEach((rule: string, i: number) => console.log(`${i + 1}. ${rule}`));
      console.log();
      process.exit(0);
    }
    
    const config = loadConfig();
    
    // Добавляем API ключ из переменной окружения
    config.apiKey = process.env.OPENAI_API_KEY;
    
    if (!config.apiKey) {
      console.log(chalk.red('\n❌ OPENAI_API_KEY environment variable is not set.'));
      console.log(chalk.yellow('\n💡 Set it with:'));
      console.log(chalk.white('   $env:OPENAI_API_KEY="your-api-key" (Windows PowerShell)'));
      console.log(chalk.white('   or'));
      console.log(chalk.white('   export OPENAI_API_KEY="your-api-key" (Mac/Linux)\n'));
      process.exit(1);
    }
    
    console.log(chalk.gray('🤖 Sending to AI for review...\n'));
    const review = await reviewCode(diffInfo, config);
    formatReview(review, diffInfo);
    
    // Exit with error code if there are critical issues
    const hasCritical = review.issues.some(i => i.severity === 'critical');
    process.exit(hasCritical ? 1 : 0);
    
  } catch (error) {
    console.error(chalk.red(`\n❌ Error: ${error instanceof Error ? error.message : String(error)}`));
    process.exit(1);
  }
}

main();