import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'В\'язані іграшки ручної роботи | Крамниця',
  description:
    'Унікальні в\'язані іграшки ручної роботи. Кожна іграшка — з любов\'ю та теплом. Замовляйте онлайн з доставкою по Україні.',
  keywords: ['в\'язані іграшки', 'хендмейд', 'ручна робота', 'амігурумі', 'подарунок'],
  openGraph: {
    title: 'В\'язані іграшки ручної роботи',
    description: 'Унікальні в\'язані іграшки з любов\'ю',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uk">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-cream-50 antialiased">{children}</body>
    </html>
  );
}
