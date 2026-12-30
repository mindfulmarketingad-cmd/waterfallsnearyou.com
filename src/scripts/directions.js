// Rewrite directions links for the device that is viewing the page.
// Google Maps stays the default href. iOS and iPadOS switch to Apple Maps.
// Phones and tablets open in the same tab so the OS can hand off to the maps app.
import { appleHrefFromDataset, isAppleMobile, isMobileDevice } from '../lib/directions.mjs';

function applyDirections(a) {
  if (!(a instanceof HTMLAnchorElement) || !a.hasAttribute('data-directions')) return;
  if (isMobileDevice(navigator)) a.removeAttribute('target');
  if (!isAppleMobile(navigator)) return;
  const href = appleHrefFromDataset({
    lat: a.getAttribute('data-lat'),
    lng: a.getAttribute('data-lng'),
    address: a.getAttribute('data-address'),
    name: a.getAttribute('data-name'),
  });
  if (href) a.setAttribute('href', href);
}

function applyAppleMapsButton(a) {
  if (!(a instanceof HTMLAnchorElement)) return;
  if (!/^https:\/\/maps\.apple\.com\//i.test(a.getAttribute('href') || '')) return;
  if (isMobileDevice(navigator)) a.removeAttribute('target');
}

function walk(root, fn) {
  if (!root) return;
  if (root instanceof HTMLAnchorElement) fn(root);
  root.querySelectorAll?.('a[data-directions], a[href^="https://maps.apple.com/"]').forEach(fn);
}

function applyTree(root) {
  walk(root, (a) => {
    applyDirections(a);
    applyAppleMapsButton(a);
  });
}

applyTree(document);

const observer = new MutationObserver((records) => {
  for (const rec of records) {
    for (const node of rec.addedNodes) {
      if (node.nodeType === 1) applyTree(node);
    }
  }
});
observer.observe(document.documentElement, { childList: true, subtree: true });

document.addEventListener('click', (event) => {
  const a = event.target instanceof Element ? event.target.closest('a[data-directions], a[href^="https://maps.apple.com/"]') : null;
  if (!a) return;
  applyDirections(a);
  applyAppleMapsButton(a);
}, true);
