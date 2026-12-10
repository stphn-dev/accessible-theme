// Theme behavior. Pages work without this file: the nav shows as a list and
// toggle cards show their content. This adds the Menu disclosure, accessible
// toggle cards, labels and announcements for signup cards, and keyboard
// access to code blocks and tables that scroll sideways, focus after Ghost's
// search closes, names for file and product card parts, and the Video.js
// players for video and audio cards.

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

/**
 * Ghost's search window (sodo-search, opened by the header's Search button or
 * Ctrl/Cmd+K) sends focus to the top of the page when it closes. Put focus
 * back where it was: the Search button, or whatever had it before the shortcut.
 * Ghost draws the window in an iframe inside #sodo-search-root, which its
 * script adds to the page after this one runs.
 */
function initSearchFocus() {
  /** @type {HTMLElement | null} */
  let lastFocus = null;
  document.addEventListener('focusin', (event) => {
    const target = /** @type {HTMLElement} */ (event.target);
    if (!target.closest('#sodo-search-root')) lastFocus = target;
  });

  /** @param {Element} root */
  const watch = (root) => {
    let open = root.childElementCount > 0;
    new MutationObserver(() => {
      const nowOpen = root.childElementCount > 0;
      if (open && !nowOpen) {
        const fallback = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('[data-ghost-search]')])
          .find((button) => button.offsetParent !== null);
        (lastFocus?.isConnected ? lastFocus : fallback)?.focus();
      }
      open = nowOpen;
    }).observe(root, { childList: true });
  };

  const root = document.getElementById('sodo-search-root');
  if (root) return watch(root);
  const waiting = new MutationObserver(() => {
    const added = document.getElementById('sodo-search-root');
    if (added) { waiting.disconnect(); watch(added); }
  });
  waiting.observe(document.body, { childList: true });
}

/**
 * Names Ghost's file and product card markup gets wrong:
 * - The file card's icon carries <title>download-circle</title>, which ends
 *   up in the link's name ("… 1 MB download-circle").
 * - Product card stars are five unlabeled SVGs; name the row "Rated N out of 5".
 */
function initCardLabels() {
  document.querySelectorAll('.kg-file-card-icon svg').forEach((svg) => {
    svg.querySelector('title')?.remove();
    svg.setAttribute('aria-hidden', 'true');
  });
  document.querySelectorAll('.kg-product-card-rating').forEach((rating) => {
    const stars = rating.querySelectorAll('.kg-product-card-rating-active').length;
    rating.setAttribute('role', 'img');
    rating.setAttribute('aria-label', `Rated ${stars} out of 5`);
    rating.querySelectorAll('svg').forEach((svg) => svg.setAttribute('aria-hidden', 'true'));
  });
}

/**
 * Video and audio cards. With card_assets off, Ghost's own player script
 * never loads, so its controls are dead. Replace them with the Video.js 10
 * player (self-hosted in assets/vendor/videojs, Neutral skin), loaded only on
 * pages that have a media card. If it can't load, fall back to the browser's
 * own controls so the media still plays.
 */
async function initMedia() {
  const videos = document.querySelectorAll('.kg-video-card');
  const audios = document.querySelectorAll('.kg-audio-card');
  if (!videos.length && !audios.length) return;

  // Built by scripts/vendor-videojs.mjs: one file per player.
  const base = new URL('../vendor/videojs/', import.meta.url);
  try {
    await Promise.all([
      videos.length ? import(new URL('video.js', base).href) : null,
      audios.length ? import(new URL('audio.js', base).href) : null,
    ]);
  } catch {
    document.querySelectorAll('.kg-video-card video, .kg-audio-card audio').forEach((media) => {
      /** @type {HTMLMediaElement} */ (media).controls = true;
    });
    return;
  }

  videos.forEach((card) => {
    const container = card.querySelector('.kg-video-container');
    const video = /** @type {HTMLVideoElement | null} */ (card.querySelector('video'));
    if (!container || !video) return;
    const { kgCustomThumbnail, kgThumbnail } = /** @type {HTMLElement} */ (card).dataset;
    // Ghost paints the thumbnail as an inline background behind a blank
    // poster; give the player the real poster instead.
    video.poster = kgCustomThumbnail || kgThumbnail || '';
    const ratio = video.width && video.height ? `${video.width} / ${video.height}` : '16 / 9';
    video.removeAttribute('style');
    const skin = document.createElement('video-neutral-skin');
    skin.style.aspectRatio = ratio;
    skin.append(video);
    const player = document.createElement('video-player');
    player.append(skin);
    container.replaceChildren(player);
    const caption = card.querySelector('figcaption')?.textContent?.trim();
    finishPlayer(skin, caption ? `Video: ${caption}` : 'Video');
  });

  audios.forEach((card) => {
    const playerContainer = card.querySelector('.kg-audio-player-container');
    const audio = card.querySelector('audio');
    if (!playerContainer || !audio) return;
    card.querySelector('.kg-audio-player')?.remove();
    card.querySelector('.kg-audio-thumbnail.placeholder')?.remove();
    // Ghost's thumbnail is decorative but ships with alt="audio-thumbnail".
    const thumb = /** @type {HTMLImageElement | null} */ (card.querySelector('img.kg-audio-thumbnail'));
    if (thumb && thumb.getAttribute('src')) thumb.alt = '';
    else thumb?.remove();
    const skin = document.createElement('audio-neutral-skin');
    skin.append(audio);
    const player = document.createElement('audio-player');
    player.append(skin);
    playerContainer.append(player);
    const title = card.querySelector('.kg-audio-title')?.textContent?.trim();
    finishPlayer(skin, title ? `Audio: ${title}` : 'Audio');
  });
}

/**
 * Two fixes inside the skin's shadow root, once it has rendered:
 * - Name the player. It's a group called "Media player" until the page names
 *   it, on a <media-container> in the shadow root.
 * - Make the time display plain text. As a toggle button it's named "Show
 *   remaining time, 1 second elapsed." while it shows "0:01", which fails
 *   Label in Name (WCAG 2.5.3), and its label can't be reworded to match.
 *   Only the elapsed/remaining switch is lost. To report to Video.js.
 * Both reach into the packaged skin, which Video.js doesn't promise to keep
 * stable; the axe tests catch it if an upgrade changes either.
 * @param {HTMLElement} skin @param {string} name
 */
async function finishPlayer(skin, name) {
  await customElements.whenDefined(skin.localName);
  for (let frame = 0; frame < 30 && !skin.shadowRoot?.querySelector('media-container'); frame++) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  const root = skin.shadowRoot;
  root?.querySelector('media-container')?.setAttribute('aria-label', name);
  root?.querySelectorAll('media-time[toggle]').forEach((time) => time.removeAttribute('toggle'));
}

initMenu();
initToggles();
initSignupCards();
initScrollers();
initSearchFocus();
initCardLabels();
initMedia();
