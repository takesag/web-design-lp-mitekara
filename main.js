/* ==========================================================================
   MITEKARA WEB — Interactive Scripts v2
   ========================================================================== */

/**
 * 公式LINEアカウントURL & パスワード保護設定
 */
const LINE_OFFICIAL_URL = "https://lin.ee/83sn7WB";
const PASS_HASH_HEX = "14cbad0759168800ca8861c92f81e34ff883d115eac11c9ac23e929439c21633";
const PASS_SESSION_KEY = "mitekara_lp_unlocked_v1";

// Compact pure-JS SHA-256 fallback (for non-secure file:// contexts where crypto.subtle is unavailable)
function sha256Fallback(ascii) {
  function rightRotate(v, a) { return (v >>> a) | (v << (32 - a)); }
  const maxWord = Math.pow(2, 32);
  let result = "";
  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += "\x80";
  while ((ascii.length % 64) - 56) ascii += "\x00";
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
      const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

async function computeSha256Hex(text) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const buf = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return sha256Fallback(text);
}

const DESIGN_SHOWCASE = {
  realestate: {
    img: "./assets/images/design-realestate.jpg",
    url: "the-residence.jp — ホテルライク不動産紹介デザイン案",
    cat: "ホテルライク不動産・建築",
    title: "上質なホテルライク空間を魅せる高級不動産サイト",
    alt: "ホテルライクな不動産紹介ホームページのデザイン案",
    isJpMockup: false
  },
  fitness: {
    img: "./assets/images/design-fitness.jpg",
    url: "form-training.jp — パーソナルジム制作サンプル",
    cat: "パーソナルジム・フィットネス",
    title: "一歩を後押しする力強いパーソナルジムWebデザイン",
    alt: "パーソナルジム（FORM）の日本語ホームページ制作サンプル",
    isJpMockup: true
  },
  salon: {
    img: "./assets/images/design-salon.jpg",
    url: "sui-hair.jp — 美容室制作サンプル",
    cat: "美容室・ヘアサロン",
    title: "似合わせとサロンの空気感が伝わる美容室Webデザイン",
    alt: "美容室（SUI HAIR）の日本語ホームページ制作サンプル",
    isJpMockup: true
  },
  cafe: {
    img: "./assets/images/design-cafe.jpg",
    url: "komorebi-coffee.jp — カフェ制作サンプル",
    cat: "カフェ・飲食店",
    title: "居心地とメニューの魅力まで伝わるカフェWebデザイン",
    alt: "カフェ（komorebi coffee）の日本語ホームページ制作サンプル",
    isJpMockup: true
  },
  clinic: {
    img: "./assets/images/design-clinic.jpg",
    url: "hikari-dental.jp — 歯科クリニック制作サンプル",
    cat: "歯科クリニック・医院",
    title: "はじめての方も予約しやすい安心感あるクリニックデザイン",
    alt: "歯科クリニック（ひかり歯科）の日本語ホームページ制作サンプル",
    isJpMockup: true
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // 0. Password Gate Controller
  const passwordGate = document.getElementById("passwordGate");
  const pwGateForm = document.getElementById("pwGateForm");
  const pwInput = document.getElementById("pwInput");
  const pwToggle = document.getElementById("pwToggle");
  const pwError = document.getElementById("pwError");
  const pwCard = passwordGate?.querySelector(".pw-card");

  const unlockPage = () => {
    document.body.classList.remove("is-locked");
    if (passwordGate) {
      passwordGate.classList.add("is-unlocked");
      setTimeout(() => passwordGate.remove(), 380);
    }
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  };

  try {
    if (sessionStorage.getItem(PASS_SESSION_KEY) === "1") {
      unlockPage();
    }
  } catch {
    // ignore storage restriction
  }

  pwToggle?.addEventListener("click", () => {
    if (!pwInput) return;
    const showing = pwInput.type === "text";
    pwInput.type = showing ? "password" : "text";
    pwToggle.textContent = showing ? "表示" : "非表示";
    pwInput.focus();
  });

  pwGateForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!pwInput) return;
    const entered = pwInput.value.trim();
    const hashed = await computeSha256Hex(entered);
    if (hashed === PASS_HASH_HEX) {
      try {
        sessionStorage.setItem(PASS_SESSION_KEY, "1");
      } catch {
        // ignore
      }
      unlockPage();
    } else {
      if (pwError) pwError.textContent = "パスワードが正しくありません。再度ご確認ください。";
      if (pwCard) {
        pwCard.classList.remove("is-shake");
        void pwCard.offsetWidth;
        pwCard.classList.add("is-shake");
      }
      pwInput.select();
    }
  });

  // Helper toast
  const showToast = (text) => {
    let toast = document.getElementById("copyToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "copyToast";
      toast.className = "copy-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add("is-show");
    setTimeout(() => toast.classList.remove("is-show"), 3200);
  };

  // 1. Sticky header scroll state
  const header = document.getElementById("siteHeader");
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  // 2. Mobile drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerLinks = document.querySelectorAll(".drawer-link");

  const setDrawerState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerState(!isOpen);
    });
    drawerLinks.forEach((link) => link.addEventListener("click", () => setDrawerState(false)));
  }

  // 3. PC & Mobile Horizontal Swipe Carousel Controller
  const carouselTrack = document.getElementById("carouselTrack");
  const carouselSlides = Array.from(document.querySelectorAll(".carousel-slide"));
  const carouselPrev = document.getElementById("carouselPrev");
  const carouselNext = document.getElementById("carouselNext");
  const carouselDots = Array.from(document.querySelectorAll(".carousel-dot"));
  const showcaseTabs = Array.from(document.querySelectorAll(".showcase-tab"));

  let currentSlide = 0;

  const setActiveUI = (index) => {
    currentSlide = index;
    carouselSlides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === index);
    });
    carouselDots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
    });
    showcaseTabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
  };

  const scrollToSlide = (index, smooth = true) => {
    if (!carouselTrack || carouselSlides.length === 0) return;
    const total = carouselSlides.length;
    const targetIdx = ((index % total) + total) % total;
    const slide = carouselSlides[targetIdx];
    const targetLeft =
      slide.offsetLeft - (carouselTrack.clientWidth - slide.offsetWidth) / 2;

    carouselTrack.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth ? "smooth" : "auto"
    });
    setActiveUI(targetIdx);
  };

  if (carouselTrack && carouselSlides.length > 0) {
    // Arrows
    carouselPrev?.addEventListener("click", () => scrollToSlide(currentSlide - 1));
    carouselNext?.addEventListener("click", () => scrollToSlide(currentSlide + 1));

    // Dots & Tabs
    carouselDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        scrollToSlide(parseInt(dot.dataset.goIndex || "0", 10));
      });
    });

    showcaseTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        scrollToSlide(parseInt(tab.dataset.goIndex || "0", 10));
      });
    });

    // Clicking an adjacent peeking slide brings it to center
    carouselSlides.forEach((slide, i) => {
      slide.addEventListener("click", (e) => {
        if (i !== currentSlide) {
          e.preventDefault();
          scrollToSlide(i);
        }
      });
    });

    // Sync active slide while swiping / scrolling horizontally
    let scrollTick = null;
    const detectCenteredSlide = () => {
      const trackCenter = carouselTrack.scrollLeft + carouselTrack.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;
      carouselSlides.forEach((slide, i) => {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        const dist = Math.abs(trackCenter - slideCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = i;
        }
      });
      setActiveUI(closestIdx);
    };

    carouselTrack.addEventListener(
      "scroll",
      () => {
        if (scrollTick) cancelAnimationFrame(scrollTick);
        scrollTick = requestAnimationFrame(detectCenteredSlide);
      },
      { passive: true }
    );

    // Desktop mouse drag-to-scroll support
    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragged = false;

    carouselTrack.addEventListener("mousedown", (e) => {
      if (e.target.closest("a, button")) return;
      isPointerDown = true;
      dragged = false;
      startX = e.pageX;
      startScrollLeft = carouselTrack.scrollLeft;
      carouselTrack.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", (e) => {
      if (!isPointerDown) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 6) dragged = true;
      carouselTrack.scrollLeft = startScrollLeft - dx * 1.15;
    });

    window.addEventListener("mouseup", () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      carouselTrack.classList.remove("is-dragging");
      if (dragged) {
        detectCenteredSlide();
        scrollToSlide(currentSlide, true);
      }
    });

    // Keyboard navigation when carousel is focused
    carouselTrack.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToSlide(currentSlide + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToSlide(currentSlide - 1);
      }
    });

    // Keep centered slide aligned on resize
    window.addEventListener("resize", () => scrollToSlide(currentSlide, false));
    // Ensure slide 0 starts cleanly centered
    scrollToSlide(0, false);
  }

  // 4. Always-Visible LINE CTA Handler & Modal
  const lineModal = document.getElementById("lineModal");
  const lineTemplateText = document.getElementById("lineTemplateText");
  const copyTemplateBtn = document.getElementById("copyTemplateBtn");
  const modalToFormBtn = document.getElementById("modalToFormBtn");
  const lineTriggers = document.querySelectorAll("[data-line-cta]");

  const openLineModal = (customMessage) => {
    if (LINE_OFFICIAL_URL) {
      window.open(LINE_OFFICIAL_URL, "_blank", "noopener,noreferrer");
      return;
    }
    if (!lineModal) return;
    if (customMessage && lineTemplateText) {
      lineTemplateText.value = customMessage;
    }
    lineModal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeLineModal = () => {
    if (!lineModal) return;
    lineModal.hidden = true;
    document.body.style.overflow = "";
  };

  lineTriggers.forEach((el) => {
    if (LINE_OFFICIAL_URL) {
      el.setAttribute("href", LINE_OFFICIAL_URL);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openLineModal();
      });
    }
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeLineModal);
  });

  modalToFormBtn?.addEventListener("click", () => {
    closeLineModal();
  });

  copyTemplateBtn?.addEventListener("click", async () => {
    if (!lineTemplateText) return;
    try {
      await navigator.clipboard.writeText(lineTemplateText.value);
      copyTemplateBtn.textContent = "コピーしました！ ✓";
      setTimeout(() => {
        copyTemplateBtn.textContent = "メッセージをコピーする";
      }, 2200);
    } catch {
      lineTemplateText.select();
      document.execCommand("copy");
      copyTemplateBtn.textContent = "コピーしました！ ✓";
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerState(false);
      closeLineModal();
    }
  });

  // 5. Scroll reveal
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 6. Number count-up animation
  const countEls = document.querySelectorAll(".count-up");
  if ("IntersectionObserver" in window && countEls.length > 0) {
    const animateCount = (el) => {
      const target = parseFloat(el.dataset.target || "0");
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      if (target === 0) {
        el.textContent = "0";
        return;
      }
      const duration = 900;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        el.textContent = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = decimals > 0 ? target.toFixed(decimals) : target.toString();
        }
      };
      requestAnimationFrame(step);
    };

    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    countEls.forEach((el) => countObserver.observe(el));
  }

  // 7. Interactive Pricing Simulator -> LINE or Form
  const BASE_PRICE = 28000;
  const simCheckboxes = document.querySelectorAll("#simulatorOptions input[type='checkbox']");
  const simTotalEl = document.getElementById("simTotal");
  const applySimBtn = document.getElementById("applySimulatorBtn");
  const applySimLineBtn = document.getElementById("applySimLineBtn");
  const selectedOptionsInput = document.getElementById("selectedOptions");

  const calculateEstimate = () => {
    let total = BASE_PRICE;
    const chosen = [];
    simCheckboxes.forEach((cb) => {
      if (cb.checked) {
        total += parseInt(cb.value, 10) || 0;
        if (cb.dataset.name) chosen.push(cb.dataset.name);
      }
    });
    if (simTotalEl) {
      simTotalEl.textContent = total.toLocaleString("ja-JP");
    }
    return { total, chosen };
  };

  simCheckboxes.forEach((cb) => cb.addEventListener("change", calculateEstimate));

  applySimLineBtn?.addEventListener("click", async () => {
    const { total, chosen } = calculateEstimate();
    const optText = chosen.length > 0 ? chosen.join(" / ") : "基本プランのみ";
    const msg =
      `無料デザイン見本とお見積りをお願いします！\n` +
      `・業種：\n` +
      `・理想の雰囲気（ホテルライク／シンプル等）：\n` +
      `・シミュレーター選択：${optText}（目安：約${total.toLocaleString("ja-JP")}円）`;
    if (LINE_OFFICIAL_URL) {
      try {
        await navigator.clipboard.writeText(msg);
        showToast("見積もり内容をコピーしました！LINEに貼り付けて送信してください");
      } catch {
        // clipboard optional
      }
      window.open(LINE_OFFICIAL_URL, "_blank", "noopener,noreferrer");
      return;
    }
    openLineModal(msg);
  });

  applySimBtn?.addEventListener("click", () => {
    const { total, chosen } = calculateEstimate();
    const summaryText =
      chosen.length > 0
        ? `基本プラン＋${chosen.join(" / ")}（目安：約${total.toLocaleString("ja-JP")}円）`
        : `基本プランのみ（目安：${BASE_PRICE.toLocaleString("ja-JP")}円〜）`;

    if (selectedOptionsInput) {
      selectedOptionsInput.value = summaryText;
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("clientName")?.focus(), 600);
  });

  // 8. FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-q")?.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 9. Contact Form validation
  const contactForm = document.getElementById("contactForm");
  const formError = document.getElementById("formError");
  const formSuccess = document.getElementById("formSuccess");
  const successSummary = document.getElementById("successSummary");
  const resetFormBtn = document.getElementById("resetFormBtn");

  if (contactForm && formSuccess) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (formError) formError.textContent = "";

      const name = document.getElementById("clientName")?.value.trim() || "";
      const email = document.getElementById("clientEmail")?.value.trim() || "";
      const businessType = document.getElementById("businessType")?.value.trim() || "";
      const deadline = document.getElementById("deadline")?.value.trim() || "";
      const options = document.getElementById("selectedOptions")?.value.trim() || "基本プラン（28,000円〜）";
      const message = document.getElementById("message")?.value.trim() || "";

      if (!name || !email || !businessType || !message) {
        if (formError) {
          formError.textContent = "必須項目（お名前・メールアドレス・業種・ご要望）をご入力ください。";
        }
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formError) {
          formError.textContent = "正しい形式のメールアドレスをご入力ください。";
        }
        return;
      }

      if (successSummary) {
        successSummary.textContent =
          `お名前：${name}\n` +
          `メール：${email}\n` +
          `業種：${businessType}\n` +
          `希望納期：${deadline}\n` +
          `ご検討内容：${options}`;
      }

      contactForm.hidden = true;
      formSuccess.hidden = false;
    });

    resetFormBtn?.addEventListener("click", () => {
      contactForm.reset();
      contactForm.hidden = false;
      formSuccess.hidden = true;
    });
  }

  // 10. Footer year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
