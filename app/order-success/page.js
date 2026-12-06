import Shell from '../../components/Shell';

export const metadata = { title: "Order placed | DaffoMart" };

export default function Page() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<div id=\"successBox\"><p class=\"loading\">Loading...</p></div>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/success.js" bodyClass="" />;
}
