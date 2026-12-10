(() => {
  const pixelId = '1689873389293583';
  const preferenceKey = 'coloquenutre-publicidade-v1';
  const read = () => {
    try { return localStorage.getItem(preferenceKey); }
    catch { return null; }
  };
  let preference = read();
  let initialized = false;
  let ready = false;
  const isSalesPage = !document.body.hasAttribute('data-privacy-page');

  function startPixel() {
    if (initialized || !isSalesPage || preference !== 'allow') return;
    initialized = true;
    const fbq = function (...args) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;

    fbq('set', 'autoConfig', false, pixelId);
    fbq('init', pixelId);
    fbq('track', 'PageView');

    const sdk = document.createElement('script');
    sdk.async = true;
    sdk.src = 'https://connect.facebook.net/en_US/fbevents.js';
    sdk.addEventListener('load', () => { ready = preference === 'allow'; });
    document.head.append(sdk);
  }

  const style = document.createElement('style');
  style.textContent = `
    .cookie-banner { position: fixed; z-index: 1000; inset: auto 12px 12px;
      width: min(42rem, calc(100% - 24px)); margin: auto; padding: 1rem;
      border: 1px solid #e8c9a2; border-radius: 16px; background: #fffaf5;
      color: #492d3b; box-shadow: 0 6px 30px #492d3b33; max-height: 70vh; overflow: auto; }
    .cookie-banner[hidden], .cookie-options[hidden] { display: none; }
    .cookie-actions { display: flex; flex-wrap: wrap; gap: .5rem; }
    .cookie-actions button { font: inherit; padding: .4rem .7rem; border: 1px solid #8d1749;
      border-radius: 8px; color: #8d1749; background: #fff; cursor: pointer; }
    .cookie-footer { display: flex; flex-wrap: wrap; align-items: center; gap: .8rem; margin-top: .35rem; }
    .cookie-footer button { padding: 0; border: 0; background: none; color: inherit;
      font: inherit; text-decoration: underline; cursor: pointer; }
  `;
  document.head.append(style);

  const banner = document.createElement('aside');
  banner.className = 'cookie-banner';
  banner.setAttribute('aria-label', 'Preferências de cookies');
  banner.innerHTML = `
    <p><strong>Cookies de publicidade</strong></p>
    <p>Com sua autorização, usamos o Meta Pixel para medir visitas e cliques no botão de compra.
      <a href="./politica-de-privacidade.html">Saiba mais na Política de Privacidade</a>.</p>
    <div class="cookie-actions">
      <button type="button" data-choice="deny">Rejeitar</button>
      <button type="button" data-options aria-expanded="false" aria-controls="opcoes-cookies">Configurar</button>
      <button type="button" data-choice="allow">Aceitar</button>
    </div>
    <div class="cookie-options" id="opcoes-cookies" hidden>
      <p><label><input type="checkbox"> Permitir cookies de publicidade</label></p>
      <div class="cookie-actions"><button type="button" data-save>Salvar preferência</button></div>
    </div>`;
  document.body.append(banner);

  const options = banner.querySelector('.cookie-options');
  const toggle = banner.querySelector('[data-options]');
  const checkbox = options.querySelector('input');
  const footerLinks = document.createElement('div');
  footerLinks.className = 'cookie-footer';
  if (isSalesPage) {
    const policy = document.createElement('a');
    policy.href = './politica-de-privacidade.html';
    policy.textContent = 'Política de Privacidade';
    footerLinks.append(policy);
  }
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = 'Preferências de cookies';
  footerLinks.append(settings);
  (document.querySelector('footer .wrap') ?? document.querySelector('footer')
    ?? document.body).append(footerLinks);

  function applyChoice(choice) {
    preference = choice;
    let saved = false;
    try {
      localStorage.setItem(preferenceKey, choice);
      saved = true;
    } catch { /* A escolha vale para esta página quando o armazenamento está bloqueado. */ }
    banner.hidden = true;
    settings.focus({ preventScroll: true });

    if (choice === 'allow') {
      startPixel();
    } else if (initialized) {
      window.fbq('consent', 'revoke');
      ready = false;
      for (const name of ['_fbp', '_fbc']) {
        const expired = name + '=; Max-Age=0; Path=/';
        document.cookie = expired;
        if (location.hostname.endsWith('.coloquenutre.com.br') || location.hostname === 'coloquenutre.com.br') {
          document.cookie = expired + '; Domain=coloquenutre.com.br';
        }
      }
      if (saved) location.reload();
    }
  }

  function showOptions(show) {
    options.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
    checkbox.checked = preference === 'allow';
  }

  toggle.addEventListener('click', () => showOptions(options.hidden));
  settings.addEventListener('click', () => {
    banner.hidden = false;
    showOptions(true);
    checkbox.focus();
  });
  for (const button of banner.querySelectorAll('[data-choice]')) {
    button.addEventListener('click', () => applyChoice(button.dataset.choice));
  }
  banner.querySelector('[data-save]').addEventListener('click', () => {
    applyChoice(checkbox.checked ? 'allow' : 'deny');
  });

  banner.hidden = preference === 'allow' || preference === 'deny';
  startPixel();

  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a');
    if (ready && preference === 'allow' && link &&
        link.hostname === 'pay.kiwify.com.br' && link.pathname === '/zrixbvp') {
      window.fbq('trackCustom', 'CheckoutClick');
    }
  });
})();
