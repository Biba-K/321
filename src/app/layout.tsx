import type { Metadata } from "next";
import Nav from "@/app/components/Nav";  // ← вместо "./components/Nav"

export const metadata: Metadata = { title: "Shop Admin" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
