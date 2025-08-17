// app/layout.tsx
import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'AI Meeting Notes Summarizer',
  description: 'Upload transcripts, generate summaries, edit and share via email.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer style={{ textAlign: 'center', padding: 20, color: '#666', fontSize: 13 }}>
          Built with ❤️ — keep it minimal for the assignment.
        </footer>
      </body>
    </html>
  );
}
