const THEME = "(function(){try{var t=localStorage.getItem('dm_theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();";

export const metadata = {
  title: 'DaffoMart | Your Daily Needs, Our Priority',
  description: 'Grocery, medicine and food delivery for university areas, even at night.',
  icons: { icon: '/assets/img/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <link rel="stylesheet" href="/assets/css/style.css" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
