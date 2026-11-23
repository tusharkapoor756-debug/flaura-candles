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
