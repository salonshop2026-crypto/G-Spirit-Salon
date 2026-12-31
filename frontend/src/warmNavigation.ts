// Warm the code for the intended tab only. No salon data is fetched here.
export function warmNavigation(routes: Record<string, () => Promise<unknown>>) {
  const warmed = new Set<string>();
  const warm = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin) return;
    const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
    if (connection?.saveData || !navigator.onLine || link.pathname === location.pathname) return;
    const tab = link.pathname.replace(/^\/(?:admin|manager|staff)\//, '').replace(/^\/|\/$/g, '');
    if (!Object.hasOwnProperty.call(routes, tab) || warmed.has(tab)) return;
    warmed.add(tab);
    void routes[tab]().catch(() => warmed.delete(tab));
  };
  const events = ['pointerover', 'focusin', 'pointerdown'];
  for (const type of events) document.addEventListener(type, warm, {passive: true});
  import.meta.hot?.dispose(() => {
    for (const type of events) document.removeEventListener(type, warm);
  });
}
