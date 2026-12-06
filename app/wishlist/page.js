import Shell from '../../components/Shell';

export const metadata = { title: "Wishlist | DaffoMart" };

export default function Page() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<h1>My wishlist</h1><div id=\"wishBox\" class=\"product-grid\"><p class=\"loading\">Loading...</p></div>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/wishlist.js" bodyClass="" />;
}
