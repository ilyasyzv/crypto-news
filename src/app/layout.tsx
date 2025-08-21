import "./globals.css"
import Link from "next/link"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <header className="border-b">
          <div className="mx-auto max-w-6xl p-4 flex items-center justify-between">
            <Link href="/" className="font-semibold">
              crypto.news
            </Link>
          </div>
        </header>
        <div className="mx-auto max-w-6xl">{children}</div>
      </body>
    </html>
  )
}
