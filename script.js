const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", open);
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${Math.min(i * 45, 220)}ms`;
  observer.observe(el);
});

const cursorGlow = document.querySelector(".cursor-glow");
window.addEventListener("pointermove", (e) => {
  cursorGlow.style.left = `${e.clientX}px`;
  cursorGlow.style.top = `${e.clientY}px`;
});

document.getElementById("year").textContent = new Date().getFullYear();

// Live Form Submission connected to beanandrew22@gmail.com
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  
  const form = e.target;
  const note = document.getElementById("formNote");
  const btn = form.querySelector("button");
  
  note.style.color = "var(--accent)";
  note.textContent = "Sending message...";
  btn.style.opacity = "0.7";
  btn.disabled = true;

  fetch("https://formsubmit.co/ajax/beanandrew22@gmail.com", {
    method: "POST",
    headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    body: JSON.stringify({
        _subject: "New Project Inquiry from Portfolio!",
        Name: form.name.value,
        Email: form.email.value,
        Message: form.message.value
    })
  })
  .then(response => response.json())
  .then(data => {
    note.textContent = "Thanks! Your message has been sent successfully.";
    form.reset();
    btn.style.opacity = "1";
    btn.disabled = false;
  })
  .catch(error => {
    note.style.color = "#ff6b6b";
    note.textContent = "Oops! Something went wrong. Please try again.";
    btn.style.opacity = "1";
    btn.disabled = false;
    console.error(error);
  });
});