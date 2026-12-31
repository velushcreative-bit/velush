(() => {
  "use strict";

  const products = [
    {
      name: "One Piece Graphic T-shirt",
      category: "GRAPHIC T-SHIRT / 01",
      type: "GRAPHIC T-SHIRT",
      description: "White crewneck T-shirt with a graphic chest print.",
      colour: "Off-white / White",
      image: "assets/images/showroom/models/one-piece-model.webp",
      alt: "VELUSH white graphic T-shirt with One Piece chest artwork"
    },
    {
      name: "Essential Beige T-shirt",
      category: "CREWNECK T-SHIRT / 02",
      type: "ESSENTIAL T-SHIRT",
      description: "Minimal crewneck T-shirt in a soft light-beige shade.",
      colour: "Light Beige",
      image: "assets/images/showroom/models/beige-tee-model.webp",
      alt: "VELUSH light beige crewneck T-shirt"
    },
    {
      name: "White Cubon Shirt",
      category: "CUBON SHIRT / 03",
      type: "CUBON SHIRT",
      description: "Relaxed short-sleeve button-front Cubon shirt in white.",
      colour: "White",
      image: "assets/images/showroom/models/cubon-shirt-model.webp",
      alt: "VELUSH white short-sleeve Cubon shirt"
    },
    {
      name: "Ivory Ribbed Polo",
      category: "RIBBED POLO / 04",
      type: "RIBBED POLO",
      description: "Textured ivory polo with a contrasting taupe collar.",
      colour: "Ivory / Taupe",
      image: "assets/images/showroom/models/ribbed-polo-model.webp",
      alt: "VELUSH ivory ribbed polo T-shirt with taupe collar"
    }
  ];

  const stage = document.getElementById("velushProductStage");
  const featured = document.getElementById("showroomFeaturedProduct");
  const image = document.getElementById("showroomFeaturedImage");
  const rail = document.getElementById("showroomProductRail");
  const orderLink = document.getElementById("showroomOrderLink");
  if (!stage || !featured || !image || !rail || !orderLink) return;

  let activeIndex = 0;
  let selectedSize = "L";
  let pointerStart = null;

  const get = (id) => document.getElementById(id);

  function updateOrderLink() {
    const product = products[activeIndex];
    const text = `Hello VELUSH, I would like to order ${product.name}. Price: ৳550. Colour: ${product.colour}. Size: ${selectedSize}. Please confirm availability.`;
    orderLink.href = "https://wa.me/8801898880920?text=" + encodeURIComponent(text);
  }

  function showProduct(index) {
    activeIndex = (index + products.length) % products.length;
    const product = products[activeIndex];

    featured.classList.add("is-changing");
    const nextImage = new Image();
    nextImage.onload = () => {
      image.src = product.image;
      image.alt = product.alt;
      featured.classList.remove("is-changing");
    };
    nextImage.onerror = () => {
      featured.classList.remove("is-changing");
    };
    nextImage.src = product.image;

    get("showroomLookNumber").textContent = "LOOK " + String(activeIndex + 1).padStart(2, "0");
    get("showroomLookType").textContent = product.type;
    get("showroomProductIndex").textContent = String(activeIndex + 1).padStart(2, "0") + " / 04";
    get("showroomProductCategory").textContent = product.category;
    get("showroomProductName").textContent = product.name;
    get("showroomProductDescription").textContent = product.description;
    get("showroomProductPrice").textContent = "৳550";
    get("showroomProductColour").textContent = product.colour;
    get("showroomAvailableSizes").textContent = "L / XL";

    rail.querySelectorAll(".showroom-thumb").forEach((button) => {
      const active = Number(button.dataset.productIndex) === activeIndex;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    updateOrderLink();
  }

  rail.querySelectorAll(".showroom-thumb").forEach((button) => {
    button.addEventListener("click", () => showProduct(Number(button.dataset.productIndex)));
  });

  get("showroomPrevious").addEventListener("click", () => showProduct(activeIndex - 1));
  get("showroomNext").addEventListener("click", () => showProduct(activeIndex + 1));

  document.querySelectorAll(".showroom-size-options button").forEach((button) => {
    button.addEventListener("click", () => {
      selectedSize = button.dataset.size;
      document.querySelectorAll(".showroom-size-options button").forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      updateOrderLink();
    });
  });

  // Horizontal pointer gestures change the selected product; vertical page scrolling stays native.
  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button, a")) return;
    pointerStart = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener("pointerup", (event) => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      showProduct(activeIndex + (dx < 0 ? 1 : -1));
    }
    pointerStart = null;
  });
  stage.addEventListener("pointercancel", () => { pointerStart = null; });

  // Gentle desktop depth effect for the featured product.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    stage.addEventListener("pointermove", (event) => {
      if (event.target.closest("button")) return;
      const bounds = stage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      featured.style.transform = `translateZ(32px) rotateY(${(-4 + x * 7).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg)`;
    });
    stage.addEventListener("pointerleave", () => {
      featured.style.removeProperty("transform");
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") showProduct(activeIndex + 1);
    if (event.key === "ArrowLeft") showProduct(activeIndex - 1);
  });

  showProduct(0);
})();
