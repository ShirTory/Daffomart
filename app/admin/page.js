import Shell from '../../components/Shell';

export const metadata = { title: "Admin | DaffoMart", robots: { index: false } };

export default function Page() {
  return <Shell html={"<div id=\"adminRoot\"><p class=\"loading\">Loading admin panel...</p></div>"} script="/assets/js/admin.js" bodyClass="admin-body" />;
}
