// Shows a parent how to put the game on the Home Screen. Never inside another page, never once installed.
{
  const fr = navigator.language.startsWith('fr');
  const installed = navigator.standalone || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ask, bar;
  const closed = () => { try { return localStorage.getItem('moussa.install'); } catch (e) { return null; } };
  const show = () => {
    if (bar || installed || window.top !== window.self || closed() || !(ios || ask)) return;
    bar = document.createElement('div');
    bar.id = 'install';
    bar.innerHTML = `<img src="icon-180.png" alt=""><p></p>${ask ? '<button class="go"></button>' : ''}<button class="no" aria-label="${fr ? 'Fermer' : 'Close'}">✕</button>`;
    const share = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
    bar.querySelector('p').innerHTML = ask
      ? (fr ? 'Installer Moussa Kids sur ce téléphone' : 'Install Moussa Kids on this phone')
      : (fr ? `Pour l’installer : touchez Partager ${share} puis « Sur l’écran d’accueil »` : `To install: tap Share ${share} then “Add to Home Screen”`);
    const go = bar.querySelector('.go');
    if (go) { go.textContent = fr ? 'Installer' : 'Install'; go.onclick = () => { const a = ask; hide(); a.prompt(); }; }
    bar.querySelector('.no').onclick = () => { hide(); try { localStorage.setItem('moussa.install', '1'); } catch (e) { /* shown again next time */ } };
    document.body.append(bar);
  };
  const hide = () => { bar?.remove(); bar = null; };
  let ready = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (ready) show(); });
  window.addEventListener('appinstalled', hide);
  window.addEventListener('flutter-first-frame', () => { ready = true; show(); });
}
