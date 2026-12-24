// Takes one message from the contact form and emails it to the owner. Stores nothing and logs no message text.
const MAX_BODY_BYTES = 16 * 1024;
const EMAIL = /^[^\s@<>()[\],;:"\\]+@[^\s@<>()[\],;:"\\]+\.[^\s@<>()[\],;:"\\]+$/;

const reply = (status, error) =>
  Response.json(error ? { ok: false, error } : { ok: true }, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });

const oneLine = (text) => text.replace(/[\r\n]+/g, ' ').trim();

function valid({ name, email, message, website }) {
  return (
    [name, email, message, website].every((v) => typeof v === 'string') &&
    name.trim().length <= 100 &&
    email.trim().length <= 200 &&
    EMAIL.test(email.trim()) &&
    message.trim().length >= 10 &&
    message.trim().length <= 4000
  );
}

/** `send(data)` delivers the email; `allow(ip)` is the rate limit. Both are passed in so this runs in tests. */
export async function handleContact(request, { send, allow }) {
  if (request.method !== 'POST') return reply(405, 'invalid');
  // Only this site's own page may post here.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, 'forbidden');
  if (!(request.headers.get('Content-Type') ?? '').startsWith('application/json')) return reply(415, 'invalid');
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY_BYTES) return reply(413, 'too-large');

  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return reply(413, 'too-large');
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return reply(400, 'invalid');
  }
  if (!data || !valid(data)) return reply(400, 'invalid');

  // The hidden field is filled only by bots. Answer as if it worked and send nothing.
  if (data.website !== '') return reply(200);
  if (!(await allow(request.headers.get('CF-Connecting-IP') ?? 'unknown'))) return reply(429, 'rate-limited');

  try {
    await send(data);
  } catch (error) {
    console.error('contact: sending failed', error instanceof Error ? error.message : 'unknown error');
    return reply(502, 'server');
  }
  return reply(200);
}

function base64(text) {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** A plain-text UTF-8 email. Reply-To is the visitor, so "Reply" in the inbox answers them. */
export function buildMime({ name, email, message }, { from, to }, id, date) {
  const who = oneLine(name);
  const subject = who ? `kalliman.com: message from ${who}` : 'kalliman.com: new message';
  const body = [`Name: ${who || '(not given)'}`, `Email: ${oneLine(email)}`, '', message.trim()].join('\n');
  const headers = [
    `From: kalliman.com <${from}>`,
    `To: <${to}>`,
    `Reply-To: <${oneLine(email)}>`,
    // Encoded so that Cyrillic names arrive readable.
    `Subject: =?UTF-8?B?${base64(subject)}?=`,
    `Message-ID: <${id}>`,
    `Date: ${date.toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ];
  return `${headers.join('\r\n')}\r\n\r\n${base64(body).match(/.{1,76}/g).join('\r\n')}\r\n`;
}
