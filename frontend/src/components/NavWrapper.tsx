'use client';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function NavWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideNavbar = pathname?.startsWith('/course/');

  return (
    <div className={`flex flex-col min-h-screen ${hideNavbar ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {!hideNavbar && <Navbar />}
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
