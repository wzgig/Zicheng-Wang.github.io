(() => {
  const metrics = document.getElementById("footer-metrics");
  const launchTime = metrics.querySelector("time");
  const launchedAt = Date.parse(launchTime.dateTime);

  if (Number.isFinite(launchedAt)) {
    const elapsed = document.createElement("span");
    elapsed.title = `Online since ${launchTime.textContent.trim().replace(/^since /, "")}`;

    function updateElapsed() {
      const totalHours = Math.max(0, Math.floor((Date.now() - launchedAt) / 3_600_000));
      const days = Math.floor(totalHours / 24);
      const hours = totalHours % 24;
      const dayText = `${days.toLocaleString("en-US")} ${days === 1 ? "day" : "days"}`;
      const hourText = `${hours} ${hours === 1 ? "hour" : "hours"}`;

      elapsed.textContent = days > 0 ? `for ${dayText}, ${hourText}` : `for ${hourText}`;
    }

    updateElapsed();
    launchTime.replaceWith(elapsed);
    setInterval(updateElapsed, 60_000);
  }

  const badge = metrics.querySelector("[data-counter-url]");
  if (badge && location.origin === metrics.dataset.siteOrigin) {
    badge.addEventListener("load", () => {
      badge.parentElement.hidden = false;
    }, { once: true });
    badge.src = badge.dataset.counterUrl;
  }
})();
