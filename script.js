document.body.classList.add("js-enabled");

const year = document.querySelector("#year");
if (year) {
  year.textContent = new Date().getFullYear();
}

const revealItems = document.querySelectorAll(".reveal");
const prefersReducedMotion =
  "matchMedia" in window &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 70, 210)}ms`;
    observer.observe(item);
  });
}

document.querySelectorAll(".storyboard-gallery").forEach((gallery) => {
  const featured = gallery.querySelector(".storyboard-featured img");

  gallery.querySelectorAll(".storyboard-thumbnail").forEach((button) => {
    button.addEventListener("click", () => {
      const preview = button.querySelector("img");
      const featuredSrc = featured.getAttribute("src");
      const featuredAlt = featured.alt;
      const featuredLabel = featured.dataset.label;

      featured.setAttribute("src", preview.getAttribute("src"));
      featured.alt = preview.dataset.fullAlt;
      featured.dataset.label = preview.dataset.label;

      preview.setAttribute("src", featuredSrc);
      preview.dataset.fullAlt = featuredAlt;
      preview.dataset.label = featuredLabel;
      button.setAttribute("aria-label", `Show ${preview.dataset.label} as the large image`);
    });
  });
});

document.querySelectorAll(".frame-gallery-toggle").forEach((button) => {
  const frameGrid = document.getElementById(button.getAttribute("aria-controls"));
  if (!frameGrid) {
    return;
  }

  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    frameGrid.classList.toggle("is-expanded", !expanded);
    button.textContent = expanded ? "Expand drawings" : "Shrink drawings";
  });
});

const artworkEmail = "HufftyPuyfftyy@gmail.com";

const createArtworkContact = (className) => {
  const contactLink = document.createElement("a");
  contactLink.className = className;
  contactLink.href = `mailto:${artworkEmail}`;
  contactLink.textContent = artworkEmail;
  contactLink.setAttribute("aria-label", `Email ${artworkEmail}`);
  return contactLink;
};

document.querySelectorAll(".art-grid figure, .animation-project figure").forEach((figure) => {
  if (!figure.querySelector("img")) {
    return;
  }

  figure.classList.add("has-art-contact");
  if (!figure.querySelector(":scope > .art-contact")) {
    figure.append(createArtworkContact("art-contact"));
  }
});

document.querySelectorAll(".storyboard-gallery").forEach((gallery) => {
  if (!gallery.querySelector(":scope > .storyboard-contact")) {
    gallery.append(createArtworkContact("storyboard-contact"));
  }
});

const artworkImages = [...document.querySelectorAll("img")];
let artworkNavigationTimer;

const artworkViewer = document.createElement("dialog");
artworkViewer.className = "art-viewer";
artworkViewer.setAttribute("aria-labelledby", "art-viewer-heading");
artworkViewer.innerHTML = `
  <div class="art-viewer-header">
    <p class="art-viewer-title" id="art-viewer-heading">Artwork preview</p>
    <button class="art-viewer-close" type="button" aria-label="Close artwork preview">×</button>
  </div>
  <div class="art-viewer-stage">
    <button class="art-viewer-nav art-viewer-previous" type="button" aria-label="Previous artwork">‹</button>
    <img class="art-viewer-image" alt="" />
    <button class="art-viewer-nav art-viewer-next" type="button" aria-label="Next artwork">›</button>
  </div>
  <p class="art-viewer-caption" aria-live="polite"></p>
`;

const describeArtwork = (image) =>
  image.dataset.fullAlt ||
  image.alt ||
  image.closest(".category-card")?.querySelector("h3")?.textContent.trim() ||
  "Artwork";

const captionArtwork = (image) =>
  image.closest("figure")?.querySelector("figcaption")?.textContent.trim() ||
  image.dataset.label ||
  image.closest(".category-card")?.querySelector("h3")?.textContent.trim() ||
  describeArtwork(image);

if (artworkImages.length) {
  document.body.append(artworkViewer);

  const viewerImage = artworkViewer.querySelector(".art-viewer-image");
  const viewerCaption = artworkViewer.querySelector(".art-viewer-caption");
  let currentArtwork = 0;

  artworkImages.forEach((image) => {
    image.title ||= "Double-click to view larger";

    if (!image.closest("a, button")) {
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute(
        "aria-label",
        `${describeArtwork(image)}. Double-click or press Enter or Space to view larger.`
      );
    }
  });

  const showArtwork = (index) => {
    currentArtwork = (index + artworkImages.length) % artworkImages.length;
    const image = artworkImages[currentArtwork];

    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = describeArtwork(image);
    viewerCaption.textContent = captionArtwork(image);
  };

  const openArtwork = (image) => {
    const index = artworkImages.indexOf(image);
    if (index < 0) {
      return;
    }

    showArtwork(index);
    artworkViewer.showModal();
  };

  document.addEventListener(
    "click",
    (event) => {
      const image = event.target instanceof Element ? event.target.closest("img") : null;
      const anchor = image?.closest("a[href]");
      if (!anchor) {
        return;
      }

      event.preventDefault();
      clearTimeout(artworkNavigationTimer);

      if (event.detail === 1) {
        const href = anchor.href;
        artworkNavigationTimer = window.setTimeout(() => {
          window.location.assign(href);
        }, 280);
      }
    },
    true
  );

  document.addEventListener("dblclick", (event) => {
    const image = event.target instanceof HTMLImageElement ? event.target : null;
    if (!image || !artworkImages.includes(image)) {
      return;
    }

    event.preventDefault();
    clearTimeout(artworkNavigationTimer);
    openArtwork(image);
  });

  artworkImages.forEach((image) => {
    if (image.closest("a, button")) {
      return;
    }

    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openArtwork(image);
      }
    });
  });

  artworkViewer.querySelector(".art-viewer-previous").addEventListener("click", () => {
    showArtwork(currentArtwork - 1);
  });
  artworkViewer.querySelector(".art-viewer-next").addEventListener("click", () => {
    showArtwork(currentArtwork + 1);
  });
  artworkViewer.querySelector(".art-viewer-close").addEventListener("click", () => {
    artworkViewer.close();
  });
  artworkViewer.addEventListener("click", (event) => {
    if (event.target === artworkViewer) {
      artworkViewer.close();
    }
  });
  artworkViewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showArtwork(currentArtwork - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showArtwork(currentArtwork + 1);
    }
  });
}
