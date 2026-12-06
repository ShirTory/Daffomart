import Shell from '../components/Shell';

export const metadata = { title: 'Page not found | DaffoMart' };

export default function NotFound() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<div class=\"empty\"><h1>404</h1><p>This page does not exist.</p><a class=\"btn btn-primary\" href=\"/\">Go home</a></div>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/notfound.js" bodyClass="" />;
}
