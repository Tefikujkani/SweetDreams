const cakes = [
  {
    id: 1,
    name: "Strawberry Dream",
    price: "$45",
    description: "Fresh strawberries with vanilla cream",
    image:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=400&fit=crop",
    category: "fruit",
  },

  {
    id: 2,
    name: "Chocolate Delight",
    price: "$50",
    description: "Rich chocolate with chocolate ganache",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=400&fit=crop",
    category: "chocolate",
  },

  {
    id: 3,
    name: "Vanilla Paradise",
    price: "$40",
    description: "Classic vanilla with buttercream frosting",
    image:
      "https://images.unsplash.com/photo-1587668178277-295251f900ce?w=400&h=400&fit=crop",
    category: "vanilla",
  },

  {
    id: 4,
    name: "Red Velvet Magic",
    price: "$55",
    description: "Luxurious red velvet with cream cheese",
    image:
      "https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?w=400&h=400&fit=crop",
    category: "special",
  },

  {
    id: 5,
    name: "Lemon Zest",
    price: "$42",
    description: "Tangy lemon with sweet lemon glaze",
    image:
      "https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=400&h=400&fit=crop",
    category: "fruit",
  },

  {
    id: 6,
    name: "Rainbow Celebration",
    price: "$60",
    description: "Colorful layers with vanilla frosting",
    image:
      "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop",
    category: "special",
  },
];

let currentIndex = 0;
let isDragging = false;
let startPos = 0;
let currentTranslate = 0;
let prevTranslate = 0;
let animationID = 0;
let cardsPerView = 1;

document.addEventListener("DOMContentLoaded", function () {
  loadCakes();
  setupMobileMenu();
  setupScrollToTop();
  setupSmoothScroll();
  setupContactForm();
  setupAnimations();
  updateCardsPerView();
  window.addEventListener("resize", updateCardsPerView);
});

function updateCardsPerView() {
  const oldCardsPerView = cardsPerView;

  if (window.innerWidth >= 1024) {
    cardsPerView = 3;
  } else if (window.innerWidth >= 768) {
    cardsPerView = 2;
  } else {
    cardsPerView = 1;
  }

  if (oldCardsPerView !== cardsPerView) {
    const carouselDots = document.getElementById("carouselDots");
    const totalSlides = Math.ceil(cakes.length / cardsPerView);
    if (carouselDots) {
      carouselDots.innerHTML = Array.from(
        { length: totalSlides },
        (_, i) => `
                <button class="carousel-dot ${i === currentIndex ? "active" : ""}" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>
            `,
      ).join("");
      setupCarouselControls();
    }
    currentIndex = 0;
  }

  updateCarousel();
}

function loadCakes() {
  const carouselTrack = document.getElementById("carouselTrack");
  const carouselDots = document.getElementById("carouselDots");
  if (!carouselTrack) return;

  carouselTrack.innerHTML = cakes
    .map(
      (cake) => `
        <div class="carousel-card">
            <div class="card-hover bg-white rounded-2xl shadow-lg overflow-hidden h-full">
                <div class="relative h-64 overflow-hidden">
                    <img src="${cake.image}" 
                         alt="${cake.name}" 
                         class="w-full h-full object-cover transition-transform duration-300 hover:scale-110">
                    <div class="absolute top-4 right-4 price-badge text-white px-4 py-2 rounded-full text-sm font-bold">
                        💰 ${cake.price}
                    </div>
                    <div class="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                        <span class="text-pink-500 text-xs font-semibold">✨ New</span>
                    </div>
                </div>
                <div class="p-6">
                    <h3 class="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                        <span>${cake.name}</span>
                        <span class="text-pink-400 text-lg">💖</span>
                    </h3>
                    <p class="text-gray-600 mb-4">${cake.description}</p>
                    <button class="btn-pink text-white px-6 py-2 rounded-full font-semibold w-full add-to-cart relative overflow-hidden" 
                            data-cake-id="${cake.id}">
                        <span class="relative z-10">
                            <i class="fas fa-shopping-cart mr-2"></i>Add to Cart 🛒
                        </span>
                    </button>
                </div>
            </div>
        </div>
    `,
    )
    .join("");

  setTimeout(() => {
    updateCardsPerView();
    const totalSlides = Math.ceil(cakes.length / cardsPerView);
    if (carouselDots) {
      carouselDots.innerHTML = Array.from(
        { length: totalSlides },
        (_, i) => `
                <button class="carousel-dot ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>
            `,
      ).join("");
    }

    document.querySelectorAll(".add-to-cart").forEach((button) => {
      button.addEventListener("click", function (e) {
        e.stopPropagation();
        const cakeId = parseInt(this.getAttribute("data-cake-id"));
        addToCart(cakeId);
      });
    });

    setupCarouselControls();
    setupSwipe();
    updateCarousel();
  }, 100);
}

function setupCarouselControls() {
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dots = document.querySelectorAll(".carousel-dot");

  if (prevBtn) {
    prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => goToSlide(index));
  });
}

function goToSlide(index) {
  const totalSlides = Math.ceil(cakes.length / cardsPerView);

  if (index < 0) {
    currentIndex = totalSlides - 1;
  } else if (index >= totalSlides) {
    currentIndex = 0;
  } else {
    currentIndex = index;
  }

  updateCarousel();
}

function updateCarousel() {
  const carouselTrack = document.getElementById("carouselTrack");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dots = document.querySelectorAll(".carousel-dot");

  if (!carouselTrack) return;

  const cardWidth = carouselTrack.offsetWidth / cardsPerView;
  const translateX = -currentIndex * cardWidth * cardsPerView;

  carouselTrack.style.transform = `translateX(${translateX}px)`;
  prevTranslate = translateX;
  currentTranslate = translateX;

  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === currentIndex);
  });

  const totalSlides = Math.ceil(cakes.length / cardsPerView);
  if (prevBtn) prevBtn.disabled = totalSlides <= 1;
  if (nextBtn) nextBtn.disabled = totalSlides <= 1;
}

function setupSwipe() {
  const carouselTrack = document.getElementById("carouselTrack");
  if (!carouselTrack) return;

  carouselTrack.addEventListener("touchstart", touchStart);
  carouselTrack.addEventListener("touchmove", touchMove);
  carouselTrack.addEventListener("touchend", touchEnd);

  carouselTrack.addEventListener("mousedown", touchStart);
  carouselTrack.addEventListener("mousemove", touchMove);
  carouselTrack.addEventListener("mouseup", touchEnd);
  carouselTrack.addEventListener("mouseleave", touchEnd);

  carouselTrack.addEventListener("dragstart", (e) => e.preventDefault());
}

function getPositionX(event) {
  return event.type.includes("mouse")
    ? event.clientX
    : event.touches[0].clientX;
}

function touchStart(event) {
  if (event.type === "mousedown" && event.button !== 0) return;

  if (event.target.closest("button") || event.target.closest("a")) {
    return;
  }

  isDragging = true;
  startPos = getPositionX(event);
  const carouselTrack = document.getElementById("carouselTrack");
  if (carouselTrack) {
    carouselTrack.classList.add("dragging");
    animationID = requestAnimationFrame(animation);
  }
}

function touchMove(event) {
  if (!isDragging) return;
  const currentPosition = getPositionX(event);
  const moved = currentPosition - startPos;

  const cardWidth =
    document.getElementById("carouselTrack")?.offsetWidth / cardsPerView || 0;
  currentTranslate = prevTranslate + moved;

  const maxTranslate = 0;
  const minTranslate =
    -(Math.ceil(cakes.length / cardsPerView) - 1) * cardWidth * cardsPerView;

  if (currentTranslate > maxTranslate) {
    currentTranslate = maxTranslate;
  } else if (currentTranslate < minTranslate) {
    currentTranslate = minTranslate;
  }
}

function touchEnd() {
  if (!isDragging) return;

  isDragging = false;
  cancelAnimationFrame(animationID);

  const carouselTrack = document.getElementById("carouselTrack");
  if (carouselTrack) {
    carouselTrack.classList.remove("dragging");
  }

  const cardWidth = carouselTrack?.offsetWidth / cardsPerView || 0;
  const movedBy = currentTranslate - prevTranslate;

  if (Math.abs(movedBy) > cardWidth * 0.3) {
    if (movedBy > 0) {
      goToSlide(currentIndex - 1);
    } else {
      goToSlide(currentIndex + 1);
    }
  } else {
    updateCarousel();
  }

  prevTranslate = currentTranslate;
}

function animation() {
  const carouselTrack = document.getElementById("carouselTrack");
  if (carouselTrack && isDragging) {
    carouselTrack.style.transform = `translateX(${currentTranslate}px)`;
    animationID = requestAnimationFrame(animation);
  }
}

function addToCart(cakeId) {
  const cake = cakes.find((c) => c.id === cakeId);
  if (!cake) return;

  // Parse price (handles "$45" or 45 format)
  const price = typeof cake.price === "string"
    ? parseFloat(cake.price.replace(/[$,]/g, "")) || 0
    : parseFloat(cake.price) || 0;

  // Save to localStorage so cart.html can display it
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push({
    name: cake.name,
    price: price,
    image: cake.image,
    quantity: 1,
  });
  localStorage.setItem("cart", JSON.stringify(cart));

  showNotification(`${cake.name} added to cart! 🎂`);

  // Update cart count badge
  if (typeof updateCartCount === "function") {
    updateCartCount();
  }

  const button = document.querySelector(`[data-cake-id="${cakeId}"]`);
  if (button) {
    button.innerHTML = '<i class="fas fa-check mr-2"></i>Added!';
    button.classList.add("bg-green-500");
    button.classList.remove("btn-pink");

    setTimeout(() => {
      button.innerHTML =
        '<span class="relative z-10"><i class="fas fa-shopping-cart mr-2"></i>Add to Cart 🛒</span>';
      button.classList.remove("bg-green-500");
      button.classList.add("btn-pink");
    }, 2000);
  }
}

function showNotification(message) {
  const existing = document.querySelector(".notification");
  if (existing) existing.remove();

  const notification = document.createElement("div");
  notification.className =
    "notification fixed top-24 right-6 bg-pink-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300";
  notification.innerHTML = `
        <div class="flex items-center space-x-3">
            <i class="fas fa-check-circle text-2xl"></i>
            <span class="font-semibold">${message}</span>
        </div>
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.classList.remove("translate-x-full");
  }, 100);

  setTimeout(() => {
    notification.classList.add("translate-x-full");
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function setupMobileMenu() {
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      mobileMenu.classList.toggle("hidden");
      const icon = menuBtn.querySelector("i");
      if (mobileMenu.classList.contains("hidden")) {
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
      } else {
        icon.classList.remove("fa-bars");
        icon.classList.add("fa-times");
      }
    });
  }
}

function setupScrollToTop() {
  const scrollTopBtn = document.getElementById("scrollTop");

  if (scrollTopBtn) {
    window.addEventListener("scroll", function () {
      if (window.pageYOffset > 300) {
        scrollTopBtn.classList.remove("opacity-0", "pointer-events-none");
        scrollTopBtn.classList.add("opacity-100");
      } else {
        scrollTopBtn.classList.add("opacity-0", "pointer-events-none");
        scrollTopBtn.classList.remove("opacity-100");
      }
    });

    scrollTopBtn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }
}

function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        const mobileMenu = document.getElementById("mobileMenu");
        if (mobileMenu && !mobileMenu.classList.contains("hidden")) {
          mobileMenu.classList.add("hidden");
          const menuBtn = document.getElementById("menuBtn");
          if (menuBtn) {
            const icon = menuBtn.querySelector("i");
            icon.classList.remove("fa-times");
            icon.classList.add("fa-bars");
          }
        }
      }
    });
  });
}

function setupContactForm() {
  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const name = contactForm.querySelector('input[type="text"]').value;
      const email = contactForm.querySelector('input[type="email"]').value;
      const message = contactForm.querySelector("textarea").value;

      showNotification("Thank you! We'll get back to you soon! 💌");

      contactForm.reset();
    });
  }
}

function setupAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  document.querySelectorAll("section").forEach((section) => {
    section.style.opacity = "0";
    section.style.transform = "translateY(20px)";
    section.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(section);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const orderButtons = document.querySelectorAll(
    'button:contains("Order Now")',
  );

  document.querySelectorAll("button").forEach((button) => {
    if (button.textContent.includes("Order Now")) {
      button.addEventListener("click", function () {
        document
          .getElementById("cakes")
          ?.scrollIntoView({ behavior: "smooth" });
      });
    }

    if (button.textContent.includes("View Menu")) {
      button.addEventListener("click", function () {
        document
          .getElementById("cakes")
          ?.scrollIntoView({ behavior: "smooth" });
      });
    }
  });
});

document.getElementById("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const contactData = {
    name: document.getElementById("userName").value,
    email: document.getElementById("userEmail").value,
    message: document.getElementById("userMessage").value,
    date: new Date().toLocaleString(),
  };

  localStorage.setItem("lastContactMessage", JSON.stringify(contactData));

  this.reset();

  console.log("Saved to Local Storage:", contactData);
});

//Menu Local Storage//
function loadMenuCakes() {
  const container = document.getElementById("dynamicMenuContainer");
  if (!container) return; // Only on menu.html
  const cakes = JSON.parse(localStorage.getItem("cakes")) || [];

  if (cakes.length === 0) {
    container.innerHTML = `
        <div class="col-span-full text-center py-20">
          <p class="text-gray-500 text-xl font-sweet">Our oven is warming up! Please add cakes via the Admin panel. 🧁</p>
        </div>`;
    return;
  }

  container.innerHTML = cakes
    .map(
      (cake, index) => `
      <div class="card-hover bg-white rounded-2xl shadow-lg overflow-hidden h-full">
        <div class="relative h-64 overflow-hidden">
          <img src="${cake.image}" 
               alt="${cake.name}" 
               class="w-full h-full object-cover transition-transform duration-300 hover:scale-110">
          <div class="absolute top-4 right-4 price-badge text-white px-4 py-2 rounded-full text-sm font-bold">
            💰 $${cake.price}
          </div>
        </div>
        <div class="p-6">
          <h3 class="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
            <span>${cake.name}</span>
            <span class="text-pink-400 text-lg">💖</span>
          </h3>
          <p class="text-gray-600 mb-4">Handcrafted with love. Freshly added to our special menu!</p>
          <div class="flex items-center justify-between mb-4">
            <span class="text-pink-500 font-semibold">✨ Freshly Baked</span>
            <span class="text-gray-500 text-sm">⭐ 5.0</span>
          </div>
          <button class="btn-pink text-white px-6 py-2 rounded-full font-semibold w-full relative overflow-hidden add-to-cart-menu" data-cake-index="${index}">
            <span class="relative z-10">
              <i class="fas fa-shopping-cart mr-2"></i>Add to Cart 🛒
            </span>
          </button>
        </div>
      </div>
    `,
    )
    .join("");

  // Wire up Add to Cart for menu items (with green "Added!" state)
  container.querySelectorAll(".add-to-cart-menu").forEach((btn) => {
    btn.addEventListener("click", function () {
      const index = parseInt(this.getAttribute("data-cake-index"), 10);
      const cake = cakes[index];
      if (cake) {
        const price = typeof cake.price === "number" ? cake.price : parseFloat(cake.price) || 0;
        addToCartFromMenu(cake.name, price, cake.image, this);
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", loadMenuCakes);
function addToCartFromMenu(name, price, image, button) {
  // 1. Get existing cart or empty array
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  // 2. Add the new item
  cart.push({
    name: name,
    price: parseFloat(price),
    image: image,
    quantity: 1,
  });

  // 3. Save back to localStorage
  localStorage.setItem("cart", JSON.stringify(cart));

  // 4. Trigger the pink notification you already made
  showNotification(`${name} added to cart! 🍰`);

  // 5. Update the number on the cart icon in the nav
  if (typeof updateCartCount === "function") {
    updateCartCount();
  }

  // 6. Green "Added!" button state (like index page)
  if (button) {
    button.innerHTML = '<i class="fas fa-check mr-2"></i>Added!';
    button.classList.add("bg-green-500");
    button.classList.remove("bg-pink-500", "hover:bg-pink-600");

    setTimeout(() => {
      button.innerHTML = '<i class="fas fa-shopping-cart mr-2"></i>Add to Cart 🛒';
      button.classList.remove("bg-green-500");
      button.classList.add("bg-pink-500", "hover:bg-pink-600");
    }, 2000);
  }
}

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const count = cart.length;

  // Select both desktop and mobile counters
  const badges = [
    document.getElementById("cart-count"),
    document.getElementById("mobile-cart-count"),
  ];

  badges.forEach((badge) => {
    if (badge) {
      badge.innerText = count;
      // Add a little "pop" animation
      badge.style.transform = "scale(1.2)";
      setTimeout(() => (badge.style.transform = "scale(1)"), 200);
    }
  });
}

// Run this as soon as the page loads
document.addEventListener("DOMContentLoaded", updateCartCount);