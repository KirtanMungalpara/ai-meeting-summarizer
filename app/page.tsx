// app/page.tsx
'use client';

import { useState } from 'react';

export default function HomePage() {
  const [transcript, setTranscript] = useState('');
  const [prompt, setPrompt] = useState('Summarize in concise bullet points and list action items with owners and due dates if present.');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [emails, setEmails] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setTranscript(text);
  };

  const generate = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, prompt })
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || 'Generation failed');
      }
      const data = await res.json();
      setSummary(data.summary || '');
    } catch (err: any) {
      setMessage(err?.message || 'Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  const sendEmail = async () => {
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: emails, subject: 'Meeting Summary', content: summary })
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || 'Send failed');
      }
      setMessage('Email sent successfully.');
    } catch (err: any) {
      setMessage(err?.message || 'Failed to send email');
    } finally {
      setSending(false);
    }
  };

  return (
    <main>
      <h1>AI Meeting Notes Summarizer</h1>
      <p className="small">Upload a .txt file or paste your transcript below. Add a custom instruction. Generate, edit, and share via email.</p>

      <div className="card">
        <label>Upload Transcript (.txt)</label>
        <input type="file" accept=".txt" onChange={onFileChange} />

        <label>Or Paste Transcript</label>
        <textarea rows={10} placeholder="Paste transcript here..." value={transcript} onChange={(e) => setTranscript(e.target.value)} />

        <label>Custom Instruction / Prompt</label>
        <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} />

        <div className="row" style={{ marginTop: 12 }}>
          <button disabled={loading || !transcript.trim()} onClick={generate}>
            {loading ? 'Generating…' : 'Generate Summary'}
          </button>
        </div>
      </div>

      {summary && (
        <div className="card">
          <label>Editable Summary</label>
          <textarea rows={14} value={summary} onChange={(e) => setSummary(e.target.value)} />
          <hr />
          <label>Share via Email (comma-separated)</label>
          <input type="text" placeholder="alice@example.com, bob@company.com" value={emails} onChange={(e) => setEmails(e.target.value)} />
          <div className="row" style={{ marginTop: 12 }}>
            <button disabled={sending || !summary.trim() || !emails.trim()} onClick={sendEmail}>
              {sending ? 'Sending…' : 'Send Email'}
            </button>
          </div>
        </div>
      )}

      {message && <p className="small">{message}</p>}
    </main>
  );
}
