import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SafeSpeak — Anonymous, Multilingual Health Support',
  description:
    "A quiet, safe space to talk about what you're going through — in the language you're comfortable with. No name or profile required.",
  openGraph: {
    title: 'SafeSpeak — Talk freely. Be heard. Stay anonymous.',
    description: 'Anonymous, multilingual peer chat with automatic translation.',
  },
};

export const viewport: Viewport = {
  themeColor: '#F7F1E8',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
