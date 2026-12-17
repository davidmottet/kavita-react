import { READER } from './navigation';

/**
 * Exécuté à chaque chargement de document :
 * - signale si la page est bien Kavita ;
 * - évite qu'un zoom persiste d'une page à l'autre et pousse les menus hors de l'écran. iOS zoome de
 *   lui-même sur les champs de moins de 16 px, et Kavita ne recharge jamais le document. Seuls les
 *   lecteurs autorisent le pincement ; en sortir ramène à l'échelle normale ;
 * - retire le filtre des champs « .cbl » : Android ne connaît pas cette extension et griserait ces fichiers.
 */
export const PAGE_SCRIPT = `
(function () {
  var isKavita = !!document.querySelector('app-root');
  window.ReactNativeWebView.postMessage(isKavita ? 'kavita' : 'foreign');
  if (!isKavita) return;

  var viewport = document.querySelector('meta[name="viewport"]');
  var reader = new RegExp(${JSON.stringify(READER.source)});
  window.kavitaShellRoute = function () {
    if (!viewport) return;
    var content = 'width=device-width, initial-scale=1';
    if (!reader.test(location.pathname)) content += ', maximum-scale=1';
    if (viewport.content !== content) viewport.content = content;
  };
  window.kavitaShellRoute();

  var style = document.createElement('style');
  style.textContent = 'input, select, textarea { font-size: max(16px, 1em) !important; }';
  document.head.appendChild(style);

  document.addEventListener('click', function (event) {
    var input = event.target;
    if (input instanceof HTMLInputElement && input.type === 'file' && /\\.cbl/i.test(input.accept)) {
      input.removeAttribute('accept');
    }
  }, true);
})();
true;`;

/** À exécuter après chaque changement de route. */
export const ROUTE_SCRIPT = 'window.kavitaShellRoute && window.kavitaShellRoute(); true;';
