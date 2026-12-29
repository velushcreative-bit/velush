(() => {
  "use strict";

  // Editorial images are temporary references. Replace them with VELUSH campaign photos.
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

  const heroModel = document.getElementById("heroModel");
  const heroImage = document.getElementById("heroModelImage");
  const sideModels = document.getElementById("sideModels");
  const stage = document.getElementById("fashionStage");
  const whatsappOrder = document.getElementById("whatsappOrder");
  let currentIndex = 0;
  let pointerStart = null;

  const byId = (id) => document.getElementById(id);

  function updateWhatsapp(look) {
    const message = `Hello VELUSH, I would like to know more about "${look.name}". Please share the confirmed price, sizes and product details.`;
    whatsappOrder.href = "https://wa.me/8801898880920?text=" + encodeURIComponent(message);
  }

  function renderThumbnails() {
    sideModels.innerHTML = "";
    looks.forEach((look, index) => {
      if (index === currentIndex) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "model-thumb";
      button.setAttribute("aria-label", `Show look ${String(index + 1).padStart(2, "0")}`);
      button.innerHTML = `
        <img src="${look.image.replace("w=1400", "w=360")}" alt="" loading="lazy">
        <span>${String(index + 1).padStart(2, "0")}</span>
      `;
      button.addEventListener("click", () => showLook(index));
      sideModels.appendChild(button);
    });
  }

  function showLook(index) {
    currentIndex = (index + looks.length) % looks.length;
    const look = looks[currentIndex];

    heroModel.classList.add("is-changing");
    const nextImage = new Image();
    nextImage.onload = () => {
      heroImage.src = look.image;
      heroImage.alt = `Editorial sample photograph for look ${String(currentIndex + 1).padStart(2, "0")}`;
      heroModel.classList.remove("is-changing");
    };
    nextImage.onerror = () => {
      heroModel.classList.remove("is-changing");
      heroImage.alt = "Editorial sample image could not be loaded";
    };
    nextImage.src = look.image;

    byId("heroLookNumber").textContent = `LOOK ${String(currentIndex + 1).padStart(2, "0")}`;
    byId("heroLookName").textContent = look.category.split(" / ")[0];
    byId("currentLook").textContent = String(currentIndex + 1).padStart(2, "0");
    byId("lookChip").textContent = `${String(currentIndex + 1).padStart(2, "0")} / 05`;
    byId("productName").textContent = look.name;
    byId("productCategory").textContent = look.category;
    byId("productDescription").textContent = look.description;
    byId("productPrice").textContent = look.price;
    byId("productFabric").textContent = look.fabric;
    byId("productColour").textContent = look.colour;
    byId("productSizes").textContent = look.sizes;
    updateWhatsapp(look);
    renderThumbnails();
  }

  byId("previousLook").addEventListener("click", () => showLook(currentIndex - 1));
  byId("nextLook").addEventListener("click", () => showLook(currentIndex + 1));

  // Horizontal drag works with a mouse or touch. Vertical page scrolling remains available.
  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button, a")) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
  });

  stage.addEventListener("pointerup", (event) => {
    if (!pointerStart) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
      showLook(currentIndex + (deltaX < 0 ? 1 : -1));
    }
    pointerStart = null;
  });

  stage.addEventListener("pointercancel", () => { pointerStart = null; });
  stage.addEventListener("lostpointercapture", () => { pointerStart = null; });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") showLook(currentIndex + 1);
    if (event.key === "ArrowLeft") showLook(currentIndex - 1);
  });

  byId("footerYear").textContent = String(new Date().getFullYear());
  showLook(0);
})();
