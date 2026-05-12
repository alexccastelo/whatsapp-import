import './globals.css'

export const metadata = {
  title: 'WhatsApp Import',
  description: 'View WhatsApp exported chats in a modern UI',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
