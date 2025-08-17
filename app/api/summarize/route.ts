// app/api/summarize/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = process.env.GROQ_MODEL || 'llama3-70b-8192';

export async function POST(req: NextRequest) {
  try {
    const { transcript, prompt } = await req.json();

    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json({ error: 'Missing transcript' }, { status: 400 });
    }

    // keep the prompt short, and include structural requirement
    const system = `You are an assistant that writes crisp, structured meeting summaries.\n` +
      `Always respond in Markdown with sections: Overview, Key Decisions, Action Items (with owner & due date if present), Risks/Blockers.`;

    const user = `CUSTOM INSTRUCTION: ${prompt || 'Summarize succinctly.'}\n` +
      `TRANSCRIPT:\n${transcript}`;

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.2,
      max_tokens: 1200
    });

    const summary = completion.choices?.[0]?.message?.content || '';

    return NextResponse.json({ summary });
  } catch (err: any) {
    console.error('Summarize error', err);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
