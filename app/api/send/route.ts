// app/api/send/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || 'Summarizer <no-reply@example.com>';

export async function POST(req: NextRequest) {
  try {
    const { to, subject, content } = await req.json();

    if (!to || !content) {
      return NextResponse.json({ error: 'Missing recipients or content' }, { status: 400 });
    }

    const recipients = String(to)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!recipients.length) {
      return NextResponse.json({ error: 'No valid recipient emails' }, { status: 400 });
    }

    const escaped = content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

    const html = `
      <div style="font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; line-height: 1.5;">
        <h2 style="margin:0 0 12px;">Meeting Summary</h2>
        <div>${escaped}</div>
      </div>
    `;

    await resend.emails.send({
      from: FROM,
      to: recipients,
      subject: subject || 'Meeting Summary',
      html
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('Send email error', err);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
