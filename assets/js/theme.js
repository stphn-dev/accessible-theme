// Theme behavior. Pages work without this file: the nav shows as a list and
// toggle cards show their content. This only adds the Menu disclosure and
// accessible toggle cards.

/** Mobile Menu button: a disclosure with aria-expanded and aria-controls. */
function initMenu() {
  const button = /** @type {HTMLButtonElement | null} */ (document.querySelector('.menu-toggle'));
  const nav = button && document.getElementById(button.getAttribute('aria-controls') || '');
  if (!button || !nav) return;

  /** @param {boolean} open */
  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
}

/**
 * Ghost's toggle card renders a heading and a separate icon-only button.
 * Rebuild it as one real button inside the heading, so the whole heading is
 * the control and screen readers hear its name and state.
 */
function initToggles() {
  const cards = document.querySelectorAll('.kg-toggle-card');
  cards.forEach((card, index) => {
    const heading = card.querySelector('.kg-toggle-heading-text');
    const content = card.querySelector('.kg-toggle-content');
    if (!heading || !content) return;

    card.querySelector('.kg-toggle-card-icon')?.remove();
    content.id ||= `toggle-content-${index + 1}`;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kg-toggle-trigger';
    button.setAttribute('aria-controls', content.id);
    button.innerHTML = `<span>${heading.innerHTML}</span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
    heading.replaceChildren(button);

    /** @param {boolean} open */
    const setOpen = (open) => {
      card.setAttribute('data-kg-toggle-state', open ? 'open' : 'close');
      button.setAttribute('aria-expanded', String(open));
    };
    setOpen(card.getAttribute('data-kg-toggle-state') === 'open');
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  });
}

initMenu();
initToggles();
