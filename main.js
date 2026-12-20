// Piccole interazioni: header al passaggio, comparsa delle sezioni, galleria.
document.documentElement.classList.add('js');

const header = document.querySelector('.site-header');
const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  items.forEach((el) => io.observe(el));
} else {
  items.forEach((el) => el.classList.add('in'));
}

const gallery = document.querySelector('.gallery');
document.querySelectorAll('[data-gallery]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const dir = btn.dataset.gallery === 'next' ? 1 : -1;
    gallery.scrollBy({ left: dir * 260, behavior: 'smooth' });
  });
});

// Selettore lingua: ricorda la scelta (unico dato salvato nel browser, vedi cookie policy).
document.querySelectorAll('.lang a[data-lang]').forEach((a) => {
  a.addEventListener('click', () => {
    try { localStorage.setItem('oywa-lang', a.dataset.lang); } catch (e) { /* storage non disponibile */ }
  });
});
document.addEventListener('click', (e) => {
  document.querySelectorAll('.lang[open]').forEach((d) => { if (!d.contains(e.target)) d.removeAttribute('open'); });
});

// "Avvisami quando esce": email + telefono facoltativo + consenso (casella non spuntata).
// I dati vanno a un'app web di Google Apps Script che li scrive in un Foglio Google privato.
const notify = document.getElementById('notify-dialog');
if (notify && typeof notify.showModal === 'function') {
  const form = notify.querySelector('[data-notify-form]');
  const email = form.querySelector('input[name="email"]');
  const consent = form.querySelector('input[name="consent"]');
  const send = form.querySelector('[data-notify-send]');
  const msg = form.querySelector('[data-notify-msg]');
  const valid = () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) && consent.checked;
  const update = () => { send.disabled = !valid(); };
  const say = (text) => { msg.textContent = text; msg.hidden = !text; };
  email.addEventListener('input', update);
  consent.addEventListener('change', update);

  document.querySelectorAll('[data-notify]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      say('');
      form.querySelectorAll('input, button').forEach((el) => { el.disabled = false; });
      const os = form.querySelector(`input[name="os"][value="${btn.dataset.notify}"]`);
      if (os) os.checked = true;
      update();
      notify.showModal();
      email.focus();
    });
  });
  notify.querySelector('[data-notify-cancel]').addEventListener('click', () => notify.close());
  notify.addEventListener('click', (e) => { if (e.target === notify) notify.close(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!valid()) return;
    const data = new URLSearchParams(new FormData(form));
    data.set('email', email.value.trim());
    send.disabled = true;
    try {
      if (!form.action || form.getAttribute('action') === '') throw new Error('no endpoint');
      // no-cors: Apps Script non manda le intestazioni CORS; la risposta non è leggibile ma la richiesta arriva.
      await fetch(form.action, { method: 'POST', mode: 'no-cors', body: data });
      say(msg.dataset.ok);
      form.querySelectorAll('input').forEach((el) => { el.disabled = true; });
      notify.querySelector('[data-notify-cancel]').disabled = false;
    } catch (err) {
      say(msg.dataset.err);
      send.disabled = false;
    }
  });
}
