import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { ShowroomStory } from "@/components/showroom/ShowroomStory";

// Showroom fonts: Space Grotesk for headings, Inter for body text (scoped to this page).
const display = Space_Grotesk({ variable: "--font-showroom-display", subsets: ["latin"] });
const body = Inter({ variable: "--font-showroom-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Showroom · WoodNest",
  description: "Scroll through the Neem Lounge Armchair in 3D: side profile, taken apart and put back together.",
};

export default function ShowroomPage() {
  return (
    <div className={`${display.variable} ${body.variable}`}>
      <ShowroomStory />
    </div>
  );
}
