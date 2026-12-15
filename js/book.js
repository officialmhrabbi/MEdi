// Book a visit: 4-step form with day/time picker (no backend yet)
(() => {
  const form = document.getElementById('bookForm');
  if (!form) return;

  const steps = [...form.querySelectorAll('.bk-step')];
  const dots = [...document.querySelectorAll('[data-step-dot]')];
  const back = document.getElementById('bkBack');
  const next = document.getElementById('bkNext');
  const nav = document.getElementById('bkNav');
  const done = document.getElementById('bkDone');
  const daysEl = document.getElementById('bkDays');
  const timesEl = document.getElementById('bkTimes');
  const timeError = document.getElementById('timeError');
  const addressField = document.getElementById('addressField');
  const summary = document.getElementById('bkSummary');
  const nextLabel = next.innerHTML;
  let step = 1;
  let day = null;
  let time = null;

  const services = {
    video: 'Video visit', home: 'Home visit', therapy: 'Therapy',
    homecare: 'Home care', childcare: 'Childcare & ABA',
  };

  // Preselect a service from ?service=
  const pre = new URLSearchParams(location.search).get('service');
  if (pre && services[pre]) {
    form.querySelector(`input[name="service"][value="${pre}"]`).checked = true;
  }

  const val = (name) => form.querySelector(`input[name="${name}"]:checked`).value;
  const atHome = () => ['home', 'homecare', 'childcare'].includes(val('service'));

  // Roving-tabindex radio chips
  const makeChips = (container, items, onPick) => {
    container.innerHTML = '';
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bk-chip';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.tabIndex = i === 0 ? 0 : -1;
      b.innerHTML = item.html;
      b.addEventListener('click', () => {
        container.querySelectorAll('.bk-chip').forEach((c) => {
          c.setAttribute('aria-checked', 'false');
          c.tabIndex = -1;
        });
        b.setAttribute('aria-checked', 'true');
        b.tabIndex = 0;
        onPick(item.value);
      });
      b.addEventListener('keydown', (e) => {
        const chips = [...container.querySelectorAll('.bk-chip')];
        const k = chips.indexOf(b);
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const t = chips[(k + d + chips.length) % chips.length];
        t.focus();
        t.click();
      });
      container.appendChild(b);
    });
  };

  const fmtDay = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  const fmtDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const fmtLong = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const renderTimes = () => {
    const now = new Date();
    const isToday = day && day.toDateString() === now.toDateString();
    const slots = [];
    for (let h = 8; h <= 19; h++) {
      if (isToday && h <= now.getHours() + 1) continue;
      const label = `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`;
      slots.push({ value: label, html: label });
    }
    time = null;
    if (!slots.length) {
      timesEl.innerHTML = '<p class="login__sub">No times left today. Pick another day.</p>';
      return;
    }
    makeChips(timesEl, slots, (v) => { time = v; timeError.hidden = true; });
  };

  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return { value: d, html: `${i === 0 ? 'Today' : fmtDay.format(d)}<small>${fmtDate.format(d)}</small>` };
  });
  makeChips(daysEl, days, (v) => { day = v; renderTimes(); });
  daysEl.querySelector('.bk-chip').click();

  const renderSummary = () => {
    const rows = [
      ['For', val('who')],
      ['Care', services[val('service')]],
      ['When', `${fmtLong.format(day)}, ${time}`],
      ['Where', atHome() ? 'At home' : 'By video'],
    ];
    summary.innerHTML = '<dl>' + rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('') + '</dl>';
  };

  const show = (n) => {
    step = n;
    steps.forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
    dots.forEach((d) => {
      const k = Number(d.dataset.stepDot);
      d.classList.toggle('is-current', k === n);
      d.classList.toggle('is-done', k < n);
      if (k === n) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    });
    back.hidden = n === 1;
    next.innerHTML = n === 4 ? 'Confirm booking' : nextLabel;
    if (n === 4) {
      addressField.hidden = !atHome();
      renderSummary();
    }
    steps[n - 1].querySelector('legend').scrollIntoView({ block: 'nearest' });
  };

  const checkField = (input, ok) => {
    const field = input.closest('.lf-field');
    field.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    field.querySelector('.lf-error').hidden = ok;
    return ok;
  };

  const validDetails = () => {
    const name = document.getElementById('bkName');
    const phone = document.getElementById('bkPhone');
    const addr = document.getElementById('bkAddress');
    const checks = [
      [name, name.value.trim().length > 1],
      [phone, phone.value.replace(/\D/g, '').length >= 10],
    ];
    if (atHome()) checks.push([addr, addr.value.trim().length > 3]);
    const bad = checks.filter(([i, ok]) => !checkField(i, ok));
    if (bad.length) bad[0][0].focus();
    return !bad.length;
  };

  next.addEventListener('click', () => {
    if (step === 3 && !time) {
      timeError.hidden = false;
      return;
    }
    if (step < 4) return show(step + 1);
    if (!validDetails()) return;
    steps.forEach((s) => { s.hidden = true; });
    nav.hidden = true;
    dots.forEach((d) => { d.classList.remove('is-current'); d.classList.add('is-done'); });
    document.getElementById('bkDoneText').textContent =
      `${services[val('service')]} on ${fmtLong.format(day)} at ${time}. We'll text a confirmation to ${document.getElementById('bkPhone').value.trim()}.`;
    done.hidden = false;
    done.focus();
  });

  back.addEventListener('click', () => show(step - 1));

  form.querySelectorAll('.lf-input input').forEach((i) => {
    i.addEventListener('input', () => {
      if (i.closest('.lf-field').classList.contains('is-invalid')) checkField(i, true);
    });
  });

  form.addEventListener('submit', (e) => e.preventDefault());
})();
