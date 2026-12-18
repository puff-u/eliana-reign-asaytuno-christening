(() => {
  "use strict";

  const EVENT_TARGET_ISO = "2026-12-26T09:00:00+08:00";
  const VENUE_ADDRESS = "St. Joseph Worker Parish, Banquerohan, Legazpi City";

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ========================================================================
     Toast Notification Helper
     ======================================================================== */
  const toastEl = qs("#toastNotice");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  /* ========================================================================
     Graceful Photo Loading (No Broken Image Icons Before Upload)
     ======================================================================== */
  function bindImageFallback(img, fallback, onMissing, onLoaded) {
    if (!img || !fallback) return;

    const markMissing = () => {
      img.hidden = true;
      fallback.hidden = false;
      if (onMissing) onMissing();
    };

    const markLoaded = () => {
      img.hidden = false;
      fallback.hidden = true;
      if (onLoaded) onLoaded();
    };

    img.addEventListener("error", markMissing);
    img.addEventListener("load", () => {
      if (img.naturalWidth > 0) markLoaded();
      else markMissing();
    });

    if (img.complete && img.naturalWidth === 0) {
      markMissing();
    }
  }

  function initPhotoFallbacks() {
    bindImageFallback(qs("#heroBabyPhoto"), qs("#heroPhotoFallback"));

    qsa("[data-photo-card]").forEach((card) => {
      const btn = qs(".gallery-photo-btn", card);
      const galleryNote = qs("#galleryNote");

      bindImageFallback(
        qs(".gallery-img", card),
        qs(".gallery-placeholder", card),
        () => {
          if (btn) btn.classList.add("is-placeholder");
          if (galleryNote) galleryNote.hidden = false;
        },
        () => {
          if (btn) btn.classList.remove("is-placeholder");
        }
      );
    });

    const qrTrigger = qs("#gcashQrTrigger");
    bindImageFallback(
      qs("#gcashQrImg"),
      qs("#gcashQrFallback"),
      () => {
        if (qrTrigger) qrTrigger.classList.add("is-placeholder");
      },
      () => {
        if (qrTrigger) qrTrigger.classList.remove("is-placeholder");
      }
    );
  }

  /* ========================================================================
     Lightbox Modal
     ======================================================================== */
  function initLightbox() {
    const lightbox = qs("#photoLightbox");
    const lightboxDialog = qs(".lightbox-dialog", lightbox);
    const lightboxImg = qs("#lightboxImage");
    const lightboxCaption = qs("#lightboxCaption");

    if (!lightbox || !lightboxImg || !lightboxCaption) return;

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    qsa("[data-lightbox-src]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.classList.contains("is-placeholder")) {
          const msg =
            btn.id === "gcashQrTrigger"
              ? "Add your GCash QR image at assets/images/gcash-qr.jpg."
              : "Upload Eliana's photo to preview it in the gallery.";
          showToast(msg);
          return;
        }
        const src = btn.getAttribute("data-lightbox-src");
        const caption = btn.getAttribute("data-lightbox-caption") || "";
        if (!src) return;

        const isQr = btn.id === "gcashQrTrigger";
        if (lightboxDialog) lightboxDialog.classList.toggle("is-qr", isQr);
        lightboxImg.src = isQr ? "assets/images/gcash-qr.jpg?v=2" : src;
        lightboxImg.alt = caption;
        lightboxCaption.textContent = caption;
        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
      });
    });

    qsa("[data-lightbox-close]", lightbox).forEach((el) => {
      el.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  /* ========================================================================
     Live Countdown Timer (Philippine Time: UTC+08:00)
     ======================================================================== */
  function initCountdown() {
    const daysEl = qs("#cdDays");
    const hoursEl = qs("#cdHours");
    const minutesEl = qs("#cdMinutes");
    const secondsEl = qs("#cdSeconds");
    const statusEl = qs("#countdownStatus");

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    const targetMs = new Date(EVENT_TARGET_ISO).getTime();

    const pad = (val) => String(Math.max(0, val)).padStart(2, "0");

    function updateCountdown() {
      const nowMs = Date.now();
      const diffMs = targetMs - nowMs;

      if (diffMs <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";

        if (statusEl) {
          const celebrationWindowMs = 6 * 60 * 60 * 1000;
          statusEl.textContent =
            Math.abs(diffMs) < celebrationWindowMs
              ? "Today is Eliana Reign's Christening Day!"
              : "Thank you for celebrating Eliana Reign's Christening with us!";
        }
        return false;
      }

      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);

      if (statusEl) {
        statusEl.textContent =
          days === 0
            ? "Just a few hours left until we celebrate!"
            : "Counting down the days until we celebrate together!";
      }
      return true;
    }

    const active = updateCountdown();
    if (active) {
      const intervalId = setInterval(() => {
        if (!updateCountdown()) {
          clearInterval(intervalId);
        }
      }, 1000);
    }
  }

  /* ========================================================================
     Copy Venue Address
     ======================================================================== */
  function initCopyAddress() {
    const copyBtn = qs("#copyAddressBtn");
    if (!copyBtn) return;

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(VENUE_ADDRESS);
        showToast("Venue address copied to clipboard!");
      } catch {
        const helper = document.createElement("textarea");
        helper.value = VENUE_ADDRESS;
        helper.setAttribute("readonly", "");
        helper.style.position = "absolute";
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
        showToast("Venue address copied to clipboard!");
      }
    });
  }

  /* ========================================================================
     Soft Lullaby Background Music Toggle (Self-Contained Web Audio API)
     ======================================================================== */
  function initMusicToggle() {
    const toggleBtn = qs("#musicToggle");
    if (!toggleBtn) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      toggleBtn.hidden = true;
      return;
    }

    let audioCtx = null;
    let masterGain = null;
    let melodyTimer = null;
    let isPlaying = false;
    let stepIndex = 0;

    // Soft music-box lullaby motif in F major (Hz frequencies, null = rest)
    const melody = [
      { freq: 440.0, dur: 0.48 }, // A4
      { freq: 440.0, dur: 0.48 }, // A4
      { freq: 523.25, dur: 0.9 }, // C5
      { freq: 440.0, dur: 0.48 }, // A4
      { freq: 440.0, dur: 0.48 }, // A4
      { freq: 523.25, dur: 0.9 }, // C5
      { freq: 440.0, dur: 0.45 }, // A4
      { freq: 523.25, dur: 0.45 }, // C5
      { freq: 698.46, dur: 0.65 }, // F5
      { freq: 659.25, dur: 0.6 }, // E5
      { freq: 587.33, dur: 0.55 }, // D5
      { freq: 587.33, dur: 0.55 }, // D5
      { freq: 523.25, dur: 0.95 }, // C5
      { freq: 392.0, dur: 0.48 }, // G4
      { freq: 440.0, dur: 0.48 }, // A4
      { freq: 466.16, dur: 0.7 }, // Bb4
      { freq: 392.0, dur: 0.65 }, // G4
      { freq: 392.0, dur: 0.48 }, // G4
      { freq: 440.0, dur: 0.48 }, // A4
      { freq: 466.16, dur: 0.85 }, // Bb4
      { freq: 392.0, dur: 0.45 }, // G4
      { freq: 466.16, dur: 0.45 }, // Bb4
      { freq: 659.25, dur: 0.6 }, // E5
      { freq: 587.33, dur: 0.55 }, // D5
      { freq: 523.25, dur: 0.6 }, // C5
      { freq: 659.25, dur: 0.6 }, // E5
      { freq: 698.46, dur: 1.15 } // F5
    ];

    function playChime(freq, duration) {
      if (!audioCtx || !masterGain || !isPlaying) return;

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const overtone = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = audioCtx.createGain();
      overtoneGain.gain.setValueAtTime(0.08, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + duration * 1.45);

      osc.connect(noteGain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + duration * 1.5);
      overtone.stop(now + duration * 1.5);
    }

    function scheduleNextNote() {
      if (!isPlaying) return;
      const note = melody[stepIndex % melody.length];
      stepIndex += 1;

      if (note.freq) {
        playChime(note.freq, note.dur);
      }

      melodyTimer = setTimeout(scheduleNextNote, note.dur * 1000);
    }

    async function startMusic() {
      if (!audioCtx) {
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.28;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }
      isPlaying = true;
      toggleBtn.classList.add("is-playing");
      toggleBtn.setAttribute("aria-pressed", "true");
      scheduleNextNote();
      showToast("Soft lullaby playing");
    }

    function stopMusic() {
      isPlaying = false;
      clearTimeout(melodyTimer);
      toggleBtn.classList.remove("is-playing");
      toggleBtn.setAttribute("aria-pressed", "false");
    }

    toggleBtn.addEventListener("click", () => {
      if (isPlaying) {
        stopMusic();
      } else {
        startMusic().catch(() => {
          showToast("Tap again to enable audio.");
        });
      }
    });
  }

  /* ========================================================================
     Navigation Drawer, Sticky Header & Scroll Reveal
     ======================================================================== */
  function initNavigationAndReveal() {
    const header = qs("#siteHeader");
    const burger = qs("#navBurger");
    const drawer = qs("#mobileDrawer");

    if (header) {
      const onScroll = () => {
        header.classList.toggle("scrolled", window.scrollY > 24);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    if (burger && drawer) {
      const closeDrawer = () => {
        drawer.hidden = true;
        burger.setAttribute("aria-expanded", "false");
      };

      burger.addEventListener("click", () => {
        const nextOpen = drawer.hidden;
        drawer.hidden = !nextOpen;
        burger.setAttribute("aria-expanded", String(nextOpen));
      });

      qsa("a", drawer).forEach((link) => {
        link.addEventListener("click", closeDrawer);
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth >= 920) closeDrawer();
      });
    }

    const revealItems = qsa(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );

      revealItems.forEach((el) => observer.observe(el));
    } else {
      revealItems.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ========================================================================
     Ambient Floating Butterflies, Petals & Sparkles
     ======================================================================== */
  function initAmbientDecorations() {
    const layer = qs("#ambientLayer");
    if (!layer) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const butterflySvg = `
      <svg viewBox="0 0 32 26" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 13 C6 2, 0 11, 11 16 C3 20, 9 25, 16 17 Z" fill="currentColor" fill-opacity="0.72" />
        <path d="M16 13 C26 2, 32 11, 21 16 C29 20, 23 25, 16 17 Z" fill="currentColor" fill-opacity="0.52" />
        <line x1="16" y1="9" x2="16" y2="20" stroke="#B6766D" stroke-width="1.1" stroke-linecap="round" />
      </svg>
    `;

    const totalParticles = window.innerWidth < 640 ? 8 : 16;

    for (let i = 0; i < totalParticles; i += 1) {
      const node = document.createElement("span");
      const roll = i % 5;

      if (roll === 0) {
        node.className = "ambient-particle ambient-butterfly";
        node.innerHTML = butterflySvg;
      } else if (roll === 1 || roll === 2) {
        node.className = "ambient-particle ambient-sparkle";
      } else {
        node.className = "ambient-particle ambient-petal";
        const size = 9 + (i % 7);
        node.style.width = `${size}px`;
        node.style.height = `${Math.round(size * 0.72)}px`;
      }

      node.style.left = `${(i * 19 + 7) % 96}%`;
      node.style.animationDuration = `${13 + (i % 8) * 2.2}s`;
      node.style.animationDelay = `${-(i * 1.9)}s`;
      node.style.setProperty("--drift-x", `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 9)}px`);
      node.style.setProperty("--spin", `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 8)}deg`);

      layer.appendChild(node);
    }

    document.addEventListener("visibilitychange", () => {
      layer.classList.toggle("is-paused", document.hidden);
    });
  }

  /* ========================================================================
     PWA Service Worker & Add-to-Home-Screen Support
     ======================================================================== */
  function initPwaSupport() {
    if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // Ignore registration errors when served in restricted previews
      });
    }

    const installBtn = qs("#installAppBtn");
    if (!installBtn) return;

    let deferredPrompt = null;

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredPrompt = event;
      installBtn.hidden = false;
    });

    installBtn.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === "accepted") {
        showToast("Invitation added to your home screen!");
      }
      deferredPrompt = null;
      installBtn.hidden = true;
    });

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      installBtn.hidden = true;
    });
  }

  /* ========================================================================
     Boot
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initPhotoFallbacks();
    initLightbox();
    initCountdown();
    initCopyAddress();
    initMusicToggle();
    initNavigationAndReveal();
    initAmbientDecorations();
    initPwaSupport();
  });
})();
