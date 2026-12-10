// Theme behavior. Pages work without this file: the nav shows as a list and
// toggle cards show their content. This adds the Menu disclosure, accessible
// toggle cards, labels and announcements for signup cards, and keyboard
// access to code blocks and tables that scroll sideways.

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

/**
 * Ghost's signup card has an email field with only a placeholder, and its
 * success and error messages appear without being announced. Give each form
 * a visible label, a unique id, the card's own text color (Ghost picked it
 * against the card's background, so the label and focus ring read on it too),
 * and live regions that speak the result.
 */
function initSignupCards() {
  document.querySelectorAll('.kg-signup-card-form').forEach((form, index) => {
    const input = /** @type {HTMLInputElement | null} */ (form.querySelector('.kg-signup-card-input'));
    const fields = form.querySelector('.kg-signup-card-fields');
    if (!input || !fields) return;

    input.id = `signup-card-email-${index + 1}`;
    const label = document.createElement('label');
    label.className = 'kg-signup-card-label';
    label.htmlFor = input.id;
    label.textContent = 'Email address';
    fields.before(label);

    const success = /** @type {HTMLElement | null} */ (form.querySelector('.kg-signup-card-success'));
    const error = form.querySelector('.kg-signup-card-error');
    const textColor = success?.style.color;
    if (textColor) {
      /** @type {HTMLElement} */ (form).style.color = textColor;
      /** @type {HTMLElement} */ (form).style.setProperty('--focus-ring', textColor);
    }

    const status = document.createElement('p');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    const alert = document.createElement('p');
    alert.className = 'visually-hidden';
    alert.setAttribute('role', 'alert');
    form.append(status, alert);

    // Ghost's members script sets the state as a class on the form and fills
    // the error text, so watch those two only: the live regions are inside the
    // form too, and watching them would make every announcement retrigger.
    /** @param {HTMLElement} region @param {string} text */
    const say = (region, text) => { if (region.textContent !== text) region.textContent = text; };
    const announce = () => {
      say(status, form.classList.contains('success') ? (success?.textContent ?? '').trim() : '');
      say(alert, form.classList.contains('error') ? (error?.textContent ?? '').trim() : '');
    };
    const observer = new MutationObserver(announce);
    observer.observe(form, { attributes: true, attributeFilter: ['class'] });
    if (error) observer.observe(error, { childList: true, characterData: true, subtree: true });
  });
}

/**
 * Code blocks and tables can be wider than the column. They scroll inside
 * themselves instead of the page (Reflow), and while they do, each becomes a
 * named region in the Tab order so keyboard users can scroll it too.
 * Tables an editor already wrapped in .table-scroll are left as they are.
 */
function initScrollers() {
  document.querySelectorAll('.gh-content table').forEach((table) => {
    if (table.closest('.table-scroll')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    wrap.dataset.themeScroller = '';
    table.before(wrap);
    wrap.append(table);
  });
  document.querySelectorAll('.gh-content pre').forEach((pre) => {
    /** @type {HTMLElement} */ (pre).dataset.themeScroller = '';
  });

  const scrollers = /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-theme-scroller]'));
  /** @param {HTMLElement} el */
  const label = (el) => {
    const caption = el.querySelector('caption');
    if (caption) {
      caption.id ||= `table-caption-${[...scrollers].indexOf(el) + 1}`;
      el.setAttribute('aria-labelledby', caption.id);
    } else {
      el.setAttribute('aria-label', el.matches('pre') ? 'Code' : 'Table');
    }
  };
  const update = () => scrollers.forEach((el) => {
    if (el.scrollWidth > el.clientWidth) {
      el.tabIndex = 0;
      el.setAttribute('role', 'region');
      label(el);
    } else {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      el.removeAttribute('aria-label');
      el.removeAttribute('aria-labelledby');
    }
  });
  update();
  new ResizeObserver(update).observe(document.documentElement);
}

initMenu();
initToggles();
initSignupCards();
initScrollers();
