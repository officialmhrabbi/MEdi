// Login page: show/hide password and client-side validation (no backend yet)
(() => {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const toggle = document.getElementById('pwToggle');
  const status = document.getElementById('loginStatus');

  toggle.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(show));
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  const setError = (input, errorId, invalid) => {
    input.closest('.lf-field').classList.toggle('is-invalid', invalid);
    input.setAttribute('aria-invalid', String(invalid));
    input.setAttribute('aria-describedby', errorId);
    document.getElementById(errorId).hidden = !invalid;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const pwBad = password.value.length === 0;
    setError(email, 'emailError', emailBad);
    setError(password, 'passwordError', pwBad);
    status.textContent = '';
    if (emailBad) return email.focus();
    if (pwBad) return password.focus();
    status.textContent = 'Logging you in…';
  });

  [[email, 'emailError'], [password, 'passwordError']].forEach(([input, id]) => {
    input.addEventListener('input', () => {
      if (input.closest('.lf-field').classList.contains('is-invalid')) setError(input, id, false);
    });
  });
})();
