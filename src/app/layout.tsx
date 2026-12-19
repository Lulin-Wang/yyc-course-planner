import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AppFooter } from '@/components/AppFooter';
import { AppHeader } from '@/components/AppHeader';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'YYC 高中选课助手 | Calgary Course Planner',
  description:
    '面向 Calgary 华人及双语家庭的高中 3 年选课沙盘，支持 CBE/CCSD 毕业规则校验、省考负荷预警与大学专业匹配。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <AppHeader />
        <main className="flex-1 flex flex-col">{children}</main>
        <AppFooter />
      </body>
    </html>
  );
}
