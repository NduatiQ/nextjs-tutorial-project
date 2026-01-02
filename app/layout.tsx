//Add the global.css style to your root layour
import '@/app/ui/global.css';
//Import the inter font form fonts.ts to use in the body text
import { inter } from '@/app/ui/fonts';
//adding metadata for the app
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nduati Dashboard',
  description: 'The official Next.js course dashboard built with app router by Quentine Nduati',
  metadataBase: ('https://next-learn-dashboard.vercel.sh')
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className = {`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
