# Finish connecting `pandagentic.ai`

## Confirmed status

- The project is published and the existing Lovable URL is working.
- `pandagentic.ai` and `www.pandagentic.ai` were added, but both remain in **initiated** status because their DNS setup is incomplete.
- `pandagentic.ai` is already selected as the primary custom domain. The `pandagentic-archive-keeper.lovable.app` address will continue to exist, but visitors can use the custom domain once DNS verification and SSL setup complete.

## Required DNS changes

At the DNS provider for `pandagentic.ai`, replace conflicting records for the same hostnames and add these exact records:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.158.133.1` |
| TXT | `_lovable` | `lovable_verify=c2454671e62f84cd88a9966b94f0e058db605ac1e1fe48e081ad314b1983829e` |
| A | `www` | `185.158.133.1` |
| TXT | `_lovable.www` | `lovable_verify=fe8521d813db7fd7d41a3a9343b6d80723f6885cb780ddf39724ba24371cee8d` |

The current A records resolve to Cloudflare addresses (`104.21.55.250` and `172.67.174.210`) instead of Lovable's required address. If Cloudflare manages the DNS, set the A records to **DNS only** (gray cloud), or restart the domain connection with Lovable's Cloudflare/proxy option enabled.

## Finish and verify

1. Save the DNS records and remove any conflicting A or CNAME records for `@` and `www`.
2. Wait for DNS propagation; it can take up to 72 hours, though it is usually faster.
3. Lovable will verify ownership and provision SSL automatically.
4. Recheck until both domains show **Active**, then confirm `https://pandagentic.ai` loads the published site and `www` redirects to the primary domain.
