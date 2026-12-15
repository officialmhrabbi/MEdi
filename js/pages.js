// Shared form handling (no backend yet) and help-center search
(() => {
  const rules = {
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    tel: (v) => v.replace(/\D/g, '').length >= 10,
    password: (v) => v.length >= 8 && /\d/.test(v),
    checkbox: (_, el) => el.checked,
  };

  const isValid = (el) => {
    const rule = rules[el.type];
    if (rule) return rule(el.value, el);
    return !el.required || el.value.trim().length > 0;
  };

  const setState = (el, ok) => {
    const field = el.closest('.lf-field');
    if (!field) return;
    field.classList.toggle('is-invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    const err = field.querySelector('.lf-error');
    if (err) err.hidden = ok;
  };

  document.querySelectorAll('[data-pw-toggle]').forEach((btn) => {
    const input = btn.parentElement.querySelector('input');
    btn.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  document.querySelectorAll('form[data-validate]').forEach((form) => {
    const inputs = [...form.querySelectorAll('input[required], textarea[required]')];
    const status = form.querySelector('.lf-status');

    inputs.forEach((el) => {
      // password toggle changes type, so validate passwords by name too
      if (el.name === 'password') el.dataset.pw = '1';
      el.addEventListener('input', () => {
        if (el.closest('.lf-field')?.classList.contains('is-invalid')) setState(el, true);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.textContent = '';
      const bad = inputs.filter((el) => {
        const ok = el.dataset.pw ? rules.password(el.value) : isValid(el);
        setState(el, ok);
        return !ok;
      });
      if (bad.length) return bad[0].focus();
      status.textContent = form.dataset.success;
      form.querySelector('button[type="submit"]').disabled = true;
    });
  });

  // Help center
  const faq = document.getElementById('helpFaq');
  if (!faq) return;
  const items = [...faq.querySelectorAll('details')];
  const search = document.getElementById('helpSearch');
  const empty = document.getElementById('helpEmpty');
  const clear = document.getElementById('helpClear');
  const title = document.getElementById('faqTitle');
  const topics = [...document.querySelectorAll('.pg-topic')];
  topics.forEach((t) => t.setAttribute('aria-pressed', 'false'));
  let topic = null;

  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    items.forEach((d) => {
      const ok = (!topic || d.dataset.topic === topic) && (!q || d.textContent.toLowerCase().includes(q));
      d.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown > 0;
    clear.hidden = !topic && !q;
    const active = topics.find((t) => t.dataset.topic === topic);
    title.textContent = active ? active.textContent.trim() : 'Common questions';
  };

  search.addEventListener('input', apply);
  topics.forEach((t) => t.addEventListener('click', () => {
    topic = topic === t.dataset.topic ? null : t.dataset.topic;
    topics.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.topic === topic)));
    apply();
    faq.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  clear.addEventListener('click', () => {
    topic = null;
    search.value = '';
    topics.forEach((x) => x.setAttribute('aria-pressed', 'false'));
    apply();
  });
})();
