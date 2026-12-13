import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'CASS 15 Safeguarding Health Check',
  description:
    'Browser-only self-assessment for payments and e-money firms subject to CASS 15. Demonstration only. Not legal or regulatory advice.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-screen flex-col bg-paper text-ink antialiased">
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <header className="bg-navy text-white">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-1 px-4 py-4">
            <p className="text-sm font-medium">Easton Operations</p>
            <p className="text-lg font-semibold leading-tight">
              CASS 15 Safeguarding Health Check
            </p>
          </div>
        </header>
        <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-3xl px-4 pb-10 text-sm text-muted">
          <p>Demonstration only. Not legal or regulatory advice.</p>
        </footer>
      </body>
    </html>
  );
}
