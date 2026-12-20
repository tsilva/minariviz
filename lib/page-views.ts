type Tag = (...args: unknown[]) => void;

type AnalyticsWindow = {
  dataLayer?: unknown[];
  gtag?: Tag;
  location: { origin: string };
};

export function createPageViewTracker() {
  let stream: string | undefined;
  let previousPath: string | undefined;

  return (browser: AnalyticsWindow, measurementId: string, pathname: string) => {
    if (!measurementId || !pathname) return;
    if (stream === measurementId && previousPath === pathname) return;

    // Queue commands immediately, including when the external tag is still loading.
    if (!browser.gtag) {
      const queue = (browser.dataLayer ??= []);
      browser.gtag = function () {
        // The Google tag consumes the arguments object for each queued command.
        // eslint-disable-next-line prefer-rest-params
        queue.push(arguments);
      };
      browser.gtag("js", new Date());
    }

    const page_location = browser.location.origin + pathname;
    if (stream !== measurementId) {
      browser.gtag("config", measurementId, { send_page_view: false, page_location });
      stream = measurementId;
    }
    browser.gtag("event", "page_view", { send_to: measurementId, page_location });
    previousPath = pathname;
  };
}
