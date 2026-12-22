import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DreamMotion AI — Create cinematic AI videos",
  description: "Turn images and ideas into cinematic 3D, anime and animated videos with AI."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}