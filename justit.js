// // script.js
// window.onload = function () {
//   const canvas = document.getElementById("canvas");
//   const hearts = document.getElementById("hearts");
//   const ctx = canvas.getContext("2d");
//   canvas.width = canvas.clientWidth;
//   canvas.height = canvas.clientHeight;

//   let particlesArray = [];
//   const numberOfParticles = 1000; // Total number of particles
//   const particleSize = 1; // Size of each particle
//   const particleSpacing = 1.4; // Spacing between particles for higher density
//   const mouseRadius = 70; // Radius of mouse interaction
//   const mouse = {
//     x: null,
//     y: null,
//     radius: mouseRadius,
//   };

//   window.addEventListener("mousemove", function (event) {
//     mouse.x = event.x;
//     mouse.y = event.y;
//   });

//   class Particle {
//     constructor(x, y) {
//       this.x = Math.random() * canvas.width; // Random initial x position
//       this.y = Math.random() * canvas.height; // Random initial y position
//       this.size = particleSize;
//       this.color = "#000";
//       this.baseX = x;
//       this.baseY = y;
//       this.density = Math.random() * 30 + 1;
//     }
//     draw() {
//       ctx.fillStyle = this.color;
//       ctx.beginPath();
//       ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
//       ctx.closePath();
//       ctx.fill();
//     }
//     update() {
//       let dx = mouse.x - this.x;
//       let dy = mouse.y - this.y;
//       let distance = Math.sqrt(dx * dx + dy * dy);
//       let forceDirectionX = dx / distance;
//       let forceDirectionY = dy / distance;
//       let maxDistance = mouse.radius;
//       let force = (maxDistance - distance) / maxDistance;
//       let directionX = forceDirectionX * force * this.density;
//       let directionY = forceDirectionY * force * this.density;

//       if (distance < mouse.radius) {
//         this.x -= directionX;
//         this.y -= directionY;
//       } else {
//         if (this.x !== this.baseX) {
//           let dx = this.x - this.baseX;
//           this.x -= dx / 10;
//         }
//         if (this.y !== this.baseY) {
//           let dy = this.y - this.baseY;
//           this.y -= dy / 10;
//         }
//       }
//     }
//   }

//   async function loadSVG(url) {
//     const response = await fetch(url);
//     const text = await response.text();
//     const parser = new DOMParser();
//     const xmlDoc = parser.parseFromString(text, "image/svg+xml");
//     const paths = xmlDoc.getElementsByTagName("path");
//     return Array.from(paths).map((path) => path.getAttribute("d"));
//   }

//   function getParticlePositionsFromPathData(pathData) {
//     const positions = [];
//     const path = new Path2D(pathData);
//     const canvasWidth = canvas.width;
//     const canvasHeight = canvas.height;
//     let minX = canvasWidth,
//       maxX = 0,
//       minY = canvasHeight,
//       maxY = 0;
//     for (let y = 0; y < canvasHeight; y += particleSpacing) {
//       // Adjust spacing for higher density
//       for (let x = 0; x < canvasWidth; x += particleSpacing) {
//         // Adjust spacing for higher density
//         if (ctx.isPointInPath(path, x, y)) {
//           positions.push({ x, y });
//           if (x < minX) minX = x;
//           if (x > maxX) maxX = x;
//           if (y < minY) minY = y;
//           if (y > maxY) maxY = y;
//         }
//       }
//     }

//     return { positions, minX, maxX, minY, maxY };
//   }

//   async function init() {
//     particlesArray = [];
//     const svgPaths = await loadSVG("./assets/justit.svg");

//     let allPositions = [];
//     let minX = canvas.width,
//       maxX = 0,
//       minY = canvas.height,
//       maxY = 0;

//     svgPaths.forEach((pathData) => {
//       const {
//         positions,
//         minX: pathMinX,
//         maxX: pathMaxX,
//         minY: pathMinY,
//         maxY: pathMaxY,
//       } = getParticlePositionsFromPathData(pathData);
//       allPositions = allPositions.concat(positions);
//       if (pathMinX < minX) minX = pathMinX;
//       if (pathMaxX > maxX) maxX = pathMaxX;
//       if (pathMinY < minY) minY = pathMinY;
//       if (pathMaxY > maxY) maxY = pathMaxY;
//     });

//     // const offsetX = (canvas.width - (maxX - minX)) / 3 - minX;
//     // const offsetY = (canvas.height - (maxY - minY)) / 2.3 - minY;
//     const offsetX = hearts.getBoundingClientRect().left - hearts.offsetLeft;
//     const offsetY = hearts.getBoundingClientRect().bottom / 1.8;

//     // Adjust positions to center the SVG
//     allPositions = allPositions.map((pos) => ({
//       x: pos.x + offsetX,
//       y: pos.y + offsetY,
//     }));

//     allPositions.forEach((pos) => {
//       particlesArray.push(new Particle(pos.x, pos.y));
//     });
//   }

//   function animate() {
//     ctx.clearRect(0, 0, canvas.width, canvas.height);
//     for (let i = 0; i < particlesArray.length; i++) {
//       particlesArray[i].draw();
//       particlesArray[i].update();
//     }
//     requestAnimationFrame(animate);
//   }

//   init();
//   animate();

//   let lastWidth = canvas.clientWidth;
//   let lastHeight = canvas.clientHeight;

//   let resizeTimeout;

//   window.addEventListener("resize", () => {
//     clearTimeout(resizeTimeout);

//     resizeTimeout = setTimeout(() => {
//       const newWidth = canvas.clientWidth;
//       const newHeight = canvas.clientHeight;

//       // Ignore mobile scroll resize
//       if (newWidth === lastWidth && newHeight === lastHeight) return;

//       lastWidth = newWidth;
//       lastHeight = newHeight;

//       canvas.width = newWidth;
//       canvas.height = newHeight;

//       init(); // REAL resize only
//     }, 200);
//   });

//   // window.addEventListener("resize", function () {
//   //   canvas.width = canvas.clientWidth;
//   //   canvas.height = canvas.clientHeight;
//   //   init();
//   // });
// };

window.onload = () => {
  const hearts = document.getElementById("hearts");
  const canvas = document.getElementById("canvas");
  const parent = canvas.parentElement;
  const ctx = canvas.getContext("2d");

  /* ---------- CONFIG ---------- */
  const TEXT = "Just            It !";
  let FONT_SIZE = 96; // ✅ changed 96 default, 70 <480,> 480 <768 78
  const FONT_WEIGHT = 500; // ✅ semi-bold
  const FONT_FAMILY = "Poppins, sans-serif";
  const LETTER_SPACING = -4; // ✅ added
  let TEXT_POSITION = {
    x: hearts.getBoundingClientRect().left - 200, //left - 127 <480, > 480 <768 left - 155
    y: hearts.getBoundingClientRect().top + 112, //top + 80 <480, > 480 <768 top + 90
  };

  const PARTICLE_GAP = 2;
  const PARTICLE_SIZE = 1.2;
  const INTERACTION_RADIUS = 70;

  window.addEventListener("resize", () => {
    TEXT_POSITION = {
      x: hearts.getBoundingClientRect().left - 200,
      y: hearts.getBoundingClientRect().top + 132,
    };
  });

  /* ---------- CANVAS SIZE = PARENT ---------- */
  function resizeCanvas() {
    const rect = parent.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }

  resizeCanvas();

  /* ---------- POINTER ---------- */
  const pointer = { x: null, y: null };

  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  }

  canvas.addEventListener("mousemove", setPointer);
  canvas.addEventListener("mouseleave", () => (pointer.x = pointer.y = null));

  let isInteracting = false;

  canvas.addEventListener("touchstart", (e) => {
    isInteracting = true;
    setPointer(e.touches[0]);
  });

  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (!isInteracting) return;
      setPointer(e.touches[0]);
    },
    { passive: true },
  );

  canvas.addEventListener("touchend", () => {
    isInteracting = false;
    pointer.x = pointer.y = null;
  });

  /* ---------- PARTICLE ---------- */
  let particles = [];

  class Particle {
    constructor(x, y, color) {
      this.baseX = x;
      this.baseY = y;
      this.x = x + (Math.random() - 0.5) * 20;
      this.y = y + (Math.random() - 0.5) * 20;
      this.size = PARTICLE_SIZE;
      this.density = Math.random() * 20 + 5;
      this.color = color;
    }

    draw() {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }

    update() {
      if (pointer.x === null) {
        this.x += (this.baseX - this.x) * 0.08;
        this.y += (this.baseY - this.y) * 0.08;
        return;
      }

      const dx = pointer.x - this.x;
      const dy = pointer.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;

      if (dist < INTERACTION_RADIUS) {
        const force = (INTERACTION_RADIUS - dist) / INTERACTION_RADIUS;
        this.x -= (dx / dist) * force * this.density;
        this.y -= (dy / dist) * force * this.density;
      } else {
        this.x += (this.baseX - this.x) * 0.08;
        this.y += (this.baseY - this.y) * 0.08;
      }
    }
  }

  /* ---------- TEXT → PARTICLES ---------- */
  function createGradient(x, width) {
    const g = ctx.createLinearGradient(x, 0, x + width, 0);
    g.addColorStop(0, "#868EDA");
    g.addColorStop(0.47, "#0F2C8E");
    g.addColorStop(1, "#BC3DC5");
    return g;
  }

  function createParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${FONT_WEIGHT} ${FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = "center";

    // Measure full text width (for gradient)
    let totalWidth = 0;
    for (const ch of TEXT) {
      totalWidth += ctx.measureText(ch).width + LETTER_SPACING;
    }

    let x = TEXT_POSITION.x;
    const y = TEXT_POSITION.y;

    ctx.fillStyle = createGradient(x, totalWidth);

    // Draw text with letter spacing
    for (const ch of TEXT) {
      ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width + LETTER_SPACING;
    }

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    particles = [];

    for (let y = 0; y < canvas.height; y += PARTICLE_GAP) {
      for (let x = 0; x < canvas.width; x += PARTICLE_GAP) {
        const i = (y * canvas.width + x) * 4;
        const alpha = imageData.data[i + 3];
        if (alpha > 100) {
          const r = imageData.data[i];
          const g = imageData.data[i + 1];
          const b = imageData.data[i + 2];
          particles.push(new Particle(x, y, `rgb(${r},${g},${b})`));
        }
      }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* ---------- ANIMATE ---------- */
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }

  createParticles();
  animate();

  /* ---------- RESIZE ---------- */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeCanvas();
      createParticles();
    }, 200);
  });
};
