const root = document.documentElement;
const savedTheme = localStorage.getItem("pdh-theme");
if (savedTheme) root.dataset.theme = savedTheme;

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("pdh-theme", next);
  });
});

document.querySelectorAll("[data-menu-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const nav = document.querySelector("[data-nav]");
    const open = nav?.classList.toggle("open") ?? false;
    button.setAttribute("aria-expanded", String(open));
  });
});

const search = document.querySelector("[data-search]");
if (search) {
  const rows = [...document.querySelectorAll("[data-search-item]")];
  search.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase();
    rows.forEach((row) => {
      row.hidden = !row.textContent.toLocaleLowerCase().includes(query);
    });
  });
}
