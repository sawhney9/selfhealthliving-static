// Wires every <form data-newsletter> on the page to beehiiv's hosted signup
// form. Each form's success message is the next [data-newsletter-success]
// element inside the same parent.
const BEEHIIV_FORM = 'https://embeds.beehiiv.com/7c7a5bfe-4254-4d81-8cc8-c3b90420e1bf';

export function initNewsletterForms() {
  document.querySelectorAll('form[data-newsletter]').forEach((form) => {
    if (form.dataset.bound) return;
    form.dataset.bound = '1';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const email = input?.value?.trim();
      if (!email) return;
      window.open(`${BEEHIIV_FORM}?email=${encodeURIComponent(email)}`, '_blank');
      form.parentElement?.querySelector('[data-newsletter-success]')?.classList.remove('hidden');
      input.value = '';
    });
  });
}
