// Game State
let currentState = "landing";
const screenLanding = document.getElementById("screen-landing");
const screenTransition = document.getElementById("screen-transition");
const screenQuestion = document.getElementById("screen-question");
const screenSuccess = document.getElementById("screen-success");

const btnYes = document.getElementById("btn-yes");
const btnNo = document.getElementById("btn-no");

const heroLottie = document.getElementById("hero-lottie");
const lottieContainer = document.getElementById("main-lottie-container");
const easterEggOverlay = document.getElementById("easter-egg-overlay");

let activeAnimation = null;

// --- Helper: Load Local Lottie ---
function loadLocalLottie(data) {
  if (typeof lottie !== "undefined") {
    // Destroy existing animation if it exists
    if (activeAnimation) {
      activeAnimation.destroy();
    }

    activeAnimation = lottie.loadAnimation({
      container: document.getElementById("hero-lottie"),
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: data,
    });
  } else {
    console.error("Lottie dependency not found.");
    setTimeout(() => loadLocalLottie(data), 200);
  }
}

// Initial load with girl animation
window.addEventListener("DOMContentLoaded", () => {
  if (typeof heroAnimationData !== "undefined") {
    loadLocalLottie(heroAnimationData);
  }
});

// --- Navigation Flow ---
function nextScreen(currentId, nextId) {
  const current = document.getElementById(currentId);
  const next = document.getElementById(nextId);

  // Swap animation logic
  if (nextId === "screen-transition") {
    // Transition: Love Cat
    if (typeof catAnimationData !== "undefined")
      loadLocalLottie(catAnimationData);
  } else if (nextId === "screen-decoy") {
    // Decoy: Dancing Cat
    if (typeof danceCatAnimationData !== "undefined")
      loadLocalLottie(danceCatAnimationData);
  } else if (nextId === "screen-question") {
    // Question: Valentine's Day Animation
    if (typeof valentineAnimationData !== "undefined")
      loadLocalLottie(valentineAnimationData);
  }

  // Smooth exit
  current.style.transition = "opacity 0.4s ease, transform 0.4s ease";
  current.style.opacity = "0";
  current.style.transform = "translateY(-10px)";

  setTimeout(() => {
    current.classList.add("hidden");
    current.classList.remove("active");

    // Prepare enter
    next.classList.remove("hidden");
    next.classList.add("active");

    // Reset styles for next time
    next.style.opacity = "";
    next.style.transform = "";
  }, 400);
}

// --- Decoy Screen Special Transition ---
function decoyTransition() {
  const butterflyContainer = document.getElementById("butterfly-overlay");

  if (butterflyContainer && typeof magentaButterfliesData !== "undefined") {
    // Clear any existing animation and show
    butterflyContainer.innerHTML = "";
    butterflyContainer.classList.remove("hidden");

    const anim = lottie.loadAnimation({
      container: butterflyContainer,
      renderer: "svg",
      loop: false,
      autoplay: true,
      animationData: magentaButterfliesData,
      rendererSettings: {
        preserveAspectRatio: "xMidYMid slice",
      },
    });

    // Transition once the animation finishes naturally
    anim.addEventListener("complete", () => {
      butterflyContainer.classList.add("hidden");
      anim.destroy();
      nextScreen("screen-decoy", "screen-question");
    });
  } else {
    // Fallback if animation fails to load
    nextScreen("screen-decoy", "screen-question");
  }
}

// --- 'No' Button Logic (Escaping Cat) ---
const noBtnCatContainer = document.getElementById("no-btn-cat");
const noBtnMsg = document.getElementById("no-btn-msg");
let noCatAnim = null;
let hoverCount = 0;
let tapCount = 0;
let isFloating = false;

// Initialize Cat Animation (Paused)
function initNoCat() {
  if (
    typeof loadingCatAnimationData !== "undefined" &&
    typeof lottie !== "undefined"
  ) {
    noCatAnim = lottie.loadAnimation({
      container: noBtnCatContainer,
      renderer: "svg",
      loop: false,
      autoplay: false,
      animationData: loadingCatAnimationData,
    });
  }
}
// Init on load
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initNoCat);
} else {
  initNoCat();
}

function moveNoButton(e) {
  // Check if gave up (Mobile only)
  if (tapCount >= 3 && e.type === "touchstart") return;

  // 1. Play Cat Spin
  if (noCatAnim) {
    noCatAnim.goToAndPlay(0);
  }

  // 2. Reparent to Body (First time only)
  if (!isFloating) {
    isFloating = true;
    const rect = btnNo.getBoundingClientRect();
    btnNo.style.transition = "none";
    document.body.appendChild(btnNo);
    btnNo.style.position = "fixed";
    btnNo.style.left = rect.left + "px";
    btnNo.style.top = rect.top + "px";
    btnNo.style.zIndex = "50";
    btnNo.style.backgroundColor = "var(--card-bg)"; // Opaque bg

    // Setup message position
    document.body.appendChild(noBtnMsg);
    noBtnMsg.style.position = "fixed";
    noBtnMsg.style.zIndex = "49";

    void btnNo.offsetWidth; // Force reflow

    // Easing for "escape" feel
    btnNo.style.transition = "all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)";
    noBtnMsg.style.transition = "opacity 0.5s ease";
  }

  // 3. Calculate Movement
  const isTouch = e.type === "touchstart";
  if (isTouch) tapCount++;
  else hoverCount++;

  const btnRect = btnNo.getBoundingClientRect();

  // Determine Distance
  let jumpDist = 150; // Desktop default
  if (isTouch) jumpDist = 100; // Mobile default

  // Decay distance
  const decay = isTouch ? tapCount * 20 : hoverCount * 10;
  jumpDist = Math.max(20, jumpDist - decay);

  // Stop moving if gave up (Mobile 3rd tap)
  if (isTouch && tapCount >= 3) {
    // Show defeat message near button
    noBtnMsg.style.left = btnRect.left - 20 + "px";
    noBtnMsg.style.top = btnRect.bottom + 10 + "px";
    noBtnMsg.classList.remove("hidden");

    // Optional: switch cat to specific frame if possible, or just pause
    if (noCatAnim) noCatAnim.pause();
    return;
  }

  // Calculate Direction
  let newLeft, newTop;

  if (isTouch) {
    // Mobile: Diagonal Down-Right escape
    newLeft = btnRect.left + jumpDist * 0.8;
    newTop = btnRect.top + jumpDist * 0.8;
  } else {
    // Desktop: Repel from mouse
    let clientX =
      e.clientX || (e.touches ? e.touches[0].clientX : window.innerWidth / 2);
    let clientY =
      e.clientY || (e.touches ? e.touches[0].clientY : window.innerHeight / 2);

    const btnCenterX = btnRect.left + btnRect.width / 2;
    const btnCenterY = btnRect.top + btnRect.height / 2;

    let dirX = btnCenterX - clientX;
    let dirY = btnCenterY - clientY;

    const length = Math.sqrt(dirX * dirX + dirY * dirY);
    if (length === 0) {
      dirX = 1;
      dirY = 0;
    } else {
      dirX /= length;
      dirY /= length;
    }

    newLeft = btnRect.left + dirX * jumpDist;
    newTop = btnRect.top + dirY * jumpDist;
  }

  // 4. Wall Clamping
  const padding = 20;
  const maxLeft = window.innerWidth - btnRect.width - padding;
  const maxTop = window.innerHeight - btnRect.height - padding;

  if (newLeft < padding) newLeft = maxLeft - 50;
  if (newLeft > maxLeft) newLeft = padding + 50;
  if (newTop < padding) newTop = maxTop - 50;
  if (newTop > maxTop) newTop = padding + 50;

  // Apply
  btnNo.style.left = newLeft + "px";
  btnNo.style.top = newTop + "px";
}

// Interaction Listeners
btnNo.addEventListener("mouseover", moveNoButton);
btnNo.addEventListener("click", (e) => {
  e.preventDefault(); // Never clickable
  moveNoButton(e);
});
btnNo.addEventListener("touchstart", (e) => {
  e.preventDefault();
  moveNoButton(e);
});

// --- 'Yes' Button Logic ---
btnYes.addEventListener("click", () => {
  // 1. Remove the No button (it's irrelevant now!)
  if (btnNo) {
    // Fade it out first for polish
    btnNo.style.transition = "opacity 0.5s ease";
    btnNo.style.opacity = "0";
    btnNo.style.pointerEvents = "none";
    setTimeout(() => {
      if (btnNo.parentNode) btnNo.remove();
    }, 500);
  }

  // 2. Confetti Explosion
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
    colors: ["#FFD1DC", "#FFB7B2", "#E6E6FA", "#FFFFFF"],
  });

  // 3. Switch Hero Animation to Kawaii Love
  if (typeof kawaiiLoveData !== "undefined") {
    loadLocalLottie(kawaiiLoveData);
  }

  // 4. Trigger Butterfly Overlay on Card
  const butterflyContainer = document.getElementById("butterfly-overlay");
  if (butterflyContainer && typeof butterflyHeartsData !== "undefined") {
    butterflyContainer.classList.remove("hidden");
    const butterflyAnim = lottie.loadAnimation({
      container: butterflyContainer,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: butterflyHeartsData,
      rendererSettings: {
        preserveAspectRatio: "xMidYMid slice",
      },
    });

    // Stop and hide after 5 seconds
    setTimeout(() => {
      butterflyAnim.destroy();
      butterflyContainer.classList.add("hidden");
    }, 5000);
  }

  // 5. Show Success Screen
  nextScreen("screen-question", "screen-success");

  // 6. Fire more confetti periodically
  const duration = 3000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ["#FFD1DC", "#FFB7B2"],
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ["#FFD1DC", "#E6E6FA"],
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
});

// --- Easter Egg Logic (Long Click / Double Tap) ---
let pressTimer;

// Long Press (Desktop/Mobile)
lottieContainer.addEventListener("mousedown", () => {
  pressTimer = setTimeout(triggerEasterEgg, 1500); // 1.5s
});
lottieContainer.addEventListener("touchstart", () => {
  pressTimer = setTimeout(triggerEasterEgg, 1500);
});

// Cancel timer on release
["mouseup", "mouseleave", "touchend", "touchcancel"].forEach((evt) => {
  lottieContainer.addEventListener(evt, () => {
    clearTimeout(pressTimer);
  });
});

// Double Tap
let lastTap = 0;
lottieContainer.addEventListener("touchend", (e) => {
  const currentTime = new Date().getTime();
  const tapLength = currentTime - lastTap;
  if (tapLength < 500 && tapLength > 0) {
    triggerEasterEgg();
    e.preventDefault();
  }
  lastTap = currentTime;
});

function triggerEasterEgg() {
  easterEggOverlay.classList.remove("hidden");
}

// Close Easter Egg
easterEggOverlay.addEventListener("click", () => {
  easterEggOverlay.classList.add("hidden");
});
