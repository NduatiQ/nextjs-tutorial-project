//Add the global.css style to your root layour
import '@/app/ui/global.css';
//Import the inter font form fonts.ts to use in the body text
import { inter } from '@/app/ui/fonts';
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
