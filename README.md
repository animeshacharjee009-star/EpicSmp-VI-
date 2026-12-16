# EpicSMP Season VI — Cloudflare website

A luxury editorial-style Minecraft SMP website, designed around the supplied black-and-antique-gold reference.

## Included
- Responsive public website: Home, About, Help, Server IP, Store, Staff Recruitment, Discord.
- Copyable server address: `Play.EpicSmp.in`.
- Staff Apply modal redirects to the community Discord.
- Rank/product enquiry redirects to the purchase Discord.
- Private `/admin.html` dashboard to add, edit and delete Store items.
- Cloudflare Pages Functions + D1 for live Store data.

## Deploy on Cloudflare
1. Create a Cloudflare Pages project and upload/connect this project.
2. Create a D1 database named `epicsmp-store`.
3. In D1 Console, run the SQL in `schema.sql`.
4. In Pages > Settings > Functions > D1 database bindings, bind database to variable `DB`.
5. In Pages > Settings > Variables and Secrets, add:
   - `ADMIN_PASSWORD` — a long, unique password.
   - `SESSION_SECRET` — a separate long random secret.
6. Deploy/redeploy. Open `/admin.html` to manage Store products.
7. In GoDaddy DNS, point `epicsmp.in` and `www` to the Cloudflare Pages custom domain instructions. For best setup, move DNS to Cloudflare nameservers and add the domain in Pages > Custom domains.

## Important
- Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.toml` only if deploying with Wrangler CLI. For dashboard deployment, create the binding in Pages settings.
- The website is a static Pages project with server-side Pages Functions. Do not use a plain static-only host if you want the live admin Store API.
- The store is enquiry-based, not an automated payment gateway. Buyers are redirected to `https://discord.gg/SWJt6c3wFD`.
- Staff applicants are redirected to `https://discord.gg/yAybmCPDZG`.
- The server IP shown is `Play.EpicSmp.in`.
- Update the sample hero/feature photos with your own server screenshots for a unique final brand identity.
- Admin authentication uses a signed bearer token derived from your secret. Keep secrets private and enable Cloudflare platform protections such as rate limiting for `/api/login`.
