import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Exhibition Platform',
  description: 'Online Exhibition Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}