import { NextRequest, NextResponse } from 'next/server';
import { listFiles } from '@/lib/database';
import { chatWithLLM } from '@/lib/llm';

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 });
    }

    const files = listFiles();
    const fileContext = files
      .map((f) => `File: ${f.original_name}\n${f.extracted_text || '(No text extracted)'}`)
      .join('\n\n---\n\n');

    const systemPrompt = `You are a helpful assistant that can query and analyze documents. 
Here are the uploaded documents for reference:

${fileContext || 'No documents uploaded yet.'}

Answer the user's question based on these documents when relevant.`;

    const { content, isPdf } = await chatWithLLM([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message },
    ]);

    return NextResponse.json({ content, isPdf });
  } catch (error: any) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
