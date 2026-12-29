(() => {
  "use strict";

  // Editorial images are temporary references. Replace them with approved VELUSH campaign photos.
  const looks = [
    {
      image: "https://images.unsplash.com/photo-1698509423497-e4bd813c89b4?auto=format&fit=crop&w=1400&q=85",
      name: "Everyday Essential",
      category: "THE EVERYDAY EDIT / LOOKBOOK",
      description: "A clean, understated styling direction for the everyday VELUSH wardrobe.",
      price: "To be confirmed",
      fabric: "Product details pending",
      colour: "See editorial image",
      sizes: "Confirm availability"
    },
    {
      image: "https://images.unsplash.com/photo-1643308003721-aa0440f10c9b?auto=format&fit=crop&w=1400&q=85",
      name: "Modern Layer",
      category: "REFINED CASUAL / LOOKBOOK",
      description: "An editorial reference for relaxed silhouettes and considered layering.",
      price: "To be confirmed",
      fabric: "Product details pending",
      colour: "See editorial image",
      sizes: "Confirm availability"
    },
    {
      image: "https://images.unsplash.com/photo-1786534531690-6a63ba2686cf?auto=format&fit=crop&w=1400&q=85",
      name: "The Polo Edit",
      category: "POLO COLLECTION / LOOKBOOK",
      description: "A smart-casual direction inspired by clean lines and everyday comfort.",
      price: "To be confirmed",
      fabric: "Product details pending",
      colour: "See editorial image",
      sizes: "Confirm availability"
    },
    {
      image: "https://images.unsplash.com/photo-1788500304857-256ab412295c?auto=format&fit=crop&w=1400&q=85",
      name: "Relaxed Cubon",
      category: "SMART CASUAL / LOOKBOOK",
      description: "A relaxed styling reference for the VELUSH Cubon shirt collection.",
      price: "To be confirmed",
      fabric: "Product details pending",
      colour: "See editorial image",
      sizes: "Confirm availability"
    },
    {
      image: "https://images.unsplash.com/photo-1788500304864-724658f3e260?auto=format&fit=crop&w=1400&q=85",
      name: "Minimal Statement",
      category: "SIGNATURE STYLE / LOOKBOOK",
      description: "An understated look built around a simple, confident silhouette.",
      price: "To be confirmed",
      fabric: "Product details pending",
      colour: "See editorial image",
      sizes: "Confirm availability"
    }
  ];

  const byId = (id) => document.getElementById(id);
  const elements = {
    heroModel: byId("heroModel"),
    heroImage: byId("heroModelImage"),
    imageFallback: byId("imageFallback"),
    sideModels: byId("sideModels"),
    stage: byId("fashionStage"),
    whatsappOrder: byId("whatsappOrder"),
    previous: byId("previousLook"),
    next: byId("nextLook"),
    footerYear: byId("footerYear")
  };

  const required = ["heroModel", "heroImage", "imageFallback", "sideModels", "stage", "previous", "next"];
  const missing = required.filter((key) => !elements[key]);
  if (missing.length) {
    console.error("VELUSH showroom could not initialize. Missing elements:", missing.join(", "));
    return;
  }

  let currentIndex = 0;
  let pointerStart = null;
  let imageRequestId = 0;

  const paddedIndex = (index) => String(index).padStart(2, "0");
  const normalizedIndex = (index) => ((index % looks.length) + looks.length) % looks.length;

  function thumbnailUrl(source) {
    try {
      const url = new URL(source, document.baseURI);
      url.searchParams.set("w", "360");
      url.searchParams.set("q", "75");
      return url.href;
    } catch (error) {
      return source;
    }
  }

  function updateWhatsapp(look) {
    if (!elements.whatsappOrder) return;
    const message = "Hello VELUSH, I would like to know more about \"" + look.name +
      "\". Please share the confirmed price, sizes and product details.";
    elements.whatsappOrder.href =
      "https://wa.me/8801898880920?text=" + encodeURIComponent(message);
  }

  function renderThumbnails() {
    const fragment = document.createDocumentFragment();

    looks.forEach((look, index) => {
      if (index === currentIndex) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "model-thumb";
      button.setAttribute(
        "aria-label",
        "Show look " + paddedIndex(index + 1) + ": " + look.name
      );
      button.setAttribute("aria-controls", "heroModelImage");

      const image = document.createElement("img");
      image.src = thumbnailUrl(look.image);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      image.width = 360;
      image.height = 480;

      const number = document.createElement("span");
      number.textContent = paddedIndex(index + 1);

      button.append(image, number);
      button.addEventListener("click", () => {
        showLook(index);
        // The selected button is replaced when the remaining thumbnails are rebuilt.
        elements.stage.focus({ preventScroll: true });
      });
      fragment.appendChild(button);
    });

    elements.sideModels.replaceChildren(fragment);
  }

  function updateLookDetails(index) {
    const look = looks[index];
    byId("heroLookNumber").textContent = "LOOK " + paddedIndex(index + 1);
    byId("heroLookName").textContent = look.category.split(" / ")[0];
    byId("currentLook").textContent = paddedIndex(index + 1);
    byId("lookTotal").textContent = paddedIndex(looks.length);
    byId("lookChip").textContent = paddedIndex(index + 1) + " / " + paddedIndex(looks.length);
    byId("productName").textContent = look.name;
    byId("productCategory").textContent = look.category;
    byId("productDescription").textContent = look.description;
    byId("productPrice").textContent = look.price;
    byId("productFabric").textContent = look.fabric;
    byId("productColour").textContent = look.colour;
    byId("productSizes").textContent = look.sizes;

    const announcement = byId("lookAnnouncement");
    if (announcement) {
      announcement.textContent =
        "Showing look " + paddedIndex(index + 1) + " of " + paddedIndex(looks.length) +
        ": " + look.name + ". " + look.description;
    }

    updateWhatsapp(look);
  }

  function showImageFallback() {
    elements.heroImage.hidden = true;
    elements.imageFallback.hidden = false;
    elements.heroModel.classList.remove("is-changing");
    elements.heroModel.setAttribute("aria-busy", "false");
  }

  function showLook(requestedIndex, options = {}) {
    currentIndex = normalizedIndex(Number(requestedIndex) || 0);
    const look = looks[currentIndex];
    const requestId = ++imageRequestId;

    elements.heroModel.classList.add("is-changing");
    elements.heroModel.setAttribute("aria-busy", "true");
    updateLookDetails(currentIndex);
    renderThumbnails();

    if (options.initial) {
      // The first image is already in the HTML with high fetch priority.
      elements.heroImage.alt =
        "Editorial sample photograph for look " + paddedIndex(currentIndex + 1);
      elements.heroImage.hidden = false;
      elements.imageFallback.hidden = true;
      elements.heroModel.classList.remove("is-changing");
      elements.heroModel.setAttribute("aria-busy", "false");
      if (elements.heroImage.complete && !elements.heroImage.naturalWidth) showImageFallback();
      return;
    }

    const preload = new Image();
    preload.decoding = "async";
    preload.onload = () => {
      // Ignore late responses from an earlier selection.
      if (requestId !== imageRequestId) return;

      elements.heroImage.src = preload.src;
      elements.heroImage.alt =
        "Editorial sample photograph for look " + paddedIndex(currentIndex + 1);
      elements.heroImage.hidden = false;
      elements.imageFallback.hidden = true;
      elements.heroModel.classList.remove("is-changing");
      elements.heroModel.setAttribute("aria-busy", "false");
    };
    preload.onerror = () => {
      if (requestId !== imageRequestId) return;
      showImageFallback();
    };
    preload.src = look.image;
  }

  elements.heroImage.addEventListener("error", showImageFallback);
  elements.previous.addEventListener("click", () => showLook(currentIndex - 1));
  elements.next.addEventListener("click", () => showLook(currentIndex + 1));

  // A primary pointer can swipe horizontally while vertical page scrolling remains native.
  elements.stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (event.target.closest("button, a, input, select, textarea")) return;

    pointerStart = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId
    };

    if (elements.stage.setPointerCapture) {
      try {
        elements.stage.setPointerCapture(event.pointerId);
      } catch (error) {
        pointerStart = null;
      }
    }
  });

  elements.stage.addEventListener("pointerup", (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;

    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
      showLook(currentIndex + (deltaX < 0 ? 1 : -1));
    }
  });

  const clearPointer = (event) => {
    if (!pointerStart || (event && event.pointerId !== pointerStart.id)) return;
    pointerStart = null;
  };
  elements.stage.addEventListener("pointercancel", clearPointer);
  elements.stage.addEventListener("lostpointercapture", clearPointer);

  // Arrow keys are scoped to the focused showroom stage, not the entire document.
  elements.stage.addEventListener("keydown", (event) => {
    if (event.target !== elements.stage || event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showLook(currentIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      showLook(currentIndex - 1);
    }
  });

  if (elements.footerYear) {
    elements.footerYear.textContent = String(new Date().getFullYear());
  }

  showLook(0, { initial: true });
})();