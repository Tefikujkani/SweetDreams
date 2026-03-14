/**
 * TË DHËNAT E PRODUKTEVE (CAKES)
 */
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
let cardsPerView = 1;

/**
 * INITIALIZATION - NISJA E FUNKSIONEVE
 */
document.addEventListener("DOMContentLoaded", function () {
  loadCakes(); // Ngarkon tortat në slider
  loadMenuCakes(); // Ngarkon tortat në menu (nëse ekziston container-i)
  setupMobileMenu(); // Menuja për telefon
  setupSmoothScroll(); // Lëvizje e butë në faqe
  setupContactForm(); // Forma e kontaktit
  setupAnimations(); // Animacionet gjatë scroll-it
  updateCardsPerView(); // Përshtatja e slider-it
  updateCartCount(); // Përditësimi i numrit në shportë

  window.addEventListener("resize", updateCardsPerView);
});

/**
 * SLIDER / CAROUSEL LOGIC
 */
function updateCardsPerView() {
  if (window.innerWidth >= 1024) cardsPerView = 3;
  else if (window.innerWidth >= 768) cardsPerView = 2;
  else cardsPerView = 1;

  renderDots();
  updateCarousel();
}

function renderDots() {
  const carouselDots = document.getElementById("carouselDots");
  if (!carouselDots) return;
  const totalSlides = Math.ceil(cakes.length / cardsPerView);

  carouselDots.innerHTML = Array.from(
    { length: totalSlides },
    (_, i) => `
    <button class="carousel-dot ${i === currentIndex ? "active" : ""}" data-slide="${i}"></button>
  `,
  ).join("");

  setupCarouselControls();
}

function loadCakes() {
  const carouselTrack = document.getElementById("carouselTrack");
  if (!carouselTrack) return;

  carouselTrack.innerHTML = cakes
    .map(
      (cake) => `
    <div class="carousel-card">
      <div class="card-hover bg-white rounded-2xl shadow-lg overflow-hidden h-full">
        <div class="relative h-64 overflow-hidden">
          <img src="${cake.image}" alt="${cake.name}" class="w-full h-full object-cover transition-transform hover:scale-110">
          <div class="absolute top-4 right-4 price-badge text-white px-4 py-2 rounded-full text-sm font-bold">💰 ${cake.price}</div>
        </div>
        <div class="p-6">
          <h3 class="text-2xl font-bold text-gray-800 mb-2">${cake.name} 💖</h3>
          <p class="text-gray-600 mb-4">${cake.description}</p>
          <button class="btn-pink text-white px-6 py-2 rounded-full font-semibold w-full add-to-cart" data-cake-id="${cake.id}">
            Add to Cart 🛒
          </button>
        </div>
      </div>
    </div>
  `,
    )
    .join("");

  // Event listener për butonat Add to Cart në Slider
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.onclick = () => addToCart(parseInt(btn.getAttribute("data-cake-id")));
  });
}

function setupCarouselControls() {
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  if (prevBtn) prevBtn.onclick = () => goToSlide(currentIndex - 1);
  if (nextBtn) nextBtn.onclick = () => goToSlide(currentIndex + 1);

  document.querySelectorAll(".carousel-dot").forEach((dot, i) => {
    dot.onclick = () => goToSlide(i);
  });
}

function goToSlide(index) {
  const totalSlides = Math.ceil(cakes.length / cardsPerView);
  if (index < 0) currentIndex = totalSlides - 1;
  else if (index >= totalSlides) currentIndex = 0;
  else currentIndex = index;
  updateCarousel();
}

function updateCarousel() {
  const carouselTrack = document.getElementById("carouselTrack");
  if (!carouselTrack) return;
  const cardWidth = carouselTrack.offsetWidth / cardsPerView;
  carouselTrack.style.transform = `translateX(${-currentIndex * cardWidth * cardsPerView}px)`;

  document.querySelectorAll(".carousel-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === currentIndex);
  });
}

/**
 * SHOPPING CART LOGIC - SHPORTA
 */
function addToCart(cakeId) {
  const cake = cakes.find((c) => c.id === cakeId);
  if (!cake) return;

  const price = parseFloat(cake.price.replace(/[$,]/g, ""));
  saveToLocalStorage(cake.name, price, cake.image);

  // Animacioni i butonit
  const btn = document.querySelector(`[data-cake-id="${cakeId}"]`);
  animateButtonState(btn, cake.name);
}

function saveToLocalStorage(name, price, image) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push({ name, price, image, quantity: 1 });
  localStorage.setItem("cart", JSON.stringify(cart));

  showNotification(`${name} is added to cart 🍰`);
  updateCartCount();
}

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const badges = [
    document.getElementById("cart-count"),
    document.getElementById("mobile-cart-count"),
  ];
  badges.forEach((badge) => {
    if (badge) {
      badge.innerText = cart.length;
      badge.style.transform = "scale(1.2)";
      setTimeout(() => (badge.style.transform = "scale(1)"), 200);
    }
  });
}

function animateButtonState(button, name) {
  if (!button) return;
  const original = button.innerHTML;
  button.innerHTML = "✅ Added!";
  button.classList.replace("btn-pink", "bg-green-500");

  setTimeout(() => {
    button.innerHTML = original;
    button.classList.replace("bg-green-500", "btn-pink");
  }, 2000);
}

/**
 * UTILS - FUNKSIONE NDIHMËSE
 */
function showNotification(message) {
  const existing = document.querySelector(".notification");
  if (existing) existing.remove();

  const note = document.createElement("div");
  note.className =
    "notification fixed top-24 right-6 bg-pink-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 transition-all";
  note.innerHTML = `<b>${message}</b>`;
  document.body.appendChild(note);

  setTimeout(() => note.remove(), 3000);
}

function setupMobileMenu() {
  const btn = document.getElementById("menuBtn");
  const menu = document.getElementById("mobileMenu");
  if (btn && menu) {
    btn.onclick = () => menu.classList.toggle("hidden");
  }
}

function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"], button.scroll-to').forEach((el) => {
    el.onclick = (e) => {
      e.preventDefault();
      const targetId = el.getAttribute("href") || "cakes";
      document
        .getElementById(targetId.replace("#", ""))
        ?.scrollIntoView({ behavior: "smooth" });
    };
  });
}

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const contactData = {
        name: document.getElementById("userName")?.value,
        email: document.getElementById("userEmail")?.value,
        message: document.getElementById("userMessage")?.value,
        date: new Date().toLocaleString(),
      };
      localStorage.setItem("lastContactMessage", JSON.stringify(contactData));
      showNotification("Mesazhi u dërgua! 💌");
      form.reset();
    };
  }
}

function setupAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
        }
      });
    },
    { threshold: 0.1 },
  );

  document.querySelectorAll("section").forEach((section) => {
    section.style.opacity = "0";
    section.style.transform = "translateY(20px)";
    section.style.transition = "all 0.6s ease-out";
    observer.observe(section);
  });
}

/**
 * MENU PAGE LOGIC (DYNAMIC FROM ADMIN)
 */
function loadMenuCakes() {
  const container = document.getElementById("dynamicMenuContainer");
  if (!container) return;

  const adminCakes = JSON.parse(localStorage.getItem("cakes")) || [];
  if (adminCakes.length === 0) {
    container.innerHTML = `<p class="col-span-full text-center py-10">Së shpejti me produkte të reja! 🧁</p>`;
    return;
  }

  container.innerHTML = adminCakes
    .map(
      (cake, index) => `
    <div class="card-hover bg-white rounded-2xl shadow-lg p-6">
      <img src="${cake.image}" class="w-full h-48 object-cover rounded-xl mb-4">
      <h3 class="text-xl font-bold">${cake.name}</h3>
      <p class="text-pink-500 font-bold">$${cake.price}</p>
      <p class="text-gray-600 mb-4">${cake.description}</p>
      <button class="btn-pink text-white w-full mt-4 py-2 rounded-full add-to-cart-menu" data-index="${index}">
        Add to Cart 🛒
      </button>
    </div>
  `,
    )
    .join("");

  document.querySelectorAll(".add-to-cart-menu").forEach((btn) => {
    btn.onclick = function () {
      const cake = adminCakes[this.dataset.index];
      saveToLocalStorage(cake.name, cake.price, cake.image);
      animateButtonState(this, cake.name);
    };
  });
}