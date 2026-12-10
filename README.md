# MTP Projects — Official Website (`www.mtpprojects.com.au`)

Static website migrated from Squarespace to **GitHub Pages** for **MTP Trade Pty Ltd (trading as MTP Projects)** — QBCC Builder Licence `15627355`.

## Structure
- `/` — Home (`index.html`)
- `/about/` — About MTP Projects (`about/index.html`)
- `/services/` — Commercial Fit-Outs & Residential Renovations (`services/index.html`)
- `/projects/` — Filterable project gallery (`projects/index.html`)
- `/contact/` — Contact & quote form (`contact/index.html`)
- `/thank-you/` — Form submission confirmation (`thank-you/index.html`)
- `/services-sales-page-4/` & `/home/` — Legacy Squarespace URL redirects
- `/assets/` — Local stylesheets, JS, and all 27 website images (no external Squarespace CDN dependencies)
- `/scripts/google-apps-script-form.gs` — Optional free Google Drive + Gmail form backend for larger file uploads (up to 5 files / 20 MB)

## Contact Policy
- Public email: `contact@mtpprojects.com.au`
- No phone number or residential address is published on the website.

## GoDaddy DNS Records (GitHub Pages + ForwardEmail)
Keep existing ForwardEmail `MX` and `TXT` records intact. Replace Squarespace `A` and `www` `CNAME` records with:

| Type | Name | Value |
|---|---|---|
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `<your-github-username>.github.io` |
| `MX` | `@` | `mx1.forwardemail.net` (Priority 10 — **KEEP**) |
| `MX` | `@` | `mx2.forwardemail.net` (Priority 20 — **KEEP**) |
| `TXT` | `@` | `forward-email=mtptradebne@gmail.com` (**KEEP**) |
| `TXT` | `@` | `v=spf1 a mx include:spf.forwardemail.net include:_spf.google.com -all` |
