import Shell from '../../components/Shell';

export const metadata = { title: "Checkout | DaffoMart" };

export default function Page() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<h1>Checkout</h1><div id=\"checkoutBox\"><p class=\"loading\">Loading...</p></div>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/checkout.js" bodyClass="" />;
}
