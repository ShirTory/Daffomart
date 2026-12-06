import Shell from '../../components/Shell';

export const metadata = { title: "Product | DaffoMart" };

export default function Page() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<div id=\"detail\"><p class=\"loading\">Loading...</p></div><section id=\"related\"></section>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/product.js" bodyClass="" />;
}
