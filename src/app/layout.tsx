import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Deviaty Hub | OS de Crecimiento Clínico",
  description: "Sistema operativo inteligente para la gestión y crecimiento de clínicas dentales.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className={inter.className}>
        <main className="relative min-h-screen overflow-x-hidden">
          {/* Subtle background decoration */}
          <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
            <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-violet/5 blur-[120px] rounded-full" />
          </div>

          {children}
        </main>
      </body>
    </html>
  );
}
