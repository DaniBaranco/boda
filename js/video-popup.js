/**
 * Pop-up de vídeo (save the date): solo en mobile, aparece suavemente unos
 * instantes después de cargar la página y se puede cerrar en cualquier
 * momento. Se abre solo como mucho una vez por sesión de navegador; al
 * cerrarlo el vídeo se detiene y queda un botón pequeño en la esquina para
 * volver a reproducirlo.
 */

const MOBILE_MAX_WIDTH = 768;
const SHOW_DELAY_MS = 900;
const CLOSE_TRANSITION_MS = 300;
const SESSION_KEY = 'boda-video-popup-shown';

function initVideoPopup() {
  const popup = document.querySelector('#video-popup');
  if (!popup) return;

  const video = popup.querySelector('.video-popup__video');
  const closeButton = popup.querySelector('.video-popup__close');
  const closeTargets = popup.querySelectorAll('[data-close-video-popup]');
  const replayButton = document.querySelector('#video-replay-btn');
  const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);

  let isOpen = false;
  let hideTimer = null;
  let autoOpenTimer = null;
  let pendingUnmute = null;

  // El vídeo solo se carga cuando hace falta: en escritorio ni se descarga.
  const ensureVideoSource = () => {
    const videoSrc = video?.getAttribute('data-src');
    if (video && videoSrc && !video.getAttribute('src')) {
      video.src = videoSrc;
      video.preload = 'auto';
    }
  };

  const clearPendingUnmute = () => {
    if (!pendingUnmute) return;
    document.removeEventListener('touchstart', pendingUnmute);
    document.removeEventListener('click', pendingUnmute);
    pendingUnmute = null;
  };

  const setReplayVisible = (visible) => {
    if (replayButton) replayButton.hidden = !visible;
  };

  const playVideo = () => {
    if (!video) return;
    video.muted = false;
    video.play().catch(() => {
      if (!isOpen) return;
      // Autoplay con sonido bloqueado: arranca en silencio…
      video.muted = true;
      video.play().catch(() => {
        // Autoplay bloqueado por completo: el usuario puede darle al play.
      });
      // …y en cuanto el usuario toca la pantalla se activa el sonido,
      // salvo que ese toque sea para cerrar el pop-up.
      clearPendingUnmute();
      pendingUnmute = (event) => {
        const isCloseTap = event.target instanceof Element && event.target.closest('[data-close-video-popup]');
        clearPendingUnmute();
        if (!isOpen || isCloseTap) return;
        video.muted = false;
        video.play().catch(() => {});
      };
      document.addEventListener('touchstart', pendingUnmute);
      document.addEventListener('click', pendingUnmute);
    });
  };

  const openPopup = ({ restart = false } = {}) => {
    if (isOpen || !mobileQuery.matches) return;
    isOpen = true;
    clearTimeout(hideTimer);
    clearTimeout(autoOpenTimer);
    ensureVideoSource();

    popup.hidden = false;
    // Fuerza el reflow para que la transición de entrada se aplique.
    void popup.offsetWidth;
    popup.classList.add('is-visible');
    popup.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    sessionStorage.setItem(SESSION_KEY, '1');
    setReplayVisible(false);

    if (video && restart) {
      try {
        video.currentTime = 0;
      } catch {
        // Aún sin metadatos: empezará desde el principio igualmente.
      }
    }
    playVideo();
    closeButton?.focus({ preventScroll: true });
  };

  const closePopup = ({ restoreFocus = true } = {}) => {
    if (!isOpen) return;
    isOpen = false;
    clearPendingUnmute();
    video?.pause();

    popup.classList.remove('is-visible');
    popup.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    hideTimer = setTimeout(() => {
      popup.hidden = true;
    }, CLOSE_TRANSITION_MS);

    setReplayVisible(true);
    if (restoreFocus) replayButton?.focus({ preventScroll: true });
  };

  closeTargets.forEach((target) => {
    target.addEventListener('click', () => closePopup());
  });

  replayButton?.addEventListener('click', () => openPopup({ restart: true }));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePopup();
  });

  // Si la pantalla deja de ser mobile (p. ej. al girar una tablet), el pop-up
  // se oculta por CSS: paramos también el vídeo para que no suene a ciegas.
  mobileQuery.addEventListener('change', (event) => {
    if (!event.matches) {
      clearTimeout(autoOpenTimer);
      closePopup({ restoreFocus: false });
    }
  });

  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    // Ya se mostró en esta sesión: no salta solo, pero se puede volver a ver.
    setReplayVisible(true);
    return;
  }

  if (!mobileQuery.matches) return;

  ensureVideoSource();
  autoOpenTimer = setTimeout(() => openPopup(), SHOW_DELAY_MS);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initVideoPopup);
} else {
  initVideoPopup();
}
