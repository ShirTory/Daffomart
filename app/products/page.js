import Shell from '../../components/Shell';

export const metadata = { title: "Shop | DaffoMart" };

export default function Page() {
  return <Shell html={"<div id=\"site-header\"></div>\n<main class=\"container main\" id=\"main\">\n<div class=\"breadcrumb\"><a href=\"/\">Home</a> / <span id=\"crumb\">Shop</span></div>\n<div id=\"coverBox\"></div>\n<div class=\"shop-layout\">\n  <aside class=\"sidebar card\"><h3>Categories</h3><ul id=\"catList\"></ul>\n    <h3>Price (\u09f3)</h3><form id=\"priceForm\" class=\"price-form\"><input type=\"number\" name=\"min\" min=\"0\" placeholder=\"Min\"><input type=\"number\" name=\"max\" min=\"0\" placeholder=\"Max\"><button class=\"btn btn-sm btn-primary\">Go</button></form>\n    <label class=\"check\"><input type=\"checkbox\" id=\"saleOnly\"> Offers only</label></aside>\n  <section>\n    <div class=\"sortbar\"><h1 id=\"shopTitle\">Shop</h1><label>Sort <select id=\"sortSel\"><option value=\"newest\">Newest</option><option value=\"popular\">Most popular</option><option value=\"price_asc\">Price: low to high</option><option value=\"price_desc\">Price: high to low</option></select></label></div>\n    <div id=\"results\" class=\"product-grid\"><p class=\"loading\">Loading...</p></div><div id=\"pager\" class=\"pagination\"></div>\n  </section>\n</div>\n</main>\n<div id=\"site-footer\"></div>"} script="/assets/js/pages/shop.js" bodyClass="" />;
}
