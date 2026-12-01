import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'AcademyPilot AI — Grow with every inquiry', description: 'A calm, organized workspace for academy inquiries, follow-ups and trial classes.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
