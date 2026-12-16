(() => {
  "use strict";

  // Sirf Class 10 ke resources yahan add/edit karein
  const CLASS_10_RESOURCES = [
    {
      id: "c10-math-1",
      title: "Class 10 Mathematics — Chapter Notes & Practice",
      subject: "Mathematics",
      desc: "Polynomials, Quadratic Equations, Trigonometry aur important board questions.",
      url: "#maths",
      badge: "Class 10"
    },
    {
      id: "c10-sci-1",
      title: "Class 10 Science — Physics, Chemistry & Biology",
      subject: "Science",
      desc: "Chemical Reactions, Light, Human Eye, Life Processes aur quick revision points.",
      url: "#science",
      badge: "Class 10"
    },
    {
      id: "c10-sst-1",
      title: "Class 10 Social Science — History, Civics, Geo & Eco",
      subject: "Social Science",
      desc: "Important dates, definitions, map work aur chapter-wise summary.",
      url: "#social-science",
      badge: "Class 10"
    },
    {
      id: "c10-eng-1",
      title: "Class 10 English — First Flight & Footprints",
      subject: "English",
      desc: "Chapter summaries, character sketches aur exam writing tips.",
      url: "#english",
      badge: "Class 10"
    },
    {
      id: "c10-hin-1",
      title: "Class 10 Hindi — Kshitij & Kritika",
      subject: "Hindi",
      desc: "Kavyakhand, Gadyakhand aur important question-answers.",
      url: "#hindi",
      badge: "Class 10"
    }
  ];

  const FAV_STORAGE_KEY = "class10_hub_favorites_v1";

  let state = {
    subject: "all",
    onlyFavs: false,
    search: "",
    viewMode: "grid",
    favorites: loadFavorites()
  };

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(FAV_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(state.favorites));
    } catch {
      // Ignore storage quota errors
    }
  }

  function showToast(message, type = "info") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-out");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, 2400);
  }

  function getFilteredResources() {
    const q = state.search.trim().toLowerCase();

    return CLASS_10_RESOURCES.filter((item) => {
      const matchesSubject =
        state.subject === "all" ||
        item.subject.toLowerCase() === state.subject.toLowerCase();

      const matchesFav = !state.onlyFavs || state.favorites.includes(item.id);

      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q);

      return matchesSubject && matchesFav && matchesQuery;
    });
  }

  function renderGrid() {
    const grid =
      document.getElementById("batchGrid") ||
      document.getElementById("resourceGrid") ||
      document.querySelector(".batch-grid") ||
      document.querySelector(".resource-grid");

    if (!grid) return;

    grid.classList.toggle("list-view", state.viewMode === "list");

    const items = getFilteredResources();
    const countEl = document.getElementById("resourceCount");
    if (countEl) {
      countEl.textContent = `${items.length} ${items.length === 1 ? "Item" : "Items"}`;
    }

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📘</div>
          <h3 class="empty-title">Koi Class 10 Resource Nahi Mila</h3>
          <p class="empty-desc">Subject filter ya search keyword badal kar dekhein.</p>
          <button type="button" class="action-btn" id="resetFiltersBtn">Reset Filters</button>
        </div>
      `;

      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.subject = "all";
          state.onlyFavs = false;
          state.search = "";
          const searchInput = document.getElementById("searchInput");
          if (searchInput) searchInput.value = "";
          syncActiveUI();
          renderGrid();
        });
      }
      return;
    }

    grid.innerHTML = items
      .map((item) => {
        const isFav = state.favorites.includes(item.id);
        return `
          <article class="batch-card resource-card" data-id="${item.id}">
            <button
              type="button"
              class="fav-btn ${isFav ? "is-fav" : ""}"
              data-fav-id="${item.id}"
              aria-label="Save to favorites"
              title="${isFav ? "Saved" : "Save"}"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </button>
            <div class="card-body">
              <div class="card-badges">
                <span class="badge badge--cls">${item.badge}</span>
                <span class="badge badge--exam">${item.subject}</span>
              </div>
              <h2 class="card-title">${item.title}</h2>
              <p class="card-desc">${item.desc}</p>
              <a class="action-btn" href="${item.url}" style="margin-top:8px;justify-content:center;">Open</a>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-fav-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.favId;
        const idx = state.favorites.indexOf(id);
        if (idx > -1) {
          state.favorites.splice(idx, 1);
          showToast("Saved list se hata diya gaya", "info");
        } else {
          state.favorites.push(id);
          btn.classList.add("fav-pop");
          showToast("Class 10 Saved mein add ho gaya", "success");
        }
        saveFavorites();
        renderGrid();
      });
    });
  }

  function syncActiveUI() {
    document.querySelectorAll(".ftab").forEach((tab) => {
      const subj = tab.dataset.subject || tab.dataset.filter;
      if (tab.classList.contains("ftab-fav")) {
        tab.classList.toggle("active", state.onlyFavs);
      } else if (subj) {
        tab.classList.toggle("active", !state.onlyFavs && state.subject === subj);
      }
    });

    document.querySelectorAll(".sidebar-nav .nav-item").forEach((nav) => {
      const subj = nav.dataset.subject || nav.dataset.filter;
      if (subj) {
        nav.classList.toggle("active", state.subject === subj);
      }
    });
  }

  function bindEvents() {
    const sidebar = document.getElementById("sidebar");
    const overlay =
      document.getElementById("sidebarOverlay") ||
      document.querySelector(".sidebar-overlay");
    const menuBtn = document.getElementById("menuBtn");

    function closeSidebar() {
      if (sidebar) sidebar.classList.remove("open");
      if (overlay) {
        overlay.classList.remove("open");
        overlay.classList.remove("visible");
      }
    }

    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        if (overlay) {
          overlay.classList.toggle("open");
          overlay.classList.toggle("visible");
        }
      });
    }

    if (overlay) {
      overlay.addEventListener("click", closeSidebar);
    }

    document.querySelectorAll(".ftab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const subj = tab.dataset.subject || tab.dataset.filter;
        if (tab.classList.contains("ftab-fav")) {
          state.onlyFavs = !state.onlyFavs;
        } else if (subj) {
          state.onlyFavs = false;
          state.subject = subj;
        }
        syncActiveUI();
        renderGrid();
      });
    });

    document.querySelectorAll(".sidebar-nav .nav-item").forEach((nav) => {
      nav.addEventListener("click", () => {
        const subj = nav.dataset.subject || nav.dataset.filter;
        if (subj) {
          state.onlyFavs = false;
          state.subject = subj;
          syncActiveUI();
          renderGrid();
          closeSidebar();
        }
      });
    });

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        renderGrid();
      });
    }

    const logoHome = document.getElementById("logoHome");
    if (logoHome) {
      logoHome.addEventListener("click", () => {
        state.subject = "all";
        state.onlyFavs = false;
        state.search = "";
        if (searchInput) searchInput.value = "";
        syncActiveUI();
        renderGrid();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    syncActiveUI();
    renderGrid();
  });
})();
