// Vercel: /api/share.js — sirf WhatsApp/Facebook/Telegram jaise link-preview bots ke liye.
// Har page ka alag title/description dikhata hai. Asli visitors ko ye chhuta bhi nahi (vercel.json me sirf bot User-Agent par lagta hai).
const NAMES = {
 "about": "About",
 "team": "Team",
 "financials": "Financial Strength & Audit",
 "halalpool": "Shariah Halal Investment Pool",
 "governance": "Governance & Committees",
 "appointment": "Online Appointment Booking",
 "services": "Other Services",
 "online": "Online Services",
 "deposit": "Deposits",
 "loan": "Loans",
 "calculator": "Installment Calculator",
 "gold": "Gold Calculator",
 "savings": "Pigmy & Savings Calculator",
 "eligibility": "Loan Eligibility Check",
 "membership": "Membership",
 "gallery": "Gallery",
 "calendar": "Calendar 2026",
 "blog": "Blog & Stories",
 "agm": "AGM & Resolutions",
 "welfare": "Social Welfare Fund",
 "contact": "Contact",
 "arj": "Arj Maker (Application Letters)",
 "zakat": "Zakat Calculator"
};
const SUF = 'Hazrat Ali Urban Co-Op Credit Society, Majalgaon';
const DESC = 'Hazrat Ali Urban Co-Op Credit Society Ltd., Majalgaon (Beed, Maharashtra): ब्याज-मुक्त (0% interest) जमा और कर्ज़ योजनाएँ, गोल्ड लोन, NEFT/RTGS/IMPS/UPI, KYC और ऑनलाइन सेवाएँ।';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
module.exports = async (req, res) => {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').replace(/[^a-zA-Z0-9.:-]/g, '');
  const base = 'https://' + host;
  let p = String((req.query && req.query.p) || '').split('/')[0].split('?')[0].replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  if (!Object.prototype.hasOwnProperty.call(NAMES, p)) p = '';
  let html;
  try {
    const r = await fetch(base + '/index.html');
    if (!r.ok) throw new Error('x');
    html = await r.text();
  } catch (e) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
  if (p) {
    const title = NAMES[p] + ' | ' + SUF, desc = NAMES[p] + ' - ' + DESC, url = base + '/' + p;
    html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + '</title>');
    const set = (attr, key, val) => {
      const re = new RegExp('<meta\\s+' + attr + '="' + key + '"[^>]*>', 'i');
      const tag = '<meta ' + attr + '="' + key + '" content="' + esc(val) + '">';
      html = re.test(html) ? html.replace(re, tag) : html.replace('</head>', tag + '</head>');
    };
    set('property', 'og:title', title); set('property', 'og:description', desc); set('property', 'og:url', url);
    set('name', 'twitter:title', title); set('name', 'twitter:description', desc); set('name', 'description', desc);
    html = html.replace(/<link\s+rel="canonical"[^>]*>/i, '<link rel="canonical" href="' + esc(url) + '">');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(html);
};
