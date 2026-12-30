import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_KNOWLEDGE_PATH = path.join(__dirname, 'info.txt');

let cachedKnowledge = null;

export function getKnowledgeFilePath() {
  const configuredPath = process.env.KNOWLEDGE_FILE_PATH?.trim();
  return configuredPath ? path.resolve(configuredPath) : DEFAULT_KNOWLEDGE_PATH;
}

/**
 * Split the knowledge document into logical sections.
 *
 * The current knowledge base is small enough to send to the model in full.
 * These sections are exposed separately so a future retriever (for example,
 * Qdrant + embeddings) can select only the relevant parts without changing the
 * chat route or Groq integration.
 */
export function splitIntoSections(text) {
  const lines = text.split(/\r?\n/);
  const sections = [];
  let current = null;
  let inFence = false;

  const pushCurrent = () => {
    if (!current) return;
    const body = current.lines.join('\n').trim();
    if (body) {
      sections.push({
        title: current.title,
        heading: current.heading,
        text: body,
      });
    }
  };

  const isTopLevelHeading = (line) =>
    /^\d+\.\s+[A-Z]/.test(line) || /^PROJECT\s+[A-Z]\s+[—-]/.test(line);

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
    }

    if (!inFence && isTopLevelHeading(line.trim())) {
      pushCurrent();
      current = { title: line.trim(), heading: line.trim(), lines: [line] };
    } else if (current) {
      current.lines.push(line);
    } else {
      current = { title: 'Overview', heading: 'Overview', lines: [line] };
    }
  }

  pushCurrent();
  return sections;
}

/**
 * Read info.txt from disk, caching it by modification time.
 * Editing the file is enough for the next chat request to use the new content;
 * no restart or code change is required.
 */
export async function loadKnowledgeBase() {
  const filePath = getKnowledgeFilePath();
  const stat = await fs.stat(filePath);

  if (
    cachedKnowledge &&
    cachedKnowledge.filePath === filePath &&
    cachedKnowledge.mtimeMs === stat.mtimeMs &&
    cachedKnowledge.size === stat.size
  ) {
    return cachedKnowledge;
  }

  const text = (await fs.readFile(filePath, 'utf8')).trim();
  if (!text) {
    throw new Error('Knowledge base file is empty.');
  }

  cachedKnowledge = {
    filePath,
    text,
    charCount: text.length,
    size: stat.size,
    mtimeMs: stat.mtimeMs,
    updatedAt: new Date(stat.mtimeMs).toISOString(),
    sections: splitIntoSections(text),
  };

  return cachedKnowledge;
}

/** Useful for tests when the file is replaced without changing its mtime. */
export function clearKnowledgeCache() {
  cachedKnowledge = null;
}
