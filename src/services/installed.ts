/** Started from an icon on the Home Screen. Older versions of iOS have their own word for it. */
export const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
