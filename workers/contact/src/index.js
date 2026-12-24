// The contact Worker: receives the form at api.kalliman.com/contact and emails it. The page itself is on GitHub Pages.
import { EmailMessage } from 'cloudflare:email';
import { buildMime, handleContact } from './handler.js';

export default {
  async fetch(request, env) {
    return handleContact(request, {
      allowedOrigins: env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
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
