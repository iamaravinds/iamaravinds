const root = document.documentElement;
root.classList.add('js');

// Career diagram: selecting a company shows its details.
const links = [...document.querySelectorAll('.system a')];
const show = (id) => {
  if (!links.some((a) => a.hash === `#${id}`)) return;
  for (const a of links) a.toggleAttribute('aria-current', a.hash === `#${id}`);
  for (const a of links) if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true');
  for (const job of document.querySelectorAll('.job')) job.classList.toggle('open', job.id === id);
};
for (const a of links) a.addEventListener('click', (e) => {
  e.preventDefault();
  show(a.hash.slice(1));
  history.replaceState(null, '', a.hash);
});
show('surveysparrow');
show(location.hash.slice(1));

// Theme: follows the system until the visitor picks one.
const button = document.getElementById('theme');
const system = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);
const label = () => {
  button.textContent = isDark() ? 'Light' : 'Dark';
  button.setAttribute('aria-label', `${button.textContent} mode`);
};
button.hidden = false;
button.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  label();
});
system.addEventListener('change', label);
label();
