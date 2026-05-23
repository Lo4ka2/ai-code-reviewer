// src/git.ts
import simpleGit from 'simple-git';

const git = simpleGit();

export interface DiffInfo {
  stagedDiff: string;
  filesChanged: string[];
  stats: {
    insertions: number;
    deletions: number;
    files: number;
  };
}

export async function getStagedDiff(): Promise<DiffInfo> {
  try {
    const status = await git.status();
    const stagedFiles = status.staged;
    
    if (stagedFiles.length === 0) {
      throw new Error('No staged files found. Run "git add" first.');
    }
    
    const diff = await git.diff(['--staged']);
    const diffSummary = await git.diffSummary(['--staged']);
    
    return {
      stagedDiff: diff,
      filesChanged: stagedFiles,
      stats: {
        insertions: diffSummary.insertions,
        deletions: diffSummary.deletions,
        files: diffSummary.files.length
      }
    };
  } catch (error) {
    throw new Error(`Git error: ${error instanceof Error ? error.message : String(error)}`);
  }
}