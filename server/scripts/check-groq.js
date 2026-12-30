import { config } from '../config.js';
import { loadKnowledgeBase } from '../knowledge/loader.js';
import {
  ChatError,
  clearModelCache,
  createChatReply,
  isGroqConfigured,
  resolveModel,
} from '../services/groq.js';

async function main() {
  if (!isGroqConfigured()) {
    console.error('GROQ_API_KEY is not configured. Add it to server/.env (never commit the real key).');
    process.exitCode = 1;
    return;
  }

  const knowledge = await loadKnowledgeBase();
  console.log(`Knowledge base: ${knowledge.charCount} characters across ${knowledge.sections.length} sections.`);

  clearModelCache();
  const model = await resolveModel();
  console.log(`Preferred model: ${config.groqModel}`);
  console.log(`Active model:    ${model}`);

  const question = process.argv.slice(2).join(' ') || 'In one short sentence, what is Piyush studying?';
  const { reply, model: usedModel } = await createChatReply({ message: question, history: [] });
  console.log(`\nQuestion: ${question}`);
  console.log(`Model used: ${usedModel}`);
  console.log(`\nReply:\n${reply}`);
}

main().catch((error) => {
  if (error instanceof ChatError) {
    console.error(error.message);
  } else {
    console.error(error?.message || error);
  }
  process.exitCode = 1;
});
