// Ascension Mow N' Geaux - shared interaction behavior

(function primeSharedSiteBehavior() {
  var activeScript = document.currentScript;
  var siteRoot = activeScript && activeScript.src
    ? new URL('../', activeScript.src)
    : new URL('./', window.location.href);

  window.__amgSiteRoot = siteRoot;

  // `overflow-x: hidden` on body creates a scrolling box in some browsers and
  // breaks the sticky header. `clip` prevents horizontal spill without doing so.
  if (document.body) document.body.style.overflowX = 'clip';

  var existingFixes = document.querySelector('link[data-amg-site-fixes]');
  if (!existingFixes) {
    var fixes = document.createElement('link');
    fixes.rel = 'stylesheet';
    fixes.href = new URL('css/site-fixes.css', siteRoot).href;
    fixes.setAttribute('data-amg-site-fixes', '');
    document.head.appendChild(fixes);
  }

  var existingAnimations = document.querySelector('link[data-amg-animations]');
  if (!existingAnimations) {
    var animations = document.createElement('link');
    animations.rel = 'stylesheet';
    animations.href = new URL('css/animations.css?v=text-visible-v2', siteRoot).href;
    animations.setAttribute('data-amg-animations', '');
    document.head.appendChild(animations);
  }
})();

function setupMotionSystem() {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var compactViewport = window.matchMedia('(max-width: 800px)');
  var revealTargets = [];
  var registeredTargets = new Set();
  var localFilePreview = window.location.protocol === 'file:';

  // Local downloaded previews must never depend on a scroll observer to make
  // core copy visible. The live HTTP/HTTPS site keeps the reveal animations.
  if (localFilePreview) {
    document.documentElement.setAttribute('data-local-preview', 'true');
  } else {
    document.documentElement.classList.add('motion-ready');
  }

  function register(element, className, index) {
    if (!element) return;

    // Text must never depend on reveal state. If an element is text itself or
    // contains visible copy, leave it permanently rendered and only use the
    // motion system for image/video/decorative elements.
    var textSelector = 'h1, h2, h3, h4, h5, h6, p, li, a, button, label, figcaption';
    var containsCopy = element.matches(textSelector) || !!element.querySelector(textSelector);

    if (containsCopy) {
      element.classList.remove('motion-reveal', 'motion-left', 'motion-right', 'motion-mask', 'motion-heading');
      element.classList.add('motion-text-static', 'is-visible');
      element.style.removeProperty('--motion-index');
      return;
    }

    if (className) element.classList.add(className);
    if (localFilePreview) element.classList.add('is-visible');
    if (typeof index === 'number') {
      element.style.setProperty('--motion-index', String(index));
    }
    if (!registeredTargets.has(element)) {
      registeredTargets.add(element);
      revealTargets.push(element);
    }
  }

  function addTargets(selector, className, startIndex) {
    document.querySelectorAll(selector).forEach(function (element, index) {
      register(element, className || 'motion-reveal', (startIndex || 0) + index);
    });
  }

  function addSectionHeadMotion() {
    document.querySelectorAll('.section-head, .transformation-head').forEach(function (head) {
      var index = 0;
      head.querySelectorAll(':scope > *').forEach(function (element) {
        var className = /^H[1-3]$/.test(element.tagName) ? 'motion-heading' : 'motion-reveal';
        register(element, className, index);
        index += 1;
      });
    });
  }

  function annotateHomepageMotion() {
    if (!document.querySelector('.hero')) return;

    document.querySelectorAll('.hero-copy > *').forEach(function (element, index) {
      register(element, /^H[1-3]$/.test(element.tagName) ? 'motion-heading' : 'motion-reveal', index);
    });

    document.querySelectorAll('.hero-photo').forEach(function (element) {
      register(element, 'motion-right', 1);
      element.classList.add('motion-depth');
    });

    document.querySelectorAll('.trust-item').forEach(function (element, index) {
      register(element, 'motion-reveal', index);
    });

    document.querySelectorAll('.split-block').forEach(function (block, blockIndex) {
      var copy = block.querySelector(':scope > div:not(.split-media)');
      if (copy) register(copy, block.classList.contains('reverse') ? 'motion-right' : 'motion-left', blockIndex);

      block.querySelectorAll('.split-media .photo-placeholder').forEach(function (element, index) {
        register(element, index % 2 === 0 ? 'motion-left' : 'motion-right', index);
      });
    });

    document.querySelectorAll('.service-card').forEach(function (element, index) {
      register(element, 'motion-reveal', index);
    });

    var workVideo = document.querySelector('.work-video');
    if (workVideo) workVideo.classList.add('motion-video-depth');

    document.querySelectorAll('.work-reel-content > *').forEach(function (element, index) {
      register(element, /^H[1-3]$/.test(element.tagName) ? 'motion-heading' : 'motion-reveal', index);
    });

    document.querySelectorAll('.project-proof').forEach(function (row) {
      var image = row.querySelector('.spotlight-photo');
      var copy = row.querySelector(':scope > div:last-child');
      if (image) register(image, 'motion-mask', 0);
      if (copy) register(copy, row.classList.contains('reverse') ? 'motion-left' : 'motion-right', 1);
    });

    document.querySelectorAll('.transformation-card').forEach(function (card, cardIndex) {
      register(card, 'motion-reveal', cardIndex);
      card.querySelectorAll('.transformation-pair figure').forEach(function (figure, index) {
        figure.style.setProperty('--motion-index', String(index));
      });
    });

    document.querySelectorAll('.gallery-strip .photo-placeholder').forEach(function (element, index) {
      register(element, 'motion-reveal', index);
    });

    var finalCta = document.querySelector('.cta-band');
    if (finalCta) {
      register(finalCta, 'motion-accent-sweep', 0);
      finalCta.querySelectorAll('.container > *').forEach(function (element, index) {
        register(element, 'motion-reveal', index);
      });
    }
  }

  function annotateInteriorMotion() {
    document.querySelectorAll('.page-header-copy > *').forEach(function (element, index) {
      register(element, /^H[1-3]$/.test(element.tagName) ? 'motion-heading' : 'motion-reveal', index);
    });

    document.querySelectorAll('.page-header-media').forEach(function (element) {
      element.classList.add('motion-hero-depth');
    });

    document.querySelectorAll('.split-block').forEach(function (block, blockIndex) {
      var children = block.querySelectorAll(':scope > div');
      children.forEach(function (element, index) {
        var isMedia = element.classList.contains('split-media');
        var fromLeft = block.classList.contains('reverse') ? !isMedia : isMedia;
        register(element, fromLeft ? 'motion-left' : 'motion-right', blockIndex + index);
      });
    });

    document.querySelectorAll('.value-item').forEach(function (element, index) {
      register(element, 'motion-reveal', index);
    });

    document.querySelectorAll('.gallery-grid .photo-placeholder').forEach(function (element, index) {
      register(element, 'motion-reveal', index % 6);
    });

    document.querySelectorAll('.service-section').forEach(function (section, sectionIndex) {
      var grid = section.querySelector('.service-section-grid');
      var copy = section.querySelector('.service-copy');
      var visual = section.querySelector('.service-visual');
      var reversed = grid && grid.classList.contains('reverse');

      if (copy) register(copy, reversed ? 'motion-right' : 'motion-left', 0);
      if (visual) register(visual, reversed ? 'motion-left' : 'motion-right', 1);

      section.querySelectorAll('.service-detail').forEach(function (element, index) {
        register(element, 'motion-reveal', index);
      });

      section.querySelectorAll('.service-pill').forEach(function (element, index) {
        register(element, 'motion-reveal', index);
      });

      section.style.setProperty('--motion-section-index', String(sectionIndex));
    });

    document.querySelectorAll('.services-hero-copy > *').forEach(function (element, index) {
      register(element, /^H[1-3]$/.test(element.tagName) ? 'motion-heading' : 'motion-reveal', index);
    });

    var quoteShell = document.querySelector('.jobber-embed-shell');
    var quoteCard = document.querySelector('.quote-contact-card');
    if (quoteShell) register(quoteShell, 'motion-left', 0);
    if (quoteCard) register(quoteCard, 'motion-right', 1);

    var servicesCta = document.querySelector('.services-cta');
    if (servicesCta) {
      register(servicesCta, 'motion-accent-sweep', 0);
      servicesCta.querySelectorAll('.container > *').forEach(function (element, index) {
        register(element, 'motion-reveal', index);
      });
    }

    var pageCta = document.querySelector('.cta-band');
    if (pageCta) {
      register(pageCta, 'motion-accent-sweep', 0);
      pageCta.querySelectorAll('.container > *').forEach(function (element, index) {
        register(element, 'motion-reveal', index);
      });
    }
  }

  // Animate visual details only. Text and controls stay visible throughout.
  document.querySelectorAll('.job-set, .print-frame, .crew-shot, .ratings, .service-visual > .service-photo, .job-pair, .split-media, .surface-card').forEach(function (element) {
    element.classList.add('project-motion');
    revealTargets.push(element);
  });

  addSectionHeadMotion();
  annotateHomepageMotion();
  annotateInteriorMotion();

  // Generic coverage for elements shared across multiple pages.
  addTargets('.service-detail', 'motion-reveal', 0);

  var observer = null;

  if (localFilePreview || reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (element) {
      element.classList.add('is-visible');
    });
  } else {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: '0px 0px -9% 0px',
      threshold: 0.12
    });

    revealTargets.forEach(function (element) {
      observer.observe(element);
    });
  }

  var header = document.querySelector('.site-header');
  var depthTargets = document.querySelectorAll('.motion-depth, .motion-video-depth, .motion-hero-depth');
  var rafPending = false;

  function updateScrollMotion() {
    rafPending = false;
    var scrollY = window.scrollY || window.pageYOffset || 0;

    if (header) header.classList.toggle('is-scrolled', scrollY > 72);

    if (reduceMotion.matches || compactViewport.matches) {
      depthTargets.forEach(function (element) {
        element.style.setProperty('--motion-parallax-y', '0px');
      });
      return;
    }

    var viewportHeight = Math.max(window.innerHeight || 0, 1);

    depthTargets.forEach(function (element) {
      var rect = element.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > viewportHeight + 120) return;

      var center = rect.top + (rect.height / 2);
      var normalized = (center - (viewportHeight / 2)) / viewportHeight;
      var strength = element.classList.contains('motion-video-depth') ? -22 : -14;
      var shift = Math.max(-20, Math.min(20, normalized * strength));
      element.style.setProperty('--motion-parallax-y', shift.toFixed(2) + 'px');
    });
  }

  function scheduleScrollMotion() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateScrollMotion);
  }

  window.addEventListener('scroll', scheduleScrollMotion, { passive: true });
  window.addEventListener('resize', scheduleScrollMotion);

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', function () {
      revealTargets.forEach(function (element) {
        element.classList.add('is-visible');
      });
      scheduleScrollMotion();
    });
  }

  scheduleScrollMotion();

  return {
    reduceMotion: reduceMotion,
    revealTargets: revealTargets,
    observer: observer,
    scheduleScrollMotion: scheduleScrollMotion
  };
}

document.addEventListener('DOMContentLoaded', function () {
  var siteRoot = window.__amgSiteRoot || new URL('./', window.location.href);
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  var backdrop = document.querySelector('.nav-backdrop');
  var quote = document.querySelector('.header-cta');
  if (toggle && quote && !quote.hasAttribute('aria-current')) {
    var shortcut = document.createElement('a');
    shortcut.className = 'quick-quote';
    shortcut.href = quote.href;
    shortcut.textContent = 'Free quote';
    toggle.before(shortcut);
  }
  var dropdownParent = document.querySelector('.has-dropdown');
  var servicesToggle = document.querySelector('.services-toggle');
  var desktopQuery = window.matchMedia('(min-width: 901px)');
  var motionSystem = setupMotionSystem();

  var serviceTargets = {
    'Lawn Maintenance': 'lawn-maintenance',
    'Landscape Cleanup': 'landscape-cleanup',
    'Landscape Design & Build': 'design-build',
    'Herbicide Application': 'herbicide-application',
    'Dump Trailer Services': 'dump-trailer-services',
    'Sod Installation': 'sod-installation',
    'Dirt Work & Site Work': 'dirt-work-site-work',
    'Pressure Washing': 'pressure-washing',
    'Irrigation': 'irrigation'
  };

  function serviceUrl(anchor) {
    return new URL('services.html#' + anchor, siteRoot).href;
  }

  // Keep every shared dropdown in sync with the single consolidated services page.
  document.querySelectorAll('.dropdown a').forEach(function (link) {
    var label = link.textContent.trim();
    var anchor = serviceTargets[label];
    if (anchor) link.href = serviceUrl(anchor);
  });

  var servicesRootLink = document.querySelector('.services-control > a');
  if (servicesRootLink) {
    servicesRootLink.href = new URL('services.html', siteRoot).href;
  }

  // Normalize older in-page links elsewhere on the site so cards and calls-to-action
  // land on the matching section even before legacy redirect pages are involved.
  document.querySelectorAll('a[href]').forEach(function (link) {
    var rawHref = link.getAttribute('href');
    if (!rawHref || /^(?:#|mailto:|tel:|javascript:)/i.test(rawHref)) return;

    var url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch (error) {
      return;
    }

    if (url.origin !== window.location.origin) return;

    var path = url.pathname.replace(/\/+$/, '');
    var hash = url.hash;

    if (path.endsWith('/services/lawn-care.html')) {
      link.href = serviceUrl(hash === '#herbicide-application' ? 'herbicide-application' : 'lawn-maintenance');
    } else if (path.endsWith('/services/landscaping.html')) {
      if (hash === '#design-build') link.href = serviceUrl('design-build');
      else if (hash === '#sod-installation') link.href = serviceUrl('sod-installation');
      else link.href = serviceUrl('landscape-cleanup');
    } else if (path.endsWith('/services/irrigation.html')) {
      link.href = serviceUrl('irrigation');
    } else if (path.endsWith('/services/dirt-work-site-work.html')) {
      link.href = serviceUrl(hash === '#dump-trailer-services' ? 'dump-trailer-services' : 'dirt-work-site-work');
    } else if (path.endsWith('/services/soft-washing-pressure-washing.html')) {
      link.href = serviceUrl('pressure-washing');
    }
  });

  function setServicesOpen(isOpen) {
    if (!dropdownParent || !servicesToggle) return;
    dropdownParent.classList.toggle('services-open', isOpen);
    servicesToggle.setAttribute('aria-expanded', String(isOpen));
    servicesToggle.setAttribute('aria-label', isOpen ? 'Hide services' : 'Show services');
  }

  function setNavOpen(isOpen, restoreFocus) {
    if (!toggle || !nav || !backdrop) return;
    nav.classList.toggle('open', isOpen);
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    backdrop.hidden = !isOpen;
    document.body.classList.toggle('nav-open', isOpen);

    if (!isOpen) {
      setServicesOpen(false);
      if (restoreFocus) toggle.focus();
    } else {
      var firstLink = nav.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  }

  if (toggle && nav && backdrop) {
    toggle.addEventListener('click', function () {
      setNavOpen(!nav.classList.contains('open'));
    });

    backdrop.addEventListener('click', function () {
      setNavOpen(false, true);
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a') && !desktopQuery.matches) setNavOpen(false);
    });
  }

  if (dropdownParent && servicesToggle) {
    servicesToggle.addEventListener('click', function () {
      setServicesOpen(!dropdownParent.classList.contains('services-open'));
    });

    dropdownParent.addEventListener('focusout', function (event) {
      if (desktopQuery.matches && !dropdownParent.contains(event.relatedTarget)) {
        setServicesOpen(false);
      }
    });
  }

  document.addEventListener('pointerdown', function (event) {
    if (desktopQuery.matches && dropdownParent && !dropdownParent.contains(event.target)) {
      setServicesOpen(false);
    }
  });

  desktopQuery.addEventListener('change', function () {
    setNavOpen(false);
    setServicesOpen(false);
    if (motionSystem && motionSystem.scheduleScrollMotion) motionSystem.scheduleScrollMotion();
  });

  var jobberShell = document.querySelector('.jobber-embed-shell');

  if (jobberShell) {
    function labelJobberFrame() {
      var jobberFrame = jobberShell.querySelector('iframe');
      if (!jobberFrame) return false;
      jobberFrame.title = "Request a quote from Ascension Mow N' Geaux";
      jobberFrame.classList.add('jobber-quote-frame');
      jobberFrame.style.visibility = 'visible';
      return true;
    }

    if (!labelJobberFrame()) {
      var jobberObserver = new MutationObserver(function () {
        if (labelJobberFrame()) jobberObserver.disconnect();
      });
      jobberObserver.observe(jobberShell, { childList: true, subtree: true });
    }
  }

  var galleryItems = document.querySelectorAll('[data-lightbox-label]');
  var lightbox = document.querySelector('.lightbox');
  var lastGalleryTrigger = null;

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    document.body.classList.remove('viewing-photo');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lastGalleryTrigger) lastGalleryTrigger.focus({ preventScroll: true });
    if (sharedKey) {
      var current = new URL(location.href);
      current.searchParams.delete('photo');
      history.replaceState(history.state, '', current.href);
      sharedKey = null;
      lastGalleryTrigger.scrollIntoView({ block: 'center' });
    }
  }

  if (galleryItems.length && lightbox) {
    var lightboxInner = lightbox.querySelector('.lightbox-inner');
    var closeBtn = lightbox.querySelector('.lightbox-close');

    var items = Array.from(galleryItems);
    function projectKey(item) {
      return item.dataset.full.split('/').pop().replace(/\.jpg$/i, '');
    }
    var browserBar = document.querySelector('.browse');
    if (browserBar) {
      var albums = document.querySelectorAll('[data-gallery]');
      var filters = Array.from(browserBar.querySelectorAll('[data-view]'));
      function switchAlbum(view) {
        if (!filters.some(button => button.dataset.view === view)) view = 'all';
        filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
        albums.forEach(function (section) {
          section.hidden = view !== 'all' && section.dataset.gallery !== view;
          if (section.hidden) section.querySelectorAll('video').forEach(video => video.pause());
        });
        items = Array.from(galleryItems).filter(item => !item.closest('[hidden]'));
        browserBar.querySelector('[role="status"]').textContent = items.length + ' photos';
      }
      filters.forEach(button => button.addEventListener('click', function () {
        var url = new URL(window.location.href);
        var view = button.dataset.view;
        switchAlbum(view);
        if (view === 'all') url.searchParams.delete('view');
        else url.searchParams.set('view', view);
        url.searchParams.delete('photo');
        url.hash = 'projects';
        history.replaceState(history.state, '', url.href);
        browserBar.scrollIntoView({ block: 'start' });
      }));
      browserBar.hidden = false;
      var filtersFromLink = new URLSearchParams(location.search);
      var linkedPhoto = Array.from(galleryItems).find(item => projectKey(item) === filtersFromLink.get('photo'));
      switchAlbum(linkedPhoto ? linkedPhoto.closest('[data-gallery]').dataset.gallery : filtersFromLink.get('view'));
      if (location.hash === '#projects') browserBar.scrollIntoView({ block: 'start' });
    }
    var caption = document.createElement('p');
    caption.className = 'photo-description';
    caption.setAttribute('aria-live', 'polite');
    lightbox.appendChild(caption);
    onProjectSwipe(lightboxInner, direction => showPhoto(activeIndex + direction));
    var activeIndex = 0;
    var controls = document.createElement('div');
    controls.className = 'photo-controls';
    controls.innerHTML = '<button type="button" aria-label="Previous photo"><i aria-hidden="true" class="ui-icon ui-back"></i></button><span aria-live="polite"></span><button type="button" aria-label="Next photo"><i aria-hidden="true" class="ui-icon ui-forward"></i></button>';
    lightbox.appendChild(controls);

    var copyLink = document.createElement('button');
    copyLink.type = 'button';
    copyLink.className = 'copy-photo';
    copyLink.textContent = 'Copy photo link';
    copyLink.setAttribute('aria-live', 'polite');
    lightbox.appendChild(copyLink);
    copyLink.addEventListener('click', async function () {
      var item = items[activeIndex];
      var url = new URL(location.pathname, location.origin);
      url.searchParams.set('view', item.closest('[data-gallery]').dataset.gallery);
      url.searchParams.set('photo', projectKey(item));
      url.hash = 'projects';
      try {
        await navigator.clipboard.writeText(url.href);
        if (items[activeIndex] === item) copyLink.textContent = 'Link copied';
      } catch {
        window.prompt('Copy this project link', url.href);
      }
    });

    function showPhoto(index) {
      copyLink.textContent = 'Copy photo link';
      activeIndex = (index + items.length) % items.length;
      var item = items[activeIndex];
      var image = item.querySelector('img');
      var fullSrc = item.getAttribute('data-full') || (image && image.getAttribute('src'));
      if (!fullSrc) return;
      var photo = document.createElement('img');
      photo.src = fullSrc;
      photo.alt = item.getAttribute('data-lightbox-label') || '';
      caption.textContent = photo.alt;
      lightboxInner.textContent = '';
      lightboxInner.appendChild(photo);
      controls.querySelector('span').textContent = (activeIndex + 1) + ' / ' + items.length;
    }
    controls.firstElementChild.onclick = function () { showPhoto(activeIndex - 1); };
    controls.lastElementChild.onclick = function () { showPhoto(activeIndex + 1); };
    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') showPhoto(activeIndex - 1);
      if (event.key === 'ArrowRight') showPhoto(activeIndex + 1);
      if (event.key === 'Tab') {
        var first = event.shiftKey ? closeBtn : copyLink;
        if (document.activeElement === first) {
          event.preventDefault();
          (event.shiftKey ? copyLink : closeBtn).focus();
        }
      }
    });

    galleryItems.forEach(function (item) {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      function openItem() {
        showPhoto(items.indexOf(item));
        document.body.classList.add('viewing-photo');
        lastGalleryTrigger = item;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      }

      item.addEventListener('click', openItem);
      item.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openItem();
        }
      });
    });

    // A link may select an existing gallery item, never an arbitrary image URL.
    var sharedKey = new URLSearchParams(location.search).get('photo');
    if (sharedKey) {
      var shared = items.find(item => projectKey(item) === sharedKey);
      if (shared) shared.click();
    }
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    } else if (nav && nav.classList.contains('open')) {
      setNavOpen(false, true);
    } else {
      setServicesOpen(false);
    }
  });
});

// Keep the gallery link as a fallback for browsers without native dialogs.
(function setupFilm() {
  const film = document.querySelector('.project-film');
  if (!film || !film.showModal) return;
  const open = document.querySelector('.watch');
  const clips = film.querySelectorAll('[data-clip]');
  const player = film.querySelector('video');
  const error = film.querySelector('.film-error');
  function play(button) {
    const url = 'media/recent/' + button.dataset.clip;
    clips.forEach(clip => clip.setAttribute('aria-pressed', String(button === clip)));
    error.hidden = true;
    player.setAttribute('aria-label', button.textContent);
    player.poster = url + '-poster.jpg';
    player.src = url + '.mp4';
    // Native controls remain available if the browser blocks autoplay.
    player.play().catch(() => {});
  }
  player.addEventListener('error', () => { error.hidden = false; });
  clips.forEach(clip => clip.addEventListener('click', () => play(clip)));
  open.setAttribute('aria-haspopup', 'dialog');
  open.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    film.showModal();
    document.body.classList.add('viewing-photo');
    play(clips[0]);
  });
  film.addEventListener('click', event => {
    if (event.target !== film) return;
    const r = film.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) film.close();
  });
  film.addEventListener('close', () => {
    player.pause();
    document.body.classList.remove('viewing-photo');
    open.focus();
  });
})();

(function setupComparison() {
  const comparison = document.querySelector('.yard-compare');
  if (!comparison) return;
  const slider = comparison.querySelector('input');
  const photos = comparison.querySelectorAll('img');
  const picks = document.querySelectorAll('[data-pair]');
  function reveal() {
    comparison.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% before, ' + (100 - slider.value) + '% after');
  }
  slider.addEventListener('input', reveal);
  reveal();
  picks.forEach(pick => {
    pick.addEventListener('click', () => {
      picks.forEach(other => other.setAttribute('aria-pressed', String(pick === other)));
      ['after', 'before'].forEach((state, i) => {
        photos[i].src = pick.dataset.pair.replace('*', state);
        photos[i].alt = pick.textContent + ' ' + state;
      });
      slider.setAttribute('aria-label', pick.textContent + ', percentage of before photo visible');
      slider.value = 48;
      reveal();
    });
  });
})();

// One-finger horizontal swipes only. Leave vertical scrolling and pinch zoom to the browser.
function onProjectSwipe(surface, move) {
  var start;
  surface.addEventListener('touchstart', function (event) {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  surface.addEventListener('touchcancel', function () { start = null; });
  surface.addEventListener('touchend', function (event) {
    if (!start) return;
    var end = event.changedTouches[0];
    var dx = end.clientX - start.clientX;
    var dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }, { passive: true });
}

(function featureProjects() {
  const root = document.querySelector('.showcase');
  if (!root) return;
  const shots = root.querySelectorAll('img');
  const controls = root.querySelector('.project-controls');
  const album = root.querySelector('.album-link');
  const count = n => String(n).padStart(2, '0');
  let active = 0;
  function step(direction) {
    const previous = shots[active];
    active = (active + direction + shots.length) % shots.length;
    const next = shots[active];
    if (!next.hasAttribute('src')) next.src = next.dataset.src;
    previous.hidden = true;
    next.hidden = false;
    album.href = 'gallery.html?view=' + next.dataset.album + '#projects';
    album.querySelector('small').textContent = count(active + 1) + ' / ' + count(shots.length) + '   Our work';
    album.querySelector('strong').textContent = next.dataset.title;
  }
  controls.firstElementChild.onclick = () => step(-1);
  controls.lastElementChild.onclick = () => step(1);
  controls.hidden = false;
  onProjectSwipe(root, step);
})();

(function planQuote() {
  const plan = document.querySelector('.planner');
  if (!plan) return;
  const get = selector => plan.querySelector(selector);
  const choices = name => Array.from(plan.querySelectorAll('input[name="' + name + '"]'));
  const params = new URLSearchParams(location.search);
  const jobs = choices('job');
  const surfaces = choices('wash');
  const summary = get('textarea');
  const send = document.getElementById('send-request');
  const status = get('[role=status]');
  const copied = send.querySelector('[role=status]');
  const selectedLabels = boxes => boxes.filter(box => box.checked).map(box => box.nextElementSibling.textContent);
  jobs.forEach(job => { job.checked = params.getAll('service').includes(job.value); });
  surfaces.forEach(box => { box.checked = params.getAll('surface').includes(box.value); });

  function syncPlan() {
    const washing = get('[value="pressure-washing"]').checked;
    const mowing = get('[value="lawn-care"]').checked;
    get('.surfaces').hidden = !washing;
    get('.frequency').hidden = !mowing;
    const selected = selectedLabels(jobs);
    const areas = selectedLabels(surfaces);
    const city = get('[name=city]').value;
    const frequency = get('[name=frequency]').value;
    const lines = ['Please quote ' + selected.join(', ') + '.'];
    if (washing && areas.length) lines.push('Surfaces: ' + areas.join(', '));
    if (mowing) lines.push('Mowing: ' + (frequency || 'Please recommend a schedule'));
    if (city) lines.push('Area: ' + city);
    lines.push('Preferred timing: ' + get('[name=when]').value);
    summary.value = selected.length ? lines.join('\n') : '';
    get('.plan-output').hidden = !selected.length;
    get('.plan-tip').hidden = !!selected.length;
    get('.email-plan').href = 'mailto:amngllc@gmail.com?subject=Property%20quote%20request&body=' + encodeURIComponent(summary.value);
    status.textContent = '';
    copied.textContent = '';
  }

  plan.addEventListener('change', syncPlan);
  get('button').addEventListener('click', async () => {
    if (!summary.value) return;
    try {
      await navigator.clipboard.writeText(summary.value);
      copied.textContent = 'Summary copied. Paste it into the job details before submitting.';
      send.focus({ preventScroll: true });
      send.scrollIntoView({ block: 'start' });
    } catch {
      summary.focus();
      summary.select();
      status.textContent = 'Copy the selected text, then paste it into the form below.';
    }
  });
  syncPlan();
  plan.hidden = false;
  if (location.hash === '#send-request') send.scrollIntoView({ block: 'start' });
})();
