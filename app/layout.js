import './globals.css';

export const metadata = {
  title: 'Mod Browser - AI Powered',
  description: 'Discover Minecraft mods with AI assistance',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
