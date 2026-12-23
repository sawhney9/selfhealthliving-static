// POST /api/subscribe: adds a reader to SelfHealth Weekly through the beehiiv
// API, so signup happens on the page instead of in a beehiiv tab. The API key
// is the BEEHIIV_API_KEY Pages secret; beehiiv sends the welcome email.
const PUBLICATION_ID = 'pub_dbb13277-d72f-45f0-9395-f47061c41a0c';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: 'Something went wrong. Please try again.' }, 400);
  }

  // Honeypot: real visitors never see or fill this field.
  if (data.website) return json({ ok: true });

  const email = String(data.email || '').trim().toLowerCase();
  const firstName = String(data.first_name || '').trim().slice(0, 50);
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return json({ ok: false, error: 'Please enter a valid email address.' }, 400);
  }
  const apiKey = String(env.BEEHIIV_API_KEY || '').trim();
  if (!apiKey) {
    return json({ ok: false, error: 'Signup is unavailable right now. Please try again later.' }, 503);
  }

  const body = {
    email,
    // Signups must click a confirmation email before they join the list. Bots
    // were entering strangers' addresses into this form (from 2026-12-15); the
    // people they enter never confirm, so they never get the newsletter.
    double_opt_override: 'on',
    send_welcome_email: true,
    utm_source: 'selfhealthliving.com',
    utm_medium: String(data.source || 'website').slice(0, 40),
    referring_site: String(data.page || '').slice(0, 300),
  };
  if (firstName) body.custom_fields = [{ name: 'First Name', value: firstName }];

  const res = await fetch(`https://api.beehiiv.com/v2/publications/${PUBLICATION_ID}/subscriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (res.ok) return json({ ok: true });

  console.error('beehiiv subscribe failed', res.status, await res.text().catch(() => ''));
  if (res.status === 429) return json({ ok: false, error: 'Lots of signups right now. Please try again in a minute.' }, 429);
  return json({ ok: false, error: 'Something went wrong. Please try again.' }, 502);
}
