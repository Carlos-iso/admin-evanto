(function () {
  const root = document.documentElement;
  const storageKey = 'saas-theme';
  const savedTheme = localStorage.getItem(storageKey);

  if (savedTheme) root.setAttribute('data-theme', savedTheme);

  const button = document.getElementById('theme-toggle');
  if (!button) return;

  button.addEventListener('click', function () {
    const current = root.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem(storageKey, next);
  });
})();
