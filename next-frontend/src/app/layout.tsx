import type { Metadata } from "next";
import "./globals.css";
import "./flaura-theme.css";
import "./flaura-mobile.css";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import MobileNavigationSystem from "@/components/MobileNavigationSystem";

export const metadata: Metadata = {
  title: "FLAURA | Handcrafted Luxury Botanical Wax Sanctuary",
  description: "A little luxury in every glow. Pure soy wax handcrafted botanical candles, sculptural candles, and bespoke luxury gifting hampers.",
  metadataBase: new URL("https://flaura-candles.vercel.app"),
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "FLAURA | Handcrafted Luxury Botanical Wax Sanctuary",
    description: "A little luxury in every glow. Handcrafted scented candles to bring warmth, luxury and fragrance to your space.",
    url: "https://flaura-candles.vercel.app",
    siteName: "FLAURA Scented Candles",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "FLAURA Luxury Botanical Candles & Gifting Studio",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FLAURA | Handcrafted Luxury Botanical Wax Sanctuary",
    description: "A little luxury in every glow. Handcrafted scented candles to bring warmth, luxury and fragrance to your space.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Corinthia:wght@400;700&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,300;1,9..144,400&family=Jost:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          {children}
          <CartDrawer />
          <MobileNavigationSystem />
        </CartProvider>
      </body>
    </html>
  );
}
