document.getElementById('year').textContent = new Date().getFullYear();

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      e.preventDefault();
      document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ---- EmailJS contact form ----
const EMAILJS_PUBLIC_KEY = 'shlBRlrxpfhQPy-Cj';
const EMAILJS_SERVICE_ID = 'service_wuztuyn';
const EMAILJS_TEMPLATE_ID = 'template_mdgp0ue';

if (window.emailjs) {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const btn = document.getElementById('send-btn');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  status.className = 'form-status';
  status.textContent = '';

  const data = new FormData(form);
  const name = (data.get('from_name') || '').toString().trim();
  const email = (data.get('from_email') || '').toString().trim();
  const message = (data.get('message') || '').toString().trim();

  if (!name || !email || !message) {
    status.className = 'form-status err';
    status.textContent = 'please fill in all fields.';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.className = 'form-status err';
    status.textContent = 'please enter a valid email.';
    return;
  }

  btn.disabled = true;
  const originalText = btn.textContent;
  btn.textContent = '[ ./sending... ]';
  status.textContent = 'sending...';

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      from_name: name,
      from_email: email,
      reply_to: email,
      message: message,
    });
    status.className = 'form-status ok';
    status.textContent = '✓ message sent — i\'ll get back to you soon.';
    form.reset();
  } catch (err) {
    console.error(err);
    status.className = 'form-status err';
    status.textContent = 'failed to send. please email me directly.';
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
});
