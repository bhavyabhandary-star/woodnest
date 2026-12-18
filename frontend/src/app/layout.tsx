import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ShopAssistant } from "@/components/ShopAssistant";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "WoodNest · Furniture for every room",
  description: "Solid-wood furniture with pincode-aware delivery in 5 to 10 days and optional assembly.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <AuthProvider>
          <Header />
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 md:px-6">{children}</main>
          <Footer />
          <ShopAssistant />
        </AuthProvider>
      </body>
    </html>
  );
}
