import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'JadarTechtoys | Juguetes y Tecnología Navideña',
  description:
    'La magia de la Navidad con juguetes del futuro: robots con IA, drones acrobáticos y tecnología interactiva.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${jakarta.className} bg-white text-slate-800 antialiased`}>
        {children}
      </body>
    </html>
  );
}
