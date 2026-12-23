// Wires every <form data-newsletter> on the page to /api/subscribe, which adds
// the reader in beehiiv. Each form's messages are the [data-newsletter-success]
// and [data-newsletter-error] elements inside the same parent. If the API is
// down, the error offers beehiiv's own signup page instead.
const FALLBACK_URL = 'https://selfhealth-living.beehiiv.com/subscribe';

// Cloudflare Turnstile (bot check). The site key is public. The script loads
// only once a visitor starts filling a form, and the check is invisible unless
// Cloudflare finds the visitor suspicious. /api/subscribe verifies the token.
const TURNSTILE_SITE_KEY = '0x4AAAAAAG-1l1s4a2wUy_jc';
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let turnstileReady;

function loadTurnstile() {
  turnstileReady ??= new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement('script');
    s.src = TURNSTILE_SRC;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    s.onerror = () => {
      turnstileReady = undefined;
      reject(new Error('turnstile'));
    };
    document.head.append(s);
  });
  return turnstileReady;
}

// Renders one widget per form: get() returns a token, reset() clears a used one.
function botCheck(form) {
  let widgetId;
  let pending = null;
  const box = document.createElement('div');
  box.className = 'mt-1';
  form.append(box);

  const ensure = async () => {
    const ts = await loadTurnstile();
    if (widgetId === undefined) {
      widgetId = ts.render(box, {
        sitekey: TURNSTILE_SITE_KEY,
        appearance: 'interaction-only',
        execution: 'execute',
        callback: (token) => pending?.resolve(token),
        'error-callback': () => pending?.reject(new Error('check')),
        'expired-callback': () => ts.reset(widgetId),
      });
    }
    return ts;
  };

  form.addEventListener('focusin', () => ensure().catch(() => {}), { once: true });

  const reset = () => {
    if (widgetId !== undefined) window.turnstile?.reset(widgetId);
  };

  const get = async () => {
    const ts = await ensure();
    const existing = ts.getResponse(widgetId);
    if (existing) return existing;
    return new Promise((resolve, reject) => {
      pending = { resolve, reject };
      ts.execute(widgetId);
      setTimeout(() => reject(new Error('check')), 30000);
    });
  };

  return { get, reset };
}

export function initNewsletterForms() {
  document.querySelectorAll('form[data-newsletter]').forEach((form) => {
    if (form.dataset.bound) return;
    form.dataset.bound = '1';
    const parent = form.parentElement;
    const success = parent?.querySelector('[data-newsletter-success]');
    const error = parent?.querySelector('[data-newsletter-error]');
    const button = form.querySelector('button[type="submit"]');
    const check = botCheck(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const field = (name) => form.querySelector(`[name="${name}"]`)?.value?.trim() || '';
      const email = field('email');
      if (!email) return;

      error?.classList.add('hidden');
      if (button) {
        button.disabled = true;
        button.dataset.label = button.textContent;
        button.textContent = 'Subscribing…';
      }

      try {
        let token;
        try {
          token = await check.get();
        } catch {
          throw new Error("We couldn't confirm you're not a bot. Please try again.");
        }
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            first_name: field('first_name'),
            website: field('website'),
            source: form.dataset.source || 'website',
            page: location.pathname,
            turnstile_token: token,
          }),
        });
        const result = await res.json().catch(() => ({}));
        if (!res.ok || !result.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
        form.classList.add('hidden');
        success?.classList.remove('hidden');
      } catch (err) {
        if (error) {
          // A network failure surfaces as a TypeError with a browser-specific message.
          const message = err instanceof TypeError
            ? "We couldn't reach the signup service. Check your connection and try again."
            : err.message;
          error.innerHTML = '';
          error.append(`${message} `);
          const link = document.createElement('a');
          link.href = FALLBACK_URL;
          link.target = '_blank';
          link.rel = 'noopener';
          link.className = 'underline';
          link.textContent = 'Or subscribe on beehiiv.';
          error.append(link);
          error.classList.remove('hidden');
        }
      } finally {
        // A token works once, so get a fresh one for any retry.
        check.reset();
        if (button) {
          button.disabled = false;
          button.textContent = button.dataset.label || 'Subscribe';
        }
      }
    });
  });
}
