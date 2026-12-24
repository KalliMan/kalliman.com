const form = document.getElementById('contact-form');
if (form) form.hidden = false;

const texts = {
  en: {
    sending: 'Sending…',
    sent: 'Thanks, your message is on its way.',
    tooMany: 'Too many messages in a row. Please try again in a minute.',
    failed: 'The message could not be sent. Please email contact@kalliman.com instead.',
  },
  bg: {
    sending: 'Изпращане…',
    sent: 'Благодаря, съобщението Ви е изпратено.',
    tooMany: 'Твърде много съобщения подред. Опитайте отново след минута.',
    failed: 'Съобщението не беше изпратено. Пишете на contact@kalliman.com.',
  },
};

// Listening on the document keeps this working if the page content is replaced.
document.addEventListener('submit', async (event) => {
  event.preventDefault();
  const sent = event.target;
  const button = sent.querySelector('button');
  const status = sent.querySelector('[role="status"]');
  const text = texts[document.documentElement.lang] ?? texts.en;
  button.disabled = true;
  status.textContent = text.sending;
  try {
    const response = await fetch('https://api.kalliman.com/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(sent))),
    });
    const result = await response.json();
    if (result.ok) {
      sent.reset();
      status.textContent = text.sent;
    } else {
      status.textContent = result.error === 'rate-limited' ? text.tooMany : text.failed;
    }
  } catch {
    status.textContent = text.failed;
  }
  button.disabled = false;
});
