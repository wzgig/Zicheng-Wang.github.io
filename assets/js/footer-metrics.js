(() => {
  const metrics = document.getElementById("footer-metrics");
  if (!metrics) return;

  const launchTime = metrics.querySelector("time");
  const launchedAt = Date.parse(launchTime.dateTime);

  if (Number.isFinite(launchedAt)) {
    const elapsed = document.createElement("span");
    elapsed.setAttribute("role", "timer");
    elapsed.style.fontVariantNumeric = "tabular-nums";
    elapsed.title = `Online since ${launchTime.textContent.trim().replace(/^since /, "")}`;

    function updateElapsed() {
      const totalSeconds = Math.max(0, Math.floor((Date.now() - launchedAt) / 1000));
      const days = Math.floor(totalSeconds / 86_400);
      const hours = Math.floor(totalSeconds / 3600) % 24;
      const minutes = Math.floor(totalSeconds / 60) % 60;
      const seconds = totalSeconds % 60;
      const [hh, mm, ss] = [hours, minutes, seconds].map((value) => String(value).padStart(2, "0"));

      elapsed.textContent = `for ${days.toLocaleString("en-US")}d ${hh}h ${mm}m ${ss}s`;
    }

    updateElapsed();
    launchTime.replaceWith(elapsed);
    setInterval(updateElapsed, 1000);
  }

  const visitor = metrics.querySelector("[data-visitor-api]");
  if (!visitor || location.origin !== metrics.dataset.siteOrigin) return;
  if (typeof crypto.randomUUID !== "function") return;

  const numberLabel = visitor.querySelector("[data-visitor-number]");
  const visitsLabel = metrics.querySelector("[data-site-visits]");
  let visitorIdPromise;
  let lastReport = -Infinity;

  function getVisitorId() {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open("zicheng-wang-portal-visitors", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("identity");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const database = open.result;
        // A single read/write transaction gives concurrently opened tabs the same ID.
        const transaction = database.transaction("identity", "readwrite");
        const store = transaction.objectStore("identity");
        const read = store.get("visitorId");
        let id;

        read.onsuccess = () => {
          id = read.result;
          if (!id) {
            id = crypto.randomUUID();
            store.put(id, "visitorId");
          }
        };
        transaction.oncomplete = () => {
          database.close();
          resolve(id);
        };
        transaction.onabort = () => {
          database.close();
          reject(transaction.error);
        };
      };
    });
  }

  async function reportActivity() {
    const now = performance.now();
    if (document.visibilityState !== "visible" || now - lastReport < 30_000) return;
    lastReport = now;

    try {
      visitorIdPromise ??= getVisitorId();
      const visitorId = await visitorIdPromise;
      if (document.visibilityState !== "visible") {
        lastReport = -Infinity;
        return;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(visitor.dataset.visitorApi, {
        method: "POST",
        body: visitorId,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        signal: controller.signal,
      }).finally(() => clearTimeout(timeout));

      if (!response.ok) return;
      const { visitorNumber, visits } = await response.json();
      if (!Number.isSafeInteger(visitorNumber) || visitorNumber < 1) return;

      const text = `Visitor No. ${visitorNumber.toLocaleString("en-US")}`;
      if (numberLabel.textContent !== text) numberLabel.textContent = text;
      if (visitsLabel && Number.isSafeInteger(visits) && visits >= 0) {
        const visitsText = `Total visits ${visits.toLocaleString("en-US")}`;
        if (visitsLabel.textContent !== visitsText) visitsLabel.textContent = visitsText;
        visitsLabel.hidden = false;
      }
      visitor.hidden = false;
    } catch {
      // The uptime clock can still run when storage or the counter is unavailable.
    }
  }

  document.addEventListener("visibilitychange", reportActivity);
  window.addEventListener("pageshow", reportActivity);
  for (const type of ["pointerdown", "keydown", "scroll"]) {
    document.addEventListener(type, reportActivity, { passive: true });
  }
  reportActivity();
})();
