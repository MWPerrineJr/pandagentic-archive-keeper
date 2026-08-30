# Connect `pandagentic.ai`

## Current status

- The site is published publicly at `https://pandagentic-archive-keeper.lovable.app`.
- `pandagentic.ai` is not connected to this project, so owning the domain alone does not route it to the published site.

## Steps

1. Open **Project Settings → Project → Domains** and choose **Connect Domain**.
2. Add `pandagentic.ai` and separately add `www.pandagentic.ai`.
3. Follow the setup flow and add the exact DNS records it provides at the domain registrar. The standard setup uses A records for `@` and `www` pointing to `185.158.133.1`, plus the unique `_lovable` TXT verification value shown in the dialog.
4. Remove conflicting A or CNAME records for those same hostnames. If the domain uses Cloudflare proxying, enable the proxy option under **Advanced** in the connection dialog.
5. After verification and SSL setup finish, set `pandagentic.ai` as the primary domain and verify that both root and `www` resolve correctly.

DNS propagation can take up to 72 hours, though it is often much faster.
