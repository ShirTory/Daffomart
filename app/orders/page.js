import Shell from '../../components/Shell';

export const metadata = { title: "My orders | DaffoMart" };

export default function Page() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<h1>My orders</h1><form id=\"phoneForm\" class=\"card form-card narrow\" novalidate>\n<label>Mobile number you ordered with<input type=\"tel\" name=\"phone\" placeholder=\"01XXXXXXXXX\" required></label><button class=\"btn btn-primary\">Show my orders</button></form><div id=\"ordersBox\"></div>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/orders.js" bodyClass="" />;
}
