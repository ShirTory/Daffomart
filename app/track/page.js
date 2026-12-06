import Shell from '../../components/Shell';

export const metadata = { title: "Track your order | DaffoMart" };

export default function Page() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<h1>Track your order</h1><form id=\"trackForm\" class=\"card form-card narrow\" novalidate>\n<label>Order number<input name=\"no\" placeholder=\"DM-XXXXXXX\" required autocomplete=\"off\"></label>\n<label>Phone number used at checkout<input type=\"tel\" name=\"phone\" placeholder=\"01XXXXXXXXX\" required></label><button class=\"btn btn-primary\">Track</button></form><div id=\"trackBox\"></div>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/track.js" bodyClass="" />;
}
