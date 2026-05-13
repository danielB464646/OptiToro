import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OptiToro — AI Cost & Usage Intelligence Dashboard',
  description:
    'Real-time AI spend analytics, ROI scoring, and LLM-powered insights for R&D Operations teams.',
  keywords: ['AI spend', 'cost analytics', 'ROI dashboard', 'AI arbitrage', 'fintech'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
