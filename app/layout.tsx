import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GoldCalc - Embeddable Gold Calculator',
  description: 'Professional gold buying calculator widgets for jewelers and refineries',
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
