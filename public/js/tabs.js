export function initTabs() {
  const tabs = [...document.querySelectorAll('.tab')];
  const show = name => {
    if (!tabs.some(t => t.dataset.tab === name)) name = 'album';
    tabs.forEach(t => {
      const on = t.dataset.tab === name;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on);
      document.getElementById('panel-' + t.dataset.tab).classList.toggle('active', on);
    });
    history.replaceState(null, '', '#' + name);
    scrollTo(0, 0);
  };
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
  addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
}