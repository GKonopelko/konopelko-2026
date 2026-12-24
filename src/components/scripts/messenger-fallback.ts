let toastTimer: number | undefined;

function showToast(message: string): void {
  let toastEl = document.getElementById('messenger-toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'messenger-toast';
    toastEl.className = 'messenger-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }

  toastEl.textContent = message;
  toastEl.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    if (toastEl) toastEl.hidden = true;
  }, 4000);
}

export function initMessengerFallback(): void {
  // 1. Обработка кнопок мессенджеров
  const links = document.querySelectorAll<HTMLAnchorElement>('[data-messenger-link]');

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const appUrl = link.dataset.appUrl;
      const webUrl = link.dataset.webUrl;
      const handle = link.dataset.handle ?? '';
      const fallback = link.dataset.fallback ?? 'none';
      const template = link.dataset.toastTemplate ?? '{handle}';

      if (!appUrl || fallback === 'none') return;

      event.preventDefault();
      window.location.href = appUrl;

      window.setTimeout(() => {
        if (document.hidden) return;

        if (fallback === 'copy' && handle) {
          navigator.clipboard?.writeText(handle).catch(() => {});
          showToast(template.replace('{handle}', handle));
        } else if (fallback === 'web' && webUrl) {
          // Переход в текущей вкладке никогда не блокируется как всплывающее окно
          window.location.href = webUrl;
        }
      }, 1200);
    });
  });

  // 2. Страховка для кнопок Email (mailto:), если на ПК не настроен почтовый клиент
  const mailLinks = document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]');

  mailLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const email = link.getAttribute('href')?.replace('mailto:', '').split('?')[0];
      if (!email) return;

      window.setTimeout(() => {
        if (document.hidden) return;
        navigator.clipboard?.writeText(email).catch(() => {});
        const lang = document.documentElement.lang;
        const msg =
          lang === 'fi'
            ? `Sähköposti ${email} kopioitu`
            : lang === 'en'
              ? `Email ${email} copied`
              : `Адрес ${email} скопирован в буфер обмена`;
        showToast(msg);
      }, 800);
    });
  });
}
