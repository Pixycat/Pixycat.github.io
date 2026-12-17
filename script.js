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

const artworkEmail = "HufftyPuyfftyy@gmail.com";

const createArtworkContact = (className) => {
  const contactLink = document.createElement("a");
  contactLink.className = className;
  contactLink.href = `mailto:${artworkEmail}`;
  contactLink.textContent = artworkEmail;
  contactLink.setAttribute("aria-label", `Email ${artworkEmail}`);
  return contactLink;
};

document.querySelectorAll(".art-grid figure").forEach((figure) => {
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

const artworkViewer = document.querySelector("#art-viewer");

if (artworkViewer) {
  const artwork = [...document.querySelectorAll(".art-grid figure img")].map((image) => {
    const figure = image.closest("figure");
    const caption = figure.querySelector("figcaption")?.textContent.trim() || image.alt;

    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute(
      "aria-label",
      `${image.alt}. Double-click or press Enter or Space to view larger.`
    );
    image.title = "Double-click or press Enter to view larger";

    return { image, caption };
  });
  const viewerImage = artworkViewer.querySelector(".art-viewer-image");
  const viewerCaption = artworkViewer.querySelector(".art-viewer-caption");
  const closeButton = artworkViewer.querySelector(".art-viewer-close");
  let currentArtwork = 0;

  const showArtwork = (index) => {
    currentArtwork = (index + artwork.length) % artwork.length;
    const current = artwork[currentArtwork];

    viewerImage.src = current.image.currentSrc || current.image.src;
    viewerImage.alt = current.image.alt;
    viewerCaption.textContent = current.caption;
  };

  artwork.forEach((item, index) => {
    item.image.addEventListener("dblclick", (event) => {
      event.preventDefault();
      showArtwork(index);
      artworkViewer.showModal();
    });

    item.image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showArtwork(index);
        artworkViewer.showModal();
      }
    });
  });

  artworkViewer.querySelector(".art-viewer-previous").addEventListener("click", () => {
    showArtwork(currentArtwork - 1);
  });
  artworkViewer.querySelector(".art-viewer-next").addEventListener("click", () => {
    showArtwork(currentArtwork + 1);
  });
  closeButton.addEventListener("click", () => artworkViewer.close());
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
