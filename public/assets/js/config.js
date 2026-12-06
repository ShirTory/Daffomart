/* =====================================================================
   DaffoMart - config.js
   The ONLY setting you must change: API_BASE = the address of the PHP API (api/ folder on your PHP hosting).
   Example:  'https://shop.example.com/api'
   If your host has no URL rewriting, use:  'https://shop.example.com/api/index.php?r='
   ===================================================================== */
window.DM_CONFIG = {
  API_BASE: 'https://YOUR-PHP-HOST.example.com/api',
  area: 'DIU Area, Ashulia',        // shown in the header
  night: { from: 20, to: 3 },       // night delivery window (24h clock)
  perPage: 12            // products per page in the shop
};
