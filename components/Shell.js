'use client';
import { useEffect } from 'react';

const LIBS = ['app', 'auth', 'firestore', 'storage'].map((n) => 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '-compat.js');
const CORE = ['/assets/js/config.js', '/assets/js/firebase-config.js', '/assets/js/dm.js', '/assets/js/firebase-api.js'];

function add(src) {
  return new Promise((done) => {
    const s = document.createElement('script');
    s.src = src; s.async = false; s.onload = done; s.onerror = done;
    document.body.appendChild(s);
  });
}

/* Draws the page markup, then loads the shop scripts one after another (Firebase -> config -> dm.js -> firebase-api.js -> page script). */
export default function Shell({ html, script, bodyClass }) {
  useEffect(() => {
    if (window.__dmBooted) return;
    window.__dmBooted = true;
    if (bodyClass) document.body.classList.add(bodyClass);
    let chain = Promise.resolve();
    LIBS.concat(CORE, [script]).forEach((src) => { chain = chain.then(() => add(src)); });
  }, [script, bodyClass]);
  return <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
