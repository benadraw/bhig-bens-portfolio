/*=========================================
    PHLOX STORE JAVASCRIPT
=========================================*/

// =========================
// Smooth Scroll
// =========================

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function(e){

        e.preventDefault();

        const target = document.querySelector(this.getAttribute("href"));

        if(target){

            target.scrollIntoView({
                behavior:"smooth"
            });

        }

    });

});

// =========================
// Navbar Shadow
// =========================

const header = document.querySelector("header");

window.addEventListener("scroll",()=>{

    if(window.scrollY > 20){

        header.style.background = "#ffffff";
        header.style.boxShadow = "0 10px 30px rgba(0,0,0,.08)";
        header.style.position = "sticky";
        header.style.top = "0";

    }else{

        header.style.background = "transparent";
        header.style.boxShadow = "none";

    }

});

// =========================
// Hero Image Parallax
// =========================

const heroImage = document.querySelector(".hero-center img");

document.addEventListener("mousemove",(e)=>{

    if(!heroImage) return;

    const x = (window.innerWidth / 2 - e.clientX) / 45;
    const y = (window.innerHeight / 2 - e.clientY) / 45;

    heroImage.style.transform =
        `translate(${x}px,${y}px)`;

});

// =========================
// Button Hover Ripple
// =========================

const buttons = document.querySelectorAll(".btn");

buttons.forEach(button=>{

    button.addEventListener("mouseenter",()=>{

        button.style.transform = "translateY(-5px) scale(1.03)";

    });

    button.addEventListener("mouseleave",()=>{

        button.style.transform = "translateY(0) scale(1)";

    });

});

// =========================
// Product Hover
// =========================

const cards = document.querySelectorAll(".product-card");

cards.forEach(card=>{

    card.addEventListener("mouseenter",()=>{

        card.style.transform = "translateY(-12px)";

    });

    card.addEventListener("mouseleave",()=>{

        card.style.transform = "translateY(0px)";

    });

});

// =========================
// Category Card Hover
// =========================

const categories = document.querySelectorAll(".category-card");

categories.forEach(card=>{

    card.addEventListener("mouseenter",()=>{

        card.style.transform = "translateY(-10px)";

    });

    card.addEventListener("mouseleave",()=>{

        card.style.transform = "translateY(0px)";

    });

});

// =========================
// Fade In Animation
// =========================

const observer = new IntersectionObserver(entries=>{

    entries.forEach(entry=>{

        if(entry.isIntersecting){

            entry.target.classList.add("show");

        }

    });

},{
    threshold:.2
});

document.querySelectorAll(

".hero, .categories, .featured, .newsletter, footer"

).forEach(section=>{

    section.classList.add("hidden");

    observer.observe(section);

});

// =========================
// Active Navigation
// =========================

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-links a");

window.addEventListener("scroll",()=>{

    let current = "";

    sections.forEach(section=>{

        const top = section.offsetTop - 120;
        const height = section.clientHeight;

        if(pageYOffset >= top){

            current = section.getAttribute("class");

        }

    });

    navLinks.forEach(link=>{

        link.classList.remove("active");

        if(link.getAttribute("href") === "#" + current){

            link.classList.add("active");

        }

    });

});

// =========================
// Newsletter Form
// =========================

const form = document.querySelector(".newsletter form");

if(form){

form.addEventListener("submit",(e)=>{

e.preventDefault();

const email = form.querySelector("input").value.trim();

if(email===""){

alert("Please enter your email.");

return;

}

alert("Thanks for subscribing!");

form.reset();

});

}

// =========================
// Scroll To Top
// =========================

const topButton = document.createElement("button");

topButton.innerHTML = "↑";

topButton.className = "scrollTop";

document.body.appendChild(topButton);

window.addEventListener("scroll",()=>{

if(window.scrollY > 500){

topButton.classList.add("show");

}else{

topButton.classList.remove("show");

}

});

topButton.addEventListener("click",()=>{

window.scrollTo({

top:0,

behavior:"smooth"

});

});