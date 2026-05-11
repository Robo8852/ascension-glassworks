import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ascension Glassworks — Elevating Light. Expanding Space.",
  description:
    "Premium window installation in Sarasota, Florida. Hurricane-rated glazing, architectural precision, and a finish that earns its place in the room.",
};

export const viewport: Viewport = {
  themeColor: "#0B0B0B",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="bg-ink text-bone font-display antialiased">
        <Nav />
        {children}
      </body>
    </html>
  );
}
