const header = document.querySelector('.site-nav');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
const navigationMenus = [...document.querySelectorAll('.primary-nav .nav-dropdown')];
navigationMenus.forEach(menu => {
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
      event.stopPropagation();
    }
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  menu.addEventListener('toggle', () => {
    if (menu.open) navigationMenus.forEach(other => {
      if (other !== menu) other.open = false;
    });
  });
});
if (header && toggle && nav) {
  header.classList.add('nav-ready');
  function closeMenu(returnFocus = false) {
    header.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    navigationMenus.forEach(menu => { menu.open = false; });
    if (returnFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
    if (!open) navigationMenus.forEach(menu => { menu.open = false; });
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  const mobile = matchMedia('(max-width: 720px)');
  mobile.addEventListener('change', () => closeMenu());
}

// Always start the dated update archive at its newest entry, including back/forward visits.
function resetAnnouncementFeeds() {
  document.querySelectorAll('[data-announcement-feed]').forEach(feed => { feed.scrollTop = 0; });
}
resetAnnouncementFeeds();
window.addEventListener('pageshow', () => requestAnimationFrame(resetAnnouncementFeeds));

const questionGroups = document.querySelector('.question-groups');
if (questionGroups) {
  const rows = [...questionGroups.querySelectorAll('[data-ranking]')];
  const results = document.querySelector('#results .table-scroll');
  const tables = results.querySelectorAll('[data-results-board]');
  const legacy = { '1': 'reasoning', '2': 'memory', '3': 'perception', '4': 'overall' };

  function showBoard() {
    const params = new URL(location.href).searchParams;
    const requested = params.get('board') || legacy[params.get('track')];
    const selected = rows.find(row => row.dataset.ranking === requested) || rows[0];
    const name = selected.querySelector('a').textContent;
    document.querySelectorAll('[data-board-link], [data-scope]').forEach(item => {
      const key = item.dataset.boardLink || item.dataset.scope;
      if (key === selected.dataset.ranking) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    tables.forEach(table => {
      table.hidden = table.dataset.resultsBoard !== selected.dataset.ranking;
    });
    // Keep the ranking score in view on narrow screens after switching boards.
    results.scrollLeft = 0;
    const title = name + ' results';
    document.getElementById('board-title').textContent = title;
    document.title = name + ' · Leaderboard | RAIL 2027';
  }

  // Row links remain usable without JavaScript and can be shared or opened in a new tab.
  questionGroups.addEventListener('click', event => {
    const row = event.target.closest('[data-ranking]');
    if (!row || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const link = row.querySelector('a');
    if (!link.hasAttribute('aria-current')) {
      if (location.protocol === 'file:') {
        location.assign(link.href);
        return;
      }
      history.pushState(null, '', link.href);
      showBoard();
    }
    link.focus({preventScroll: true});
    document.getElementById('results').scrollIntoView({block: 'nearest'});
  });
  window.addEventListener('popstate', showBoard);
  showBoard();
}
