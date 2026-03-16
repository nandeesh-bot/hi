const nav = document.querySelector(".nav");
const waveBars = document.querySelectorAll(".wave span");
const demoButtons = document.querySelectorAll(".ghost, .solid");

// Add subtle shadow once user scrolls.
const addNavShadow = () => {
  if (!nav) return;
  if (window.scrollY > 12) {
    nav.style.boxShadow = "0 10px 35px rgba(0,0,0,0.35)";
  } else {
    nav.style.boxShadow = "none";
  }
};

window.addEventListener("scroll", addNavShadow);
addNavShadow();

// Pulse the wave bars with random timing to keep it lively.
setInterval(() => {
  waveBars.forEach((bar, idx) => {
    const delay = Math.random() * 500 + idx * 40;
    bar.style.animationDelay = `${delay}ms`;
  });
}, 2200);

// Smooth scroll for in-page links.
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});

// Lightweight click feedback.
demoButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.add("pressed");
    setTimeout(() => btn.classList.remove("pressed"), 140);
  });
});
