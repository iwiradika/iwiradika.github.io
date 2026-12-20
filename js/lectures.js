// Lectures: featured theater player with seamless episode switching and click-to-play loading.
function mountPlayer(stage, ytId, title) {
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0`;
  frame.title = title;
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  stage.innerHTML = '';
  stage.append(frame);
  frame.focus();
}

function attachThumbFallback(root) {
  root.querySelectorAll('.theater__poster img, .ep-card__thumb img').forEach(img => {
    img.addEventListener('error', () => {
      if (img.dataset.fallback) return;
      img.dataset.fallback = '1';
      img.src = img.src.replace('/maxresdefault.jpg', '/hqdefault.jpg');
    });
  });
}

export function initLectures() {
  attachThumbFallback(document);

  document.querySelectorAll('.series').forEach(series => {
    const theater = series.querySelector('.theater');
    if (!theater) return;

    const stage = theater.querySelector('.theater__stage');
    const body = theater.querySelector('.theater__body');
    const poster = theater.querySelector('.theater__poster');

    if (poster && stage) {
      poster.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const title = body.querySelector('.theater__title')?.textContent?.trim() || 'Video lecture';
        mountPlayer(stage, poster.dataset.yt, title);
      });
    }

    const cards = Array.from(series.querySelectorAll('.ep-card'));
    cards.forEach(card => {
      const triggers = card.querySelectorAll('.ep-card__thumb, .entry__title');
      triggers.forEach(link => {
        link.addEventListener('click', e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();

          cards.forEach(c => {
            c.dataset.active = 'false';
            c.removeAttribute('aria-current');
          });
          card.dataset.active = 'true';
          card.setAttribute('aria-current', 'true');

          const ytId = card.dataset.yt;
          const titleEl = card.querySelector('.entry__title');
          const title = titleEl?.textContent?.trim() || '';
          const href = titleEl?.getAttribute('href') || `https://www.youtube.com/watch?v=${encodeURIComponent(ytId)}`;

          // Copy localized metadata from the card into the theater body
          const srcMeta = card.querySelector('.entry__meta');
          const dstMeta = body.querySelector('.entry__meta');
          if (srcMeta && dstMeta) {
            dstMeta.innerHTML = srcMeta.innerHTML;
            const badge = dstMeta.querySelector('.badge');
            if (badge) badge.classList.add('badge--lead');
          }

          const watchLink = body.querySelector('.theater__watch');
          if (watchLink) watchLink.setAttribute('href', href);

          const dstTitleLink = body.querySelector('.theater__title a');
          if (dstTitleLink) {
            dstTitleLink.setAttribute('href', href);
            dstTitleLink.textContent = title;
          }

          const srcSummary = card.querySelector('.ep-card__more .episode__summary');
          const dstSummary = body.querySelector('.episode__summary');
          if (srcSummary && dstSummary) dstSummary.innerHTML = srcSummary.innerHTML;

          const srcRelated = card.querySelector('.ep-card__more .episode__related');
          const dstRelated = body.querySelector('.episode__related');
          if (srcRelated && dstRelated) {
            dstRelated.innerHTML = srcRelated.innerHTML;
            dstRelated.hidden = false;
          } else if (dstRelated) {
            dstRelated.hidden = true;
          }

          mountPlayer(stage, ytId, title);

          const rect = theater.getBoundingClientRect();
          if (rect.top < 20 || rect.top > window.innerHeight * 0.55) {
            theater.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
      });
    });
  });
}
