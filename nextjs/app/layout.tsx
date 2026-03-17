import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RMBG.PRO API Example - Next.js',
  description: 'Minimal Next.js example for RMBG.PRO remove background API.'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
