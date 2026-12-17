import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "CampusOS Platform", description: "Your student life, connected." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
