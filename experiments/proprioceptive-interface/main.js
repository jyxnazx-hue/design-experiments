const WATCHLIST_ITEMS = [
  {
    id: 'three-body',
    title: 'Three-Body',
    format: 'C-Drama',
    meta: 'C-Drama · Sci-Fi · 30 Eps',
    badge: 'UP NEXT',
    quality: '4K',
    poster: '/posters/three-body.png',
    glowPrimary: '#4d6f8a',
    glowSecondary: '#1f2933',
    saved: true,
  },
  {
    id: 'trillion-game',
    title: 'Trillion Game',
    format: 'J-Drama',
    meta: 'J-Drama · Business · 10 Eps',
    badge: 'TRENDING',
    quality: 'HD',
    poster: '/posters/trillion-game.png',
    glowPrimary: '#8a6b3d',
    glowSecondary: '#221c14',
    saved: true,
  },
  {
    id: 'pending-train',
    title: 'Pending Train',
    format: 'J-Drama',
    meta: 'J-Drama · Survival · 10 Eps',
    badge: 'WATCHLIST',
    quality: 'HD',
    poster: '/posters/pending-train.png',
    glowPrimary: '#526575',
    glowSecondary: '#181e24',
    saved: false,
  },
  {
    id: 'black-clover',
    title: 'Black Clover',
    format: 'Anime',
    meta: 'Anime · Action · Series',
    badge: 'CONTINUE',
    quality: 'HD',
    poster: '/posters/black-clover.png',
    glowPrimary: '#6d3b32',
    glowSecondary: '#1b1824',
    saved: true,
  },
  {
    id: 'secret-of-lost-pearl',
    title: 'The Secret of Lost Pearl',
    format: 'C-Drama',
    meta: 'C-Drama · 3 Seasons',
    badge: 'SERIES',
    quality: '4K',
    poster: '/posters/secret-of-lost-pearl.png',
    glowPrimary: '#3e6e68',
    glowSecondary: '#142422',
    saved: false,
  },
  {
    id: 'oh-no-here-comes-the-trouble',
    title: 'Oh No! Here Comes Trouble',
    format: 'C-Drama',
    meta: 'C-Drama · Mystery · 12 Eps',
    badge: 'PICK',
    quality: 'HD',
    poster: '/posters/oh-no-here-comes-the-trouble.png',
    glowPrimary: '#7d5a3b',
    glowSecondary: '#211914',
    saved: true,
  },
  {
    id: 'everwood',
    title: 'Everwood',
    format: 'Series',
    meta: 'Series · Drama · 4 Seasons',
    badge: 'CLASSIC',
    quality: 'HD',
    poster: '/posters/everwood.png',
    glowPrimary: '#4d6b56',
    glowSecondary: '#17211a',
    saved: false,
  },
  {
    id: 'the-big-bang-theory',
    title: 'The Big Bang Theory',
    format: 'Series',
    meta: 'Series · Comedy · 12 Seasons',
    badge: 'REWATCH',
    quality: 'HD',
    poster: '/posters/the-big-bang-theory.png',
    glowPrimary: '#7a4f38',
    glowSecondary: '#1e1714',
    saved: false,
  },
];

const feedEl = document.getElementById('feedScroll');
const glowPrimary = document.getElementById('glowPrimary');
const glowSecondary = document.getElementById('glowSecondary');
const categoryRow = document.getElementById('categoryRow');

let activeFilter = 'All';

function renderFeed() {
  const filtered =
    activeFilter === 'All'
      ? WATCHLIST_ITEMS
      : WATCHLIST_ITEMS.filter((item) => item.format === activeFilter);

  feedEl.innerHTML = filtered
    .map(
      (item, index) => `
      <article
        class="watchlist-card ${index === 0 ? 'is-focused' : ''} ${item.fit === 'contain' ? 'is-contain' : ''}"
        data-id="${item.id}"
        data-glow-primary="${item.glowPrimary}"
        data-glow-secondary="${item.glowSecondary}"
      >
        ${item.fit === 'contain' ? `<img class="poster-blur-fill" src="${item.poster}" alt="" aria-hidden="true" />` : ''}
        <img class="poster-img" src="${item.poster}" alt="${item.title}" loading="lazy" />

        <div class="card-badges">
          <span class="badge accent">${item.badge}</span>
          <span class="badge">${item.quality}</span>
        </div>

        <div class="card-scrim">
          <p class="card-meta">${item.meta}</p>
          <div class="card-actions">
            <button class="btn-play" type="button">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              Play
            </button>
            <button class="btn-list ${item.saved ? 'saved' : ''}" type="button" data-toggle-list="${item.id}">
              ${
                item.saved
                  ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg> Listed`
                  : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg> My List`
              }
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  if (filtered[0]) {
    glowPrimary.style.backgroundColor = filtered[0].glowPrimary;
    glowSecondary.style.backgroundColor = filtered[0].glowSecondary;
  }

  observeCards();
}

// Track centered card for Ambient Color Parallax Drift
let observer;
function observeCards() {
  if (observer) observer.disconnect();

  const cards = Array.from(feedEl.querySelectorAll('.watchlist-card'));
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
          cards.forEach((c) => c.classList.remove('is-focused'));
          entry.target.classList.add('is-focused');
          glowPrimary.style.backgroundColor = entry.target.dataset.glowPrimary;
          glowSecondary.style.backgroundColor = entry.target.dataset.glowSecondary;
        }
      });
    },
    { root: feedEl, threshold: [0.55] }
  );

  cards.forEach((card) => observer.observe(card));
}

// Subtle vertical parallax drift on the ambient glow while scrolling
feedEl.addEventListener('scroll', () => {
  const offset = feedEl.scrollTop;
  glowPrimary.style.transform = `translate3d(0, ${(offset * -0.06).toFixed(1)}px, 0)`;
  glowSecondary.style.transform = `translate3d(0, ${(offset * 0.04).toFixed(1)}px, 0)`;
});

// Toggle My List state
feedEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-toggle-list]');
  if (!btn) return;
  const item = WATCHLIST_ITEMS.find((x) => x.id === btn.dataset.toggleList);
  if (!item) return;
  item.saved = !item.saved;
  btn.classList.toggle('saved', item.saved);
  btn.innerHTML = item.saved
    ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg> Listed`
    : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg> My List`;
});

// Category filter pills
categoryRow.addEventListener('click', (e) => {
  const pill = e.target.closest('.cat-pill');
  if (!pill) return;
  categoryRow.querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
  pill.classList.add('active');
  activeFilter = pill.dataset.filter;
  feedEl.scrollTop = 0;
  renderFeed();
});

// Bottom nav active state
document.querySelectorAll('.nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));
    item.classList.add('active');
  });
});

renderFeed();