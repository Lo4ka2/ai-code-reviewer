export {};

import chalk from 'chalk';
import { ReviewResult } from './reviewer.js';
import { DiffInfo } from './git.js';

export function formatReview(review: ReviewResult, diffInfo: DiffInfo): void {
  console.log('\n' + chalk.bold.cyan('=' .repeat(50)));
  console.log(chalk.bold.cyan('🤖 AI CODE REVIEW'));
  console.log(chalk.bold.cyan('=' .repeat(50)) + '\n');
  
  console.log(chalk.gray(`📊 Files: ${diffInfo.stats.files} | +${diffInfo.stats.insertions} / -${diffInfo.stats.deletions}\n`));
  
  console.log(chalk.bold('📝 Summary:'));
  console.log(chalk.white(review.summary) + '\n');
  
  if (review.issues.length > 0) {
    console.log(chalk.bold.red('⚠️ Issues found:\n'));
    
    const critical = review.issues.filter(i => i.severity === 'critical');
    const warnings = review.issues.filter(i => i.severity === 'warning');
    const suggestions = review.issues.filter(i => i.severity === 'suggestion');
    
    for (const issue of critical) {
      console.log(chalk.red(`  🔴 [CRITICAL] ${issue.message}`));
      if (issue.file) console.log(chalk.gray(`     📁 ${issue.file}${issue.line ? `:${issue.line}` : ''}`));
    }
    
    for (const issue of warnings) {
      console.log(chalk.yellow(`  🟡 [WARNING] ${issue.message}`));
      if (issue.file) console.log(chalk.gray(`     📁 ${issue.file}`));
    }
    
    for (const issue of suggestions) {
      console.log(chalk.blue(`  💡 [SUGGESTION] ${issue.message}`));
    }
    console.log();
  }
  
  if (review.suggestions.length > 0) {
    console.log(chalk.bold.green('✨ Suggestions for improvement:'));
    review.suggestions.forEach((s, i) => {
      console.log(chalk.green(`  ${i + 1}. ${s}`));
    });
    console.log();
  }
  
  const issueCount = review.issues.length;
  if (issueCount === 0) {
    console.log(chalk.bold.green('✅ No issues found! Good code! 🎉\n'));
  } else {
    console.log(chalk.bold.yellow(`📌 ${issueCount} issue(s) to address before committing.\n`));
  }
}