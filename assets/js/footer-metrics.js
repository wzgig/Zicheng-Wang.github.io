(() => {
  const metrics = document.getElementById("footer-metrics");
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

  const badge = metrics.querySelector("[data-counter-url]");
  if (badge && location.origin === metrics.dataset.siteOrigin) {
    badge.addEventListener("load", () => {
      badge.parentElement.hidden = false;
    }, { once: true });
    badge.src = badge.dataset.counterUrl;
  }
})();
