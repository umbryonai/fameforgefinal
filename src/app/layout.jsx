export const metadata = {
  title: 'FameForge — Métricas para Albion Online',
  description: 'Precios de mercado en vivo, tracker de fama, builds META y guild dashboard.',
}
export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:wght@400;600&family=JetBrains+Mono:wght@300;400&display=swap" rel="stylesheet"/>
      </head>
      <body style={{margin:0,padding:0,background:"#0e0a06"}}>{children}</body>
    </html>
  )
}
