(function () {
  "use strict";

  const icon = (name) => {
    const icons = {
      menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>',
      close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>',
      route: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18c-2.3 0-3.5-1.2-3.5-3s1.2-3 3.5-3h12c2.3 0 3.5-1.2 3.5-3S20.3 6 18 6H8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path><circle cx="6" cy="18" r="2.1" fill="none" stroke="currentColor" stroke-width="1.8"></circle><circle cx="6" cy="6" r="2.1" fill="none" stroke="currentColor" stroke-width="1.8"></circle></svg>',
      paper: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"></path><path d="M14 3.5v4h4M9 12h6M9 15.5h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path></svg>',
      code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M14 5l-4 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
      data: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3" fill="none" stroke="currentColor" stroke-width="1.7"></ellipse><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" fill="none" stroke="currentColor" stroke-width="1.7"></path></svg>',
      arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M15 7l5 5-5 5M9 7l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
      copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="1.7"></path></svg>',
      check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
    };
    return icons[name] || "";
  };

  const routeArt = `
    <svg class="map-route-art" viewBox="0 0 1600 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path class="route-path base" d="M-90 655 C160 530 260 720 468 566 S760 442 890 548 S1120 670 1248 475 S1420 244 1690 362"></path>
      <path class="route-path primary" d="M-90 655 C160 530 260 720 468 566 S760 442 890 548 S1120 670 1248 475 S1420 244 1690 362"></path>
      <path class="route-path secondary" d="M286 -40 C302 178 432 245 600 246 S821 136 980 205 S1138 354 1298 312 S1492 137 1660 174"></path>
      <circle class="route-node teal" cx="203" cy="597" r="9"></circle>
      <circle class="route-node coral" cx="468" cy="566" r="10"></circle>
      <circle class="route-node lime" cx="890" cy="548" r="9"></circle>
      <circle class="route-node teal" cx="1248" cy="475" r="10"></circle>
      <circle class="route-node lime" cx="600" cy="246" r="8"></circle>
      <circle class="route-node teal" cx="980" cy="205" r="8"></circle>
      <circle class="route-node coral" cx="1298" cy="312" r="9"></circle>
    </svg>`;

  const navItems = [
    ["Overview", "#overview"],
    ["Abstract", "#abstract"],
    ["Route planning", "#route-planning"],
    ["QA", "#qa-leaderboard"],
    ["BibTeX", "#BibTeX"]
  ];

  function enhanceNavigation() {
    const nav = document.querySelector(".navbar");
    if (!nav) return;

    nav.innerHTML = `
      <div class="nav-shell">
        <a class="maptab-brand" href="#top" aria-label="MapTab home">
          <span class="maptab-brand-mark">${icon("route")}</span>
          <span>MapTab<small>Benchmark atlas</small></span>
        </a>
        <button class="nav-menu-button" type="button" aria-label="Open navigation" aria-expanded="false">${icon("menu")}</button>
        <div class="nav-links">${navItems.map(([label, href]) => `<a href="${href}">${label}</a>`).join("")}</div>
      </div>`;

    const button = nav.querySelector(".nav-menu-button");
    const links = nav.querySelector(".nav-links");
    const closeMenu = () => {
      links.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Open navigation");
      button.innerHTML = icon("menu");
    };

    button.addEventListener("click", () => {
      const willOpen = !links.classList.contains("is-open");
      links.classList.toggle("is-open", willOpen);
      button.setAttribute("aria-expanded", String(willOpen));
      button.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
      button.innerHTML = icon(willOpen ? "close" : "menu");
    });

    links.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target)) closeMenu();
    });

    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function enhanceHero() {
    const hero = document.querySelector(".maptab-hero");
    const title = hero && hero.querySelector(".publication-title");
    const links = hero && hero.querySelector(".maptab-link-row");
    if (!hero || !title || !links) return;

    hero.id = "top";
    hero.insertAdjacentHTML("afterbegin", routeArt);
    title.insertAdjacentHTML("beforebegin", '<div class="hero-kicker">Multimodal reasoning benchmark</div>');

    const metrics = document.createElement("div");
    metrics.className = "hero-metrics";
    metrics.setAttribute("aria-label", "Benchmark statistics");
    metrics.innerHTML = `
      <div class="hero-metric"><strong>328</strong><span>Map images</span></div>
      <div class="hero-metric"><strong>196,800</strong><span>Route queries</span></div>
      <div class="hero-metric"><strong>3,936</strong><span>QA queries</span></div>
      <div class="hero-metric"><strong>4</strong><span>Planning criteria</span></div>`;
    links.insertAdjacentElement("afterend", metrics);

    const iconMap = { ArXiv: "paper", Code: "code", Dataset: "data" };
    links.querySelectorAll(".maptab-pill").forEach((link) => {
      const label = link.textContent.trim();
      link.insertAdjacentHTML("afterbegin", icon(iconMap[label]));
    });
  }

  function enhanceOverview() {
    const teaser = document.querySelector(".maptab-teaser");
    const column = teaser && teaser.querySelector(".maptab-reading-col");
    if (!teaser || !column) return;
    teaser.id = "overview";
    column.insertAdjacentHTML("afterbegin", `
      <div class="overview-toolbar">
        <span class="overview-label">Benchmark overview</span>
        <span class="overview-key" aria-label="Scenario color key">
          <span><i></i>MetroMap</span>
          <span><i></i>TravelMap</span>
        </span>
      </div>`);
  }

  function sectionKicker(section, label) {
    const heading = section && section.querySelector("h2");
    if (!heading) return;
    heading.insertAdjacentHTML("beforebegin", `<div class="section-kicker">${label}</div>`);
  }

  function enhanceAbstract() {
    const section = document.querySelector(".maptab-abstract");
    const container = section && section.querySelector(".container");
    const heading = section && section.querySelector("h2");
    if (!section || !container || !heading) return;
    section.id = "abstract";
    const headingGroup = document.createElement("div");
    headingGroup.className = "abstract-heading";
    headingGroup.innerHTML = `<div class="section-kicker">Research brief</div>`;
    headingGroup.appendChild(heading);
    container.insertBefore(headingGroup, container.firstChild);
  }

  function enhanceLeaderboards() {
    const sections = Array.from(document.querySelectorAll(".maptab-lb-section"));
    const configs = [
      {
        id: "route-planning",
        kicker: "Benchmark 01",
        note: "Exact, partial, and difficulty-aware route scores across five evidence settings.",
        chips: ["EMA · exact", "PMA · partial", "DS · difficulty"]
      },
      {
        id: "qa-leaderboard",
        kicker: "Benchmark 02",
        note: "Global perception, local perception, and spatial relationship reasoning.",
        chips: ["GP · global", "LP · local", "SR · spatial"]
      }
    ];

    sections.forEach((section, index) => {
      const config = configs[index];
      const shell = section.querySelector(".maptab-lb-shell");
      const heading = shell && shell.querySelector("h2");
      const caption = shell && shell.querySelector(".lb-caption");
      const wrap = shell && shell.querySelector(".lb-wrap");
      if (!config || !shell || !heading || !caption || !wrap) return;

      section.id = config.id;
      const header = document.createElement("div");
      header.className = "leaderboard-header";
      const headingGroup = document.createElement("div");
      headingGroup.className = "leaderboard-heading";
      headingGroup.innerHTML = `<div class="section-kicker">${config.kicker}</div><p>${config.note}</p>`;
      headingGroup.insertBefore(heading, headingGroup.querySelector("p"));
      header.append(headingGroup, caption);
      shell.insertBefore(header, wrap);

      const toolbar = document.createElement("div");
      toolbar.className = "table-toolbar";
      toolbar.innerHTML = `
        <div class="table-legend">${config.chips.map((chip) => `<span class="table-chip">${chip}</span>`).join("")}</div>
        <span class="table-scroll-hint">${icon("arrow")} Scroll to compare modalities</span>`;
      shell.insertBefore(toolbar, wrap);
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", `${heading.textContent.trim()} table, scroll horizontally and vertically`);
    });
  }

  function enhanceBibTeX() {
    const section = document.querySelector(".maptab-bib");
    const heading = section && section.querySelector("h2");
    const code = section && section.querySelector("pre code");
    if (!section || !heading || !code) return;

    const header = document.createElement("div");
    header.className = "bib-header";
    const headingGroup = document.createElement("div");
    headingGroup.innerHTML = '<div class="section-kicker">Reference</div>';
    headingGroup.appendChild(heading);

    const button = document.createElement("button");
    button.className = "bib-copy";
    button.type = "button";
    button.innerHTML = `${icon("copy")}<span>Copy citation</span>`;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.innerHTML = `${icon("check")}<span>Citation copied</span>`;
        window.setTimeout(() => {
          button.innerHTML = `${icon("copy")}<span>Copy citation</span>`;
        }, 1800);
      } catch (error) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.querySelector("span").textContent = "Citation selected";
      }
    });

    header.append(headingGroup, button);
    section.querySelector(".maptab-wide-shell").insertBefore(header, section.querySelector("pre"));
  }

  function addFooter() {
    const footer = document.createElement("footer");
    footer.className = "maptab-footer";
    footer.innerHTML = `
      <div class="maptab-footer-inner">
        <span><strong>MapTab</strong> · A diagnostic benchmark for multimodal route reasoning.</span>
        <span><a href="#top">Back to top</a></span>
      </div>`;
    document.body.appendChild(footer);
  }

  function addActiveNavigation() {
    const sections = ["overview", "abstract", "route-planning", "qa-leaderboard", "BibTeX"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`);
      });
    }, { rootMargin: "-18% 0px -68%", threshold: [0, 0.1, 0.35] });
    sections.forEach((section) => observer.observe(section));
  }

  function addRevealRhythm() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(".maptab-reading-col, .maptab-abstract .container, .leaderboard-header, .table-toolbar, .lb-wrap, .maptab-bib .maptab-wide-shell");
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }

    targets.forEach((target) => target.classList.add("reveal-ready"));
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -5%" });
    targets.forEach((target) => observer.observe(target));
  }

  function initialize() {
    document.body.dataset.screenLabel = "MapTab Leaderboard";
    document.body.insertAdjacentHTML("afterbegin", '<a class="skip-link" href="#overview">Skip to content</a>');
    enhanceNavigation();
    enhanceHero();
    enhanceOverview();
    enhanceAbstract();
    enhanceLeaderboards();
    enhanceBibTeX();
    addFooter();
    addActiveNavigation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
