import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const baseHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(baseHtmlPath)) {
  console.warn('[prerender] dist/index.html not found, skipping.');
  process.exit(0);
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');

const routes = [
  {
    route: '/',
    file: 'index.html',
    title: "SAI: Smthin' Assistive Intelligence | Every Missed Call, Booked Live.",
    description:
      'SAI answers every missed call live, qualifies the caller, and books your calendar — $499/month.',
    canonical: 'https://smthin.app/',
    bodyHtml: `
      <main>
        <h1>Every Missed Call, Booked Live.</h1>
        <p>SAI answers every missed call live, qualifies the caller, and books your calendar — $499/month.</p>
        <p>Zero Management. $0 Setup Fee. 3 Bookings Guarantee.</p>
        <nav aria-label="Primary">
          <a href="/why-choose-us">Why SAI &amp; Our Guarantee</a>
          <a href="/faq">FAQ</a>
          <a href="/book">Start 7-Day Free Trial</a>
          <a href="/contact">Contact</a>
        </nav>
      </main>
    `,
  },
  {
    route: '/why-choose-us',
    file: 'why-choose-us/index.html',
    title: "Why SAI | 7-Day Free Trial & 3-Meeting Guarantee — SMTHIN'",
    description:
      'Start free for 7 days with $0 upfront. Your $499/month billing cycle only starts after SAI books at least 3 qualified meetings.',
    canonical: 'https://smthin.app/why-choose-us',
    bodyHtml: `
      <main>
        <h1>Why SAI</h1>
        <p>Zero setup fees. Zero risk. Results before you pay.</p>
        <ul>
          <li>20+ Businesses served</li>
          <li>4.6 / 5 Average customer rating</li>
          <li>$45,000+ Avg. annual revenue recovered</li>
        </ul>
        <h2>Our Guarantee</h2>
        <p>Start completely free for 7 days — we don't charge a single dollar upfront. Your $499/month billing cycle only begins once SAI proves itself by booking at least 3 real meetings for your business.</p>
      </main>
    `,
  },
  {
    route: '/faq',
    file: 'faq/index.html',
    title: "Common Questions | Live Missed Call Recovery FAQ — SAI",
    description:
      'Everything you need to know about live missed call recovery with SAI, our 7-day free trial, 3-meeting guarantee, and calendar integration.',
    canonical: 'https://smthin.app/faq',
    bodyHtml: `
      <main>
        <h1>Common Questions.</h1>
        <p>Everything you need to know about live missed call recovery with SAI.</p>
        <section>
          <h2>Trial &amp; Our Guarantee</h2>
          <p>Start free for 7 days with $0 upfront. Billing ($499/month) only starts after 3 qualified meetings are booked.</p>
        </section>
        <section>
          <h2>How Live Recovery Works</h2>
          <p>Unlike basic missed-call text-back tools, SAI answers live on the first ring, qualifies callers naturally, and books directly into Google or Outlook Calendar 24/7/365.</p>
        </section>
      </main>
    `,
  },
  {
    route: '/book',
    file: 'book/index.html',
    title: "Book a Free Meeting | Launch Your 7-Day Free Trial — SAI",
    description:
      'Schedule a free meeting to launch your 7-day free trial of SAI live missed call recovery.',
    canonical: 'https://smthin.app/book',
    bodyHtml: `
      <main>
        <h1>Book a free Meeting</h1>
        <p>Pick a time that works for you to launch your 7-day free trial at https://calendly.com/smthin-tech/new-meeting.</p>
      </main>
    `,
  },
  {
    route: '/contact',
    file: 'contact/index.html',
    title: "Contact SAI | Let's Talk — SMTHIN' Technologies",
    description:
      'Have a project in mind? Reach out to hi@smthin.com, call +1 (754) 346 2706, or book a conversation.',
    canonical: 'https://smthin.app/contact',
    bodyHtml: `
      <main>
        <h1>Contact</h1>
        <p>Have a project in mind? Reach out directly or book a conversation to explore how we can help.</p>
        <ul>
          <li>Email: hi@smthin.com</li>
          <li>General enquiry: +1 (754) 346 2706</li>
          <li>Fast enquiry: +1 (917) 695 6191</li>
        </ul>
      </main>
    `,
  },
];

const escapeAttr = (str) => str.replace(/"/g, '&quot;');

for (const r of routes) {
  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${r.title}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(r.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${r.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${r.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(r.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(r.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="twitter:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="twitter:url" content="${r.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="twitter:title" content="${escapeAttr(r.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="twitter:description" content="${escapeAttr(r.description)}" />`
  );
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"><div data-prerender="true" style="position:fixed;inset:0;opacity:0;pointer-events:none;overflow:hidden">${r.bodyHtml.trim()}</div></div>`
  );

  const outPath = path.join(distDir, r.file);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`[prerender] Wrote ${r.file}`);
}
