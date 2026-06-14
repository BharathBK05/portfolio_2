const revealItems = document.querySelectorAll(".reveal");
const filterButtons = document.querySelectorAll(".filter-chip");
const skillCards = document.querySelectorAll(".skill-card");
const themeToggle = document.querySelector(".theme-toggle");
const themeLabel = document.querySelector(".theme-label");
const root = document.documentElement;
const THEME_STORAGE_KEY = "portfolio-theme";

const setTheme = (theme) => {
  root.setAttribute("data-theme", theme);

  if (themeToggle) {
    const isLight = theme === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
  }

  if (themeLabel) {
    themeLabel.textContent = theme === "light" ? "Dark mode" : "Light mode";
  }
};

const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches
  ? "light"
  : "dark";

setTheme(savedTheme || preferredTheme);

document.addEventListener("pointermove", (event) => {
  document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
  document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
});

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme =
      root.getAttribute("data-theme") === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => observer.observe(item));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((chip) => chip.classList.remove("active"));
    button.classList.add("active");

    skillCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !matches);
    });
  });
});

skillCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    const rotateY = ((offsetX / rect.width) - 0.5) * 10;
    const rotateX = (0.5 - (offsetY / rect.height)) * 10;

    card.style.transform =
      `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
  });
});

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

/* Staggered reveal: cascade items within a shared parent */
const staggerGroups = new Map();
revealItems.forEach((item) => {
  const parent = item.parentElement;
  const index = staggerGroups.get(parent) || 0;
  item.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 80}ms`);
  staggerGroups.set(parent, index + 1);
});

/* Scroll progress bar */
const progressBar = document.querySelector(".scroll-progress");
const updateProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
  if (progressBar) {
    progressBar.style.transform = `scaleX(${Math.min(ratio, 1)})`;
  }
};

/* Back-to-top button */
const toTop = document.querySelector(".to-top");
const updateToTop = () => {
  if (toTop) {
    toTop.classList.toggle("visible", window.scrollY > 600);
  }
};

if (toTop) {
  toTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
}

/* Scroll-spy: highlight the nav link for the section in view */
const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) =>
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${entry.target.id}`
          )
        );
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((section) => spy.observe(section));

window.addEventListener(
  "scroll",
  () => {
    updateProgress();
    updateToTop();
  },
  { passive: true }
);
updateProgress();
updateToTop();

/* Rotating role text in the hero eyebrow */
const rotator = document.querySelector(".rotator");
if (rotator && !prefersReducedMotion) {
  const roles = [
    "Software Engineer",
    "Data Scientist",
    "AI Engineer",
    "Document Intelligence",
    "Healthcare AI",
  ];
  let roleIndex = 0;
  setInterval(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    rotator.classList.add("swap");
    setTimeout(() => {
      rotator.textContent = roles[roleIndex];
      rotator.classList.remove("swap");
    }, 320);
  }, 2600);
}

/* Animated count-up for numeric stats */
const counters = document.querySelectorAll("[data-count]");
const animateCount = (el) => {
  const target = Number(el.dataset.count) || 0;
  const suffix = el.dataset.suffix || "";
  if (prefersReducedMotion) {
    el.textContent = `${target}${suffix}`;
    return;
  }
  const duration = 1200;
  let startTime = null;
  const step = (timestamp) => {
    if (startTime === null) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const countObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.6 }
);
counters.forEach((el) => countObserver.observe(el));

/* Cursor-tracked spotlight on cards */
const spotlightCards = document.querySelectorAll(
  ".glass-card, .skill-card, .feature-panel, .credential-card, .timeline-card"
);
spotlightCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
});

/* Custom cursor with smooth follow + hover grow */
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (cursorDot && cursorRing && finePointer && !prefersReducedMotion) {
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  document.addEventListener("pointermove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    document.body.classList.add("cursor-ready");
  });

  const renderRing = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(renderRing);
  };
  requestAnimationFrame(renderRing);

  const interactive = "a, button, .skill-card, .contact-link, .filter-chip";
  document.querySelectorAll(interactive).forEach((el) => {
    el.addEventListener("pointerenter", () =>
      document.body.classList.add("cursor-hover")
    );
    el.addEventListener("pointerleave", () =>
      document.body.classList.remove("cursor-hover")
    );
  });

  document.addEventListener("pointerleave", () =>
    document.body.classList.remove("cursor-ready")
  );
}
