export {};

import OpenAI from 'openai';
import { Config } from './config.js';
import { DiffInfo } from './git.js';

export interface ReviewResult {
  summary: string;
  issues: Array<{
    severity: 'critical' | 'warning' | 'suggestion';
    file?: string;
    line?: number;
    message: string;
  }>;
  suggestions: string[];
}

export async function reviewCode(diffInfo: DiffInfo, config: Config): Promise<ReviewResult> {
  if (!config.apiKey) {
    throw new Error('OpenAI API key not found. Set OPENAI_API_KEY environment variable or add to .ai-reviewer.json');
  }
  
  const openai = new OpenAI({ apiKey: config.apiKey });
  
  const rulesText = config.rules.map((r: string, i: number) => (i + 1) + '. ' + r).join('\n');
  
  const prompt = `
You are a senior code reviewer. Review the following git diff.

## Rules to follow:
${rulesText}

## Diff to review:
\`\`\`diff
${diffInfo.stagedDiff}
\`\`\`

## Statistics:
- Files changed: ${diffInfo.stats.files}
- Insertions: +${diffInfo.stats.insertions}
- Deletions: -${diffInfo.stats.deletions}

Please respond in valid JSON format:
{
  "summary": "Brief overview of the changes and overall assessment",
  "issues": [
    {
      "severity": "critical",
      "file": "filename.ts",
      "line": 42,
      "message": "Description of the issue"
    }
  ],
  "suggestions": ["Suggestion 1", "Suggestion 2"]
}

Be concise and actionable. Focus on real problems, not nitpicking.
`;

  const response = await openai.chat.completions.create({
    model: config.model,
    messages: [
      { role: 'system', content: 'You are a code review expert. Always respond with valid JSON.' },
      { role: 'user', content: prompt }
    ],
    temperature: config.temperature,
    max_tokens: config.maxTokens,
    response_format: { type: 'json_object' }
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error('Empty response from AI');
  }
  
  return JSON.parse(content) as ReviewResult;
}