// Shows a parent how to put the game on the Home Screen. Never inside another page, never once installed.
{
  // in the language of the phone: close, install, install offer, and the two iPhone steps around the Share picture
  const text = {
    fr: ['Fermer', 'Installer', 'Installer Moussa Kids sur ce téléphone', 'Pour l’installer : touchez Partager', 'puis « Sur l’écran d’accueil »'],
    en: ['Close', 'Install', 'Install Moussa Kids on this phone', 'To install: tap Share', 'then “Add to Home Screen”'],
    es: ['Cerrar', 'Instalar', 'Instalar Moussa Kids en este teléfono', 'Para instalarlo: toca Compartir', 'y luego «Añadir a pantalla de inicio»'],
    pt: ['Fechar', 'Instalar', 'Instalar o Moussa Kids neste telefone', 'Para instalar: toque em Partilhar', 'e depois em «Adicionar ao ecrã principal»'],
    zh: ['关闭', '安装', '在这部手机上安装 Moussa Kids', '安装方法：点按“共享”', '，再选“添加到主屏幕”'],
  };
  const [CLOSE, INSTALL, OFFER, SHARE, THEN] = text[navigator.language.slice(0, 2)] || text.en;
  const installed = navigator.standalone || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ask, bar;
  const closed = () => { try { return localStorage.getItem('moussa.install'); } catch (e) { return null; } };
  const show = () => {
    if (bar || installed || window.top !== window.self || closed() || !(ios || ask)) return;
    bar = document.createElement('div');
    bar.id = 'install';
    bar.innerHTML = `<img src="icon-180.png" alt=""><p></p>${ask ? '<button class="go"></button>' : ''}<button class="no" aria-label="${CLOSE}">✕</button>`;
    const share = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
    bar.querySelector('p').innerHTML = ask ? OFFER : `${SHARE} ${share} ${THEN}`;
    const go = bar.querySelector('.go');
    if (go) { go.textContent = INSTALL; go.onclick = () => { const a = ask; hide(); a.prompt(); }; }
    bar.querySelector('.no').onclick = () => { hide(); try { localStorage.setItem('moussa.install', '1'); } catch (e) { /* shown again next time */ } };
    document.body.append(bar);
  };
  const hide = () => { bar?.remove(); bar = null; };
  let ready = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (ready) show(); });
  window.addEventListener('appinstalled', hide);
  window.addEventListener('flutter-first-frame', () => { ready = true; show(); });
}
