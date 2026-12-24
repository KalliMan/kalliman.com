// Serves the page from public/ and receives the contact form at /contact.
import { EmailMessage } from 'cloudflare:email';
import { buildMime, handleContact } from './contact.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'kalliman.com') {
      url.hostname = 'www.kalliman.com';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname !== '/contact') return env.ASSETS.fetch(request);

    return handleContact(request, {
      async send(data) {
        const raw = buildMime(
          data,
          { from: env.CONTACT_FROM, to: env.CONTACT_TO },
          `${crypto.randomUUID()}@kalliman.com`,
          new Date(),
        );
        await env.SEND_EMAIL.send(new EmailMessage(env.CONTACT_FROM, env.CONTACT_TO, raw));
      },
      async allow(ip) {
        return (await env.LIMITER.limit({ key: ip })).success;
      },
    });
  },
};
