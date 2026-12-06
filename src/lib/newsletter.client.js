// Wires every <form data-newsletter> on the page to /api/subscribe, which adds
// the reader in beehiiv. Each form's messages are the [data-newsletter-success]
// and [data-newsletter-error] elements inside the same parent. If the API is
// down, the error offers beehiiv's own signup page instead.
const FALLBACK_URL = 'https://selfhealth-living.beehiiv.com/subscribe';

export function initNewsletterForms() {
  document.querySelectorAll('form[data-newsletter]').forEach((form) => {
    if (form.dataset.bound) return;
    form.dataset.bound = '1';
    const parent = form.parentElement;
    const success = parent?.querySelector('[data-newsletter-success]');
    const error = parent?.querySelector('[data-newsletter-error]');
    const button = form.querySelector('button[type="submit"]');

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
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            first_name: field('first_name'),
            website: field('website'),
            source: form.dataset.source || 'website',
            page: location.pathname,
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
        if (button) {
          button.disabled = false;
          button.textContent = button.dataset.label || 'Subscribe';
        }
      }
    });
  });
}
