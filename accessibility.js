const accessibilityToggle = document.querySelector(".accessibility-toggle");
const accessibilityMenu = document.querySelector(".accessibility-menu");

if (accessibilityToggle && accessibilityMenu) {
  const root = document.documentElement;
  const closeButton = accessibilityMenu.querySelector("[data-a11y-close]");
  const actionButtons = accessibilityMenu.querySelectorAll("[data-a11y-action]");
  const storageKey = "listening-space-accessibility";
  const classByAction = {
    contrast: "a11y-high-contrast",
    grayscale: "a11y-grayscale",
    links: "a11y-highlight-links",
    "readable-font": "a11y-readable-font",
  };

  const loadSettings = () => {
    const stored = localStorage.getItem(storageKey);

    if (!stored) {
      return { fontSize: 0, contrast: false, grayscale: false, links: false, readableFont: false };
    }

    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error("Unable to read accessibility settings:", error);
      return { fontSize: 0, contrast: false, grayscale: false, links: false, readableFont: false };
    }
  };

  let settings = loadSettings();

  const saveSettings = () => {
    localStorage.setItem(storageKey, JSON.stringify(settings));
  };

  const applySettings = () => {
    root.classList.toggle("a11y-font-large", settings.fontSize === 1);
    root.classList.toggle("a11y-font-xlarge", settings.fontSize === 2);
    root.classList.toggle("a11y-high-contrast", settings.contrast);
    root.classList.toggle("a11y-grayscale", settings.grayscale);
    root.classList.toggle("a11y-highlight-links", settings.links);
    root.classList.toggle("a11y-readable-font", settings.readableFont);

    actionButtons.forEach((button) => {
      const action = button.dataset.a11yAction;
      let isPressed = false;

      if (action === "font-increase") {
        isPressed = settings.fontSize > 0;
      } else if (action === "readable-font") {
        isPressed = settings.readableFont;
      } else if (classByAction[action]) {
        isPressed = settings[action];
      }

      if (action !== "reset") {
        button.setAttribute("aria-pressed", isPressed);
      }
    });
  };

  const setMenuOpen = (isOpen) => {
    accessibilityMenu.hidden = !isOpen;
    accessibilityToggle.setAttribute("aria-expanded", isOpen);

    if (isOpen) {
      closeButton.focus();
    } else {
      accessibilityToggle.focus();
    }
  };

  accessibilityToggle.addEventListener("click", () => {
    setMenuOpen(accessibilityMenu.hidden);
  });

  closeButton.addEventListener("click", () => setMenuOpen(false));

  actionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.a11yAction;

      if (action === "font-increase") {
        settings.fontSize = (settings.fontSize + 1) % 3;
      } else if (action === "readable-font") {
        settings.readableFont = !settings.readableFont;
      } else if (action === "reset") {
        settings = {
          fontSize: 0,
          contrast: false,
          grayscale: false,
          links: false,
          readableFont: false,
        };
      } else if (classByAction[action]) {
        settings[action] = !settings[action];
      }

      applySettings();
      saveSettings();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !accessibilityMenu.hidden) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (
      !accessibilityMenu.hidden &&
      !accessibilityMenu.contains(event.target) &&
      !accessibilityToggle.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  applySettings();
}
