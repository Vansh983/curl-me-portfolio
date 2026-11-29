import { profile, site } from '../data/profile';

const measurementId = 'G-F4F6K9RZP7'; // The web stream used by the original Next.js site.

declare global {
  interface Window {
    dataLayer: IArguments[];
    gtag: (...command: unknown[]) => void;
  }
}

function startAnalytics() {
  window.dataLayer ??= [];
  // gtag.js consumes the arguments object queued by Google's bootstrap.
  window.gtag ??= function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId);
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.append(tag);

  const profiles = new Map(profile.links.map(link => [new URL(link.href, site.url).href, link.label]));
  document.addEventListener('click', event => {
    // The journey replays mode clicks while mounting the 3D view.
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const mode = event.target.closest<HTMLButtonElement>('button[data-view]')?.dataset.view;
    if (mode) {
      window.gtag('event', 'journey_mode_select', { journey_mode: mode });
      return;
    }
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    if (link.dataset.project) {
      window.gtag('event', 'project_open', { project_name: link.dataset.project });
    } else {
      const platform = profiles.get(link.href);
      if (platform) window.gtag('event', 'profile_link_click', { platform });
    }
  }, { capture: true });
}

const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
if (location.origin === site.url && !privacy.globalPrivacyControl && navigator.doNotTrack !== '1') {
  startAnalytics();
}
