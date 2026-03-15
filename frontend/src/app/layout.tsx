import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import NavWrapper from '@/components/NavWrapper';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Learning Management System',
  description: 'A modern, sequential LMS platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} text-slate-900 min-h-screen`}>
        <NavWrapper>
          {children}
        </NavWrapper>
      </body>
    </html>
  );
}
