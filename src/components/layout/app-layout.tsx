import { Inter } from 'next/font/google';

type AppLayoutProps = {
  children: React.ReactNode;
};

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-inter',
});

export const AppLayout = ({ children }: AppLayoutProps) => {
  return (
    <div
      className={`${inter.className} relative flex min-h-screen flex-col bg-slate-50 font-inter`}
    >
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
};
