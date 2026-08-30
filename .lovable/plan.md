# Plan: Publish to pandagentic.ai

## Current state
- **Project**: Not published yet. No published URL exists.
- **Custom domain**: `pandagentic.ai` is **not connected** to this project.
- **Publish visibility**: effective public (anyone with the link can view once published).

To serve `pandagentic.ai`, the project must be published first — a connected domain serves no content until the project is live.

## Steps

### 1. Publish the project (Lovable URL)
Publish now so the site is live on the Lovable-managed subdomain. This is a prerequisite for any custom domain.

### 2. Connect `pandagentic.ai` as a custom domain
In **Project Settings → Project section → Domains** (or **Publish dialog → Add custom domain**), click **Connect Domain** and enter `pandagentic.ai`.

Lovable will provide DNS records to add at the registrar where `pandagentic.ai` is managed. The records to add (for the standard A-record setup):

- **A record** — root domain
  - Type: `A`, Name: `@`, Value: `185.158.133.1`
- **A record** — www subdomain (add `www` separately if you want it to resolve)
  - Type: `A`, Name: `www`, Value: `185.158.133.1`
- **TXT record** — ownership verification
  - Type: `TXT`, Name: `_lovable`, Value: `lovable_verify=<code>` (exact value shown in the connect flow)
- Set `pandagentic.ai` (or `www.pandagentic.ai`) as the **Primary** domain; the other will redirect to it.

If `pandagentic.ai` is behind Cloudflare or a similar proxy, enable **"Domain uses Cloudflare or a similar proxy"** in the Advanced section of the connect dialog for CNAME-based verification.

### 3. Wait for DNS propagation + SSL
DNS changes can take up to 72 hours (usually much faster). Lovable auto-provisions SSL once verification completes. Domain status will move **Verifying → Setting up → Active**.

### 4. Verify
Confirm `https://pandagentic.ai` serves the published site.

## What I will do now
Publish the project so it's live on the Lovable URL, then guide you through connecting `pandagentic.ai` in Project Settings → Domains (the DNS records must be added at your registrar — I can't add them for you, but I'll give you the exact values Lovable shows in the connect flow).

You can read the custom-domain setup docs: https://docs.lovable.dev/features/custom-domain
