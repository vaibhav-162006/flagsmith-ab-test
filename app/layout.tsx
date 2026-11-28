import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Flagsmith A/B Test: Signup Form Experiment',
  description: '3-field vs 6-field signup form A/B test with Flagsmith Experimentation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}