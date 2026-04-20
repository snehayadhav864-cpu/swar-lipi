import './globals.css'
import Providers from './components/Providers'

export const metadata = {
  title: 'Swar LIPI - Indian Music Notation',
  description: 'Preserving Heritage, One Swara at a Time',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="tanpura-bg" suppressHydrationWarning={true}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}