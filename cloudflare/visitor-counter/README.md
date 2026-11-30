# Visitor counter

The footer shows a visitor number for each browser profile, that profile's visit count, and the site's total visits. The Worker stores a random browser ID, its assigned number, the last activity time, and the number of visits. A 30-minute gap starts another visit for the same ID. The Worker filters recognizable bots and unusually frequent requests. Cloudflare uses the request IP for short-lived rate limiting.

## Deploy

From the repository root, authenticate Wrangler and deploy the Worker.

```powershell
npx wrangler@4.169.1 login --scopes account:read user:read workers:write workers_scripts:write
npx wrangler@4.169.1 whoami
npx wrangler@4.169.1 deploy --config cloudflare/visitor-counter/wrangler.jsonc
npx wrangler@4.169.1 secret put STATS_TOKEN --config cloudflare/visitor-counter/wrangler.jsonc
```

At the secret prompt, enter a strong random value and save it in your password manager. Set `footer_metrics.visitor_api_url` in the site's `_config.yml` to the deployed Worker URL ending in `/api/visit`. Deploy the site with the existing GitHub Pages workflow.

Confirm the footer shows a visitor number, that profile's visit count, and total visits. Hover over the footer metrics on desktop or tap them on mobile to read the counting rules. Reopening the site, reloading, or opening another section from the same profile reuses its number. Activity within 30 minutes of the previous activity counts toward the same visit. Set `footer_metrics.show_total_visits` to `false` to hide the site-wide total in the footer.

## Read totals

On the Windows account used for the initial deployment, the statistics token is saved in an encrypted credential file. Run the following in PowerShell to read the totals.

```powershell
$portalCounterUrl = "https://zicheng-wang-portal-counter.icheng--ang-personal-portal.workers.dev"
$portalCredentialPath = Join-Path $env:LOCALAPPDATA "Zicheng-Wang-Personal-Portal/stats-token.xml"
$portalCredential = Import-Clixml -LiteralPath $portalCredentialPath
$portalToken = [pscredential]::new("stats", $portalCredential).GetNetworkCredential().Password
Invoke-RestMethod "$portalCounterUrl/api/stats" -Headers @{ Authorization = "Bearer $portalToken" }
```

The response gives the count of browser profiles, the count of visits separated by at least 30 minutes of inactivity, and the number of browser profiles that have returned in a new session. Counts start when the counter goes live. Clearing the site's browser data or using a different browser profile can yield a new number.

## Run locally

```powershell
npx wrangler@4.169.1 dev --local --config cloudflare/visitor-counter/wrangler.jsonc
```

The `/health` endpoint confirms the Worker is running. The local Worker uses separate SQLite storage.
