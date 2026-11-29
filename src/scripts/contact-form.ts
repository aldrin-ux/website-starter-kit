/**
 * Contact form: client-side validation, then a real POST to Netlify Forms.
 * The success message is shown only when Netlify responds OK.
 */

type FieldName = 'name' | 'email' | 'service' | 'details';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form: HTMLFormElement): Partial<Record<FieldName, string>> {
  const data = new FormData(form);
  const get = (k: string) => String(data.get(k) ?? '').trim();
  const errors: Partial<Record<FieldName, string>> = {};
  if (!get('name')) errors.name = 'Enter your name.';
  const email = get('email');
  if (!email) errors.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address, like name@company.com.';
  if (!get('service')) errors.service = 'Choose a service.';
  if (!get('details')) errors.details = 'Tell us a little about the project.';
  return errors;
}

function showErrors(form: HTMLFormElement, errors: Partial<Record<FieldName, string>>): void {
  (['name', 'email', 'service', 'details'] as FieldName[]).forEach((name) => {
    const field = form.elements.namedItem(name) as HTMLInputElement | null;
    const message = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
    const error = errors[name];
    field?.setAttribute('aria-invalid', error ? 'true' : 'false');
    if (message) message.textContent = error ?? '';
  });
}

export function initContactForm(): void {
  document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
    const status = form.querySelector<HTMLElement>('[data-form-status]');
    const submit = form.querySelector<HTMLButtonElement>('[data-submit]');
    const labels = submit ? Array.from(submit.querySelectorAll<HTMLElement>('.btn-roll > span')) : [];
    const setLabel = (text: string) => labels.forEach((l) => (l.textContent = text));
    const setStatus = (text: string, tone: 'info' | 'error' | 'success') => {
      if (!status) return;
      status.textContent = text;
      status.style.color = tone === 'error' ? 'var(--color-error)' : tone === 'success' ? 'var(--color-ink)' : 'var(--color-ink-muted)';
    };

    // Clear a field's error as soon as it is corrected.
    form.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      if (target.getAttribute('aria-invalid') === 'true') {
        const errors = validate(form);
        if (!errors[target.name as FieldName]) {
          target.setAttribute('aria-invalid', 'false');
          const msg = form.querySelector<HTMLElement>(`[data-error-for="${target.name}"]`);
          if (msg) msg.textContent = '';
        }
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errors = validate(form);
      showErrors(form, errors);
      const first = (Object.keys(errors) as FieldName[])[0];
      if (first) {
        (form.elements.namedItem(first) as HTMLElement | null)?.focus();
        setStatus('Please check the highlighted fields.', 'error');
        return;
      }

      submit?.setAttribute('disabled', '');
      submit?.setAttribute('aria-busy', 'true');
      setLabel('Sending…');
      setStatus('', 'info');

      try {
        const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
        const res = await fetch(form.getAttribute('action') || '/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        form.reset();
        showErrors(form, {});
        setStatus('Thanks — your inquiry was sent. We’ll get back to you soon.', 'success');
      } catch {
        setStatus('Something went wrong and your inquiry wasn’t sent. Please try again in a moment.', 'error');
      } finally {
        submit?.removeAttribute('disabled');
        submit?.removeAttribute('aria-busy');
        setLabel('Send inquiry');
      }
    });
  });
}
