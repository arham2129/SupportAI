import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import NextTopLoader from 'nextjs-toploader';

export const metadata: Metadata = {
  title: 'SupportAI — AI Customer Support Agent Builder',
  description: 'Train an AI support agent on your docs. Deploy in 5 minutes. Multi-tenant SaaS platform for AI-powered customer support.',
  keywords: ['AI support', 'customer support', 'RAG', 'chatbot', 'knowledge base'],
  openGraph: {
    title: 'SupportAI',
    description: 'Train an AI support agent on your docs. Deploy in 5 minutes.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('supportai-theme') || 'dark';
                  if (theme === 'light') {
                    document.documentElement.setAttribute('data-theme', 'light');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${GeistSans.variable} ${GeistMono.variable} font-sans`}>
        <NextTopLoader color="var(--accent-primary)" height={2} showSpinner={false} />
        {children}
      </body>
    </html>
  );
}
