# kalliman.com

Plain HTML, CSS and a little JavaScript, no framework and no build step. The page is in `public/`. `src/` is a small Cloudflare Worker that serves it and emails the contact form.
The domain stays registered at GoDaddy; only its nameservers move to Cloudflare.

## One-time setup

1. Cloudflare: add the site `kalliman.com` (Free plan). At GoDaddy, replace the nameservers with the two
   Cloudflare shows. Wait until Cloudflare says the site is active.
2. Cloudflare DNS: delete the imported parking records for `kalliman.com` and `www`.
3. Cloudflare Email Routing: enable it, add your own inbox as a destination address and confirm the email you
   get, then create a rule that forwards `contact@kalliman.com` to it.
4. In this folder:

       npx wrangler@latest login
       npx wrangler@latest secret put CONTACT_TO    (your own inbox, the one confirmed in step 3)
       npx wrangler@latest deploy

## Check

Send a message with the form at https://www.kalliman.com/#contact and see that it arrives.

## Later changes

Edit the files and run `npx wrangler@latest deploy` again.

The English page is `public/index.html` and the Bulgarian one `public/bg/index.html`. Change both together.

## License

The code is under the Apache License 2.0, see [LICENSE](LICENSE). The license does not cover the page's texts, the
screenshots and pictures in `public/assets/`, or the KalliMan and project names. The fonts in
`public/assets/fonts/` are under the SIL Open Font License (their license files are next to them).
