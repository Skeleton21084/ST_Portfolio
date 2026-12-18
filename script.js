
document.addEventListener("DOMContentLoaded", () => {

  /* ---------- Mobile navigation ---------- */

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );
    });

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  /* ---------- Project category filter ---------- */

  const filterButtons = document.querySelectorAll(".filter-button");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;

      filterButtons.forEach(item => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });

      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");

      projectCards.forEach(card => {
        const show =
          selected === "all" ||
          selected === card.dataset.category;

        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- Copyright year ---------- */

  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* ---------- Navigation highlight ---------- */

  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-links a[href^='#']");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          navItems.forEach(link => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach(section => observer.observe(section));
  }

  /* ---------- Project image fallback ---------- */

  document.querySelectorAll(".project-image").forEach(image => {
    image.addEventListener("error", () => {
      image.style.opacity = "0.25";

      console.warn(
        `Image failed to load: ${image.getAttribute("src")}`
      );
    });
  });

  /* ---------- Email ---------- */

  const emailLink = document.getElementById("emailLink");

  if (emailLink) {
    const user = "TechwithSyafi";
    const domain = "gmail.com";

    emailLink.href =
      `https://mail.google.com/mail/?view=cm&fs=1&to=${user}%40${domain}`;

    if (emailLink.firstChild) {
      emailLink.firstChild.textContent = `${user}@${domain} `;
    }
  }

  /* ---------- Find floating badges ---------- */

  function findBoxByText(searchText) {
    const elements = document.querySelectorAll("body *");

    for (const element of elements) {
      const ownText = Array.from(element.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join(" ")
        .toLowerCase();

      if (!ownText.includes(searchText.toLowerCase())) {
        continue;
      }

      let box = element;

      for (let i = 0; i < 6 && box.parentElement; i++) {
        const style = window.getComputedStyle(box);

        const hasBackground =
          style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
          style.backgroundColor !== "transparent";

        const hasBorder =
          parseFloat(style.borderTopWidth) > 0 ||
          parseFloat(style.borderBottomWidth) > 0;

        const rect = box.getBoundingClientRect();

        if (
          (hasBackground || hasBorder) &&
          rect.width > 40 &&
          rect.height > 20 &&
          rect.width < 450 &&
          rect.height < 180
        ) {
          return box;
        }

        box = box.parentElement;
      }
    }

    return null;
  }

  /* ---------- Homepage boundary ---------- */

  function getHeroBoundary() {
    return (
      document.querySelector("#home") ||
      document.querySelector("#hero") ||
      document.querySelector(".hero") ||
      document.querySelector("main section:first-of-type") ||
      document.querySelector("main section")
    );
  }

  /* ---------- Draggable floating badges ---------- */

  function makeDraggable(element, animationClass, label) {
    if (!element) {
      console.warn(`Draggable box not found: ${label}`);
      return;
    }

    element.classList.add(animationClass);

    element.style.cursor = "grab";
    element.style.touchAction = "none";
    element.style.userSelect = "none";
    element.style.webkitUserSelect = "none";
    element.style.zIndex = "20";

    let dragging = false;

    let currentX = 0;
    let currentY = 0;

    let startX = 0;
    let startY = 0;

    let originalRect = null;
    let hero = getHeroBoundary();

    function resetPosition() {
      currentX = 0;
      currentY = 0;

      element.style.translate = "0px 0px";
    }

    function stopDragging() {
      if (!dragging) return;

      dragging = false;

      element.classList.remove("dragging");
      element.style.cursor = "grab";
    }

    element.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;

      hero = getHeroBoundary();

      if (!hero) {
        console.warn("Homepage boundary could not be found.");
        return;
      }

      dragging = true;

      originalRect = element.getBoundingClientRect();

      startX = event.clientX - currentX;
      startY = event.clientY - currentY;

      element.classList.add("dragging");
      element.style.cursor = "grabbing";

      element.setPointerCapture(event.pointerId);

      event.preventDefault();
    });

    element.addEventListener("pointermove", event => {
      if (!dragging || !originalRect || !hero) return;

      const proposedX = event.clientX - startX;
      const proposedY = event.clientY - startY;

      const heroRect = hero.getBoundingClientRect();

      // Calculate the badge's proposed position.
      const proposedTop = originalRect.top + proposedY;
      const proposedBottom = proposedTop + originalRect.height;

      // If it touches or crosses the bottom boundary, reset it.
      if (proposedBottom >= heroRect.bottom) {
        resetPosition();
        stopDragging();
        return;
      }

      // Prevent moving above the top of the homepage.
      if (proposedTop < heroRect.top) {
        resetPosition();
        stopDragging();
        return;
      }

      currentX = proposedX;
      currentY = proposedY;

      element.style.translate =
        `${currentX}px ${currentY}px`;
    });

    element.addEventListener("pointerup", stopDragging);
    element.addEventListener("pointercancel", stopDragging);
    element.addEventListener("lostpointercapture", stopDragging);
  }

  const ethicalBox = findBoxByText("Ethical hacking");
  const exploreBox = findBoxByText("Explore · Build · Secure");

  makeDraggable(
    ethicalBox,
    "draggable-ethical",
    "Ethical hacking"
  );

  makeDraggable(
    exploreBox,
    "draggable-explore",
    "Explore · Build · Secure"
  );

  /* ---------- Rain background (top of page only) ---------- */

  const canvas = document.getElementById("rainCanvas");
  const stopSection = document.getElementById("education");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if (canvas && stopSection) {
    const ctx = canvas.getContext("2d");

    if (ctx) {
      let width = 0;
      let height = 0;

      let drops = [];
      let animationFrame = null;

      function createDrops() {
        const count = Math.floor(
          (width / 4) * (height / window.innerHeight)
        );

        drops = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          length: Math.random() * 25 + 15,
          speed: Math.random() * 4 + 3,
          opacity: Math.random() * 0.5 + 0.25
        }));
      }

      function resizeCanvas() {
        width = document.documentElement.clientWidth;

        height = Math.max(
          0,
          Math.round(
            stopSection.getBoundingClientRect().top + window.scrollY
          )
        );

        const ratio = Math.min(
          window.devicePixelRatio || 1,
          2
        );

        canvas.width = width * ratio;
        canvas.height = height * ratio;

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        createDrops();
      }

      function drawRain() {
        ctx.clearRect(0, 0, width, height);

        drops.forEach(drop => {
          ctx.beginPath();
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x - 2, drop.y + drop.length);

          ctx.strokeStyle =
            `rgba(255, 0, 0, ${drop.opacity})`;

          ctx.lineWidth = 1;
          ctx.stroke();

          drop.y += drop.speed;

          if (drop.y > height + drop.length) {
            drop.y = -drop.length;
            drop.x = Math.random() * width;
          }
        });

        animationFrame = requestAnimationFrame(drawRain);
      }

      function stopRain() {
        if (animationFrame !== null) {
          cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
      }

      function startRain() {
        stopRain();

        if (reducedMotion.matches) {
          ctx.clearRect(0, 0, width, height);
          return;
        }

        drawRain();
      }

      function refreshRain() {
        resizeCanvas();
        startRain();
      }

      refreshRain();

      window.addEventListener("load", refreshRain);
      window.addEventListener("resize", refreshRain);

      reducedMotion.addEventListener("change", startRain);
    }
  }


  /* ---------- Thunder lightning (Introduction + About only) ---------- */

  if (!reducedMotion.matches) {
    const thunderCanvas = document.createElement("canvas");

    thunderCanvas.id = "thunderCanvas";
    thunderCanvas.setAttribute("aria-hidden", "true");

    document.body.appendChild(thunderCanvas);

    Object.assign(thunderCanvas.style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      pointerEvents: "none",
      zIndex: "2",
      display: "block"
    });

    const thunderCtx = thunderCanvas.getContext("2d");

    if (thunderCtx) {
      let thunderWidth = 0;
      let thunderHeight = 0;
      let thunderTimeout;

      function getThunderArea() {
        const hero = document.querySelector(".hero");
        const about = document.getElementById("about");

        if (!hero) return window.innerHeight;

        if (about) {
          return about.offsetTop + about.offsetHeight;
        }

        return hero.offsetTop + hero.offsetHeight;
      }

      function resizeThunder() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        thunderWidth = document.documentElement.clientWidth;
        thunderHeight = getThunderArea();

        thunderCanvas.width = thunderWidth * ratio;
        thunderCanvas.height = thunderHeight * ratio;

        thunderCanvas.style.width = `${thunderWidth}px`;
        thunderCanvas.style.height = `${thunderHeight}px`;

        thunderCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }

      function createLightning(x, y, endY) {
        const points = [{ x, y }];

        while (y < endY) {
          x += (Math.random() - 0.5) * 65;
          y += Math.random() * 35 + 15;

          points.push({
            x: Math.max(0, Math.min(thunderWidth, x)),
            y: Math.min(y, endY)
          });
        }

        return points;
      }

      function drawLightning(points, lineWidth, opacity) {
        thunderCtx.beginPath();
        thunderCtx.moveTo(points[0].x, points[0].y);

        points.slice(1).forEach(point => {
          thunderCtx.lineTo(point.x, point.y);
        });

        thunderCtx.strokeStyle =
          `rgba(255, 70, 70, ${opacity})`;

        thunderCtx.lineWidth = lineWidth;
        thunderCtx.shadowColor = "#ff2222";
        thunderCtx.shadowBlur = 20;
        thunderCtx.stroke();
        thunderCtx.shadowBlur = 0;
      }

      function thunderStrike() {
        if (document.hidden || reducedMotion.matches) {
          scheduleThunder();
          return;
        }

        thunderCtx.clearRect(0, 0, thunderWidth, thunderHeight);

        const startX = Math.random() * thunderWidth;
        const endY = thunderHeight * (0.25 + Math.random() * 0.35);

        const bolt = createLightning(startX, 0, endY);
        const branches = [];

        for (let i = 2; i < bolt.length - 1; i += 3) {
          if (Math.random() > 0.45) {
            const point = bolt[i];

            branches.push(
              createLightning(
                point.x,
                point.y,
                Math.min(point.y + 90, thunderHeight)
              )
            );
          }
        }

        let flashes = 0;

        function flash() {
          thunderCtx.clearRect(0, 0, thunderWidth, thunderHeight);

          if (flashes < 3) {
            const intensity = flashes === 1 ? 0.35 : 1;

            thunderCtx.fillStyle =
              `rgba(255, 35, 35, ${0.035 * intensity})`;

            thunderCtx.fillRect(0, 0, thunderWidth, thunderHeight);

            drawLightning(bolt, 2.5, intensity);

            branches.forEach(branch => {
              drawLightning(branch, 1.2, intensity * 0.8);
            });

            flashes++;

            setTimeout(flash, flashes === 1 ? 90 : 65);
          } else {
            thunderCtx.clearRect(0, 0, thunderWidth, thunderHeight);
            scheduleThunder();
          }
        }

        flash();
      }

      function scheduleThunder() {
        clearTimeout(thunderTimeout);

        thunderTimeout = setTimeout(
          thunderStrike,
          4000 + Math.random() * 1800 - 900
        );
      }

      resizeThunder();

      window.addEventListener("resize", resizeThunder);
      window.addEventListener("load", resizeThunder);

      scheduleThunder();
    }
  }


});
