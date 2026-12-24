# kalliman.com

My projects page. Plain HTML, CSS and a little JavaScript, no framework and no build step.

- `public/` is the page, hosted on GitHub Pages. English is `public/index.html` and Bulgarian is
  `public/bg/index.html`; change both together.
- `workers/contact/` is a small Cloudflare Worker on `api.kalliman.com` that emails the contact form.

A push to `main` deploys both (see `.github/workflows/`).

## One-time setup

The domain stays registered at GoDaddy; only its nameservers move to Cloudflare.

1. **Cloudflare:** add `kalliman.com` (Free plan). At GoDaddy, replace the nameservers with the two Cloudflare
   shows. Wait until Cloudflare says the site is active.
2. **DNS in Cloudflare:** delete the imported parking records, then add these, all as "DNS only":
   - `CNAME` `www` to `kalliman.github.io`
   - `A` `@` to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
3. **GitHub:** Settings, Pages, set the custom domain to `www.kalliman.com`, then turn on "Enforce HTTPS" once
   it is offered.
4. **Email Routing in Cloudflare:** enable it, add your inbox as a destination address and confirm the email you
   get, then create a rule that forwards `contact@kalliman.com` to it.
5. **Secrets for the Worker** (GitHub: Settings, Secrets and variables, Actions):
   - `CLOUDFLARE_API_TOKEN`: from the "Edit Cloudflare Workers" token template, limited to `kalliman.com`
   - `CLOUDFLARE_ACCOUNT_ID`: shown on the domain's overview page
   - `CONTACT_TO`: the inbox confirmed in step 4
6. Actions, "Deploy contact Worker", "Run workflow". Then send a test message from the page.

## License

The code is under the Apache License 2.0, see [LICENSE](LICENSE). The license does not cover the page's texts, the
screenshots and pictures in `public/assets/`, or the KalliMan and project names. The fonts in
`public/assets/fonts/` are under the SIL Open Font License (their license files are next to them).
