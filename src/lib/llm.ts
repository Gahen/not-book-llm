import OpenAI from 'openai';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'nvidia/nemotron-3-super-120b-a12b:free';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': process.env.OPENROUTER_REFERER || 'http://localhost:3000',
    'X-Title': process.env.OPENROUTER_TITLE || 'Document Assistant',
  },
});

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function chatWithLLM(
  messages: ChatMessage[],
  options?: { model?: string; temperature?: number }
): Promise<{ content: string; isPdf?: boolean }> {
  const response = await openai.chat.completions.create({
    model: options?.model || OPENROUTER_MODEL,
    messages: messages as any,
    temperature: options?.temperature || 0.7,
  });

  const choice = response.choices[0];
  const content = choice.message?.content || '';

  const isPdf = content.includes('[PDF]') || content.toLowerCase().includes('generate pdf');

  return { content, isPdf };
}
