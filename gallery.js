/* ==========================================================================
   MITEKARA WEB — Design Catalog Gallery Scripts (40 Designs)
   ========================================================================== */

const ASSET_VERSION = "20261223";
const withVer = (url) => `${url}?v=${ASSET_VERSION}`;

const LINE_OFFICIAL_URL = "https://lin.ee/83sn7WB";
const PASS_HASH_HEX = "14cbad0759168800ca8861c92f81e34ff883d115eac11c9ac23e929439c21633";
const PASS_SESSION_KEY = "mitekara_lp_unlocked_v1";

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

const CATALOG_ITEMS = [
  // === 特選・新作ハイクオリティ＆ラグジュアリー（10点） ===
  { no: "01", title: "ホテルライク高級不動産｜都会の邸宅を魅せるデザイン", cat: "ホテルライク・不動産", tags: ["luxury", "architecture"], img: "./assets/gallery/lux-01-realestate.jpg", featured: "人気No.1", square: false },
  { no: "02", title: "プライベートサウナ＆スパ｜静寂と高級感のダークWebデザイン", cat: "ホテルライク・スパ", tags: ["luxury", "beauty"], img: "./assets/gallery/new-01-sauna.png", featured: "NEW", square: false },
  { no: "03", title: "高級割烹・モダンダイニング｜縦書き明朝で魅せる和モダン", cat: "ホテルライク・飲食", tags: ["luxury", "food"], img: "./assets/gallery/new-02-dining.png", featured: "NEW", square: false },
  { no: "04", title: "高級注文住宅・別荘建築｜光と余白の建築エディトリアル", cat: "ホテルライク・建築", tags: ["luxury", "architecture"], img: "./assets/gallery/new-03-villa.png", featured: "NEW", square: false },
  { no: "05", title: "DX・経営コンサル法人｜知性と実装力を伝えるBtoBサイト", cat: "法人・コンサル", tags: ["luxury", "business"], img: "./assets/gallery/new-04-corporate.png", featured: "NEW", square: false },
  { no: "06", title: "表参道エステ・肌質改善サロン｜アーチ窓と自然光の上質設計", cat: "ホテルライク・美容", tags: ["luxury", "beauty"], img: "./assets/gallery/new-05-esthetic.png", featured: "NEW", square: false },
  { no: "07", title: "ブティックジム｜ダーク空間×力強いタイポグラフィ", cat: "フィットネス・ジム", tags: ["luxury", "beauty"], img: "./assets/gallery/lux-02-fitness.jpg", featured: "特選", square: false },
  { no: "08", title: "青山ヘアサロン｜ファッション誌のような余白と透明感", cat: "美容室・サロン", tags: ["luxury", "beauty"], img: "./assets/gallery/lux-03-salon.jpg", featured: "特選", square: false },
  { no: "09", title: "アルチザンカフェ＆ビストロ｜温もりある世界観の店舗サイト", cat: "カフェ・飲食", tags: ["luxury", "food"], img: "./assets/gallery/lux-04-cafe.jpg", featured: "特選", square: false },
  { no: "10", title: "美容皮膚科・ウェルネスクリニック｜大理石調の清潔感デザイン", cat: "美容医療・クリニック", tags: ["luxury", "business"], img: "./assets/gallery/lux-05-clinic.jpg", featured: "特選", square: false },

  // === 全30業種 日本語サンプルコレクション ===
  { no: "11", title: "パーソナルジム｜一歩を後押しするWebデザイン", cat: "ジム・フィットネス", tags: ["beauty"], img: "./assets/gallery/cc-24.jpg", square: true },
  { no: "12", title: "美容室｜似合わせが伝わるWebデザイン", cat: "美容室・サロン", tags: ["beauty"], img: "./assets/gallery/cc-21.jpg", square: true },
  { no: "13", title: "カフェ｜居心地まで伝わるWebデザイン", cat: "カフェ・飲食", tags: ["food"], img: "./assets/gallery/cc-16.jpg", square: true },
  { no: "14", title: "歯科クリニック｜安心感を伝えるWebデザイン", cat: "クリニック・医院", tags: ["business"], img: "./assets/gallery/cc-22.jpg", square: true },
  { no: "15", title: "旅館・温泉｜滞在を想像させるWebデザイン", cat: "ホテルライク・宿泊", tags: ["luxury", "food"], img: "./assets/gallery/cc-23.jpg", square: true },
  { no: "16", title: "ブライダル｜特別な一日を描くWebデザイン", cat: "ブライダル・高級", tags: ["luxury", "business"], img: "./assets/gallery/cc-29.jpg", square: true },
  { no: "17", title: "建築設計事務所｜写真と余白で魅せるWebデザイン", cat: "建築・設計", tags: ["luxury", "architecture"], img: "./assets/gallery/cc-01.jpg", square: true },
  { no: "18", title: "不動産｜街の魅力から探せるWebデザイン", cat: "不動産", tags: ["architecture"], img: "./assets/gallery/cc-26.jpg", square: true },
  { no: "19", title: "和食店｜季節の一皿が主役のWebデザイン", cat: "和食・飲食", tags: ["food"], img: "./assets/gallery/cc-17.jpg", square: true },
  { no: "20", title: "ネイルサロン｜やわらかな雰囲気のWebデザイン", cat: "美容・サロン", tags: ["beauty"], img: "./assets/gallery/cc-18.jpg", square: true },
  { no: "21", title: "ベーカリー｜焼きたてが伝わるWebデザイン", cat: "飲食・ベーカリー", tags: ["food"], img: "./assets/gallery/cc-27.jpg", square: true },
  { no: "22", title: "多言語の店舗HP｜4か国語で伝わるWebデザイン", cat: "インバウンド・店舗", tags: ["food", "business"], img: "./assets/gallery/cc-20.jpg", square: true },
  { no: "23", title: "士業・事務所｜信頼感を伝えるWebデザイン", cat: "士業・法人", tags: ["business"], img: "./assets/gallery/cc-19.jpg", square: true },
  { no: "24", title: "店舗内装｜雑誌のように魅せるWebデザイン", cat: "建築・内装", tags: ["architecture"], img: "./assets/gallery/cc-05.jpg", square: true },
  { no: "25", title: "住宅リノベ｜暮らしに寄り添うWebデザイン", cat: "不動産・リノベ", tags: ["architecture"], img: "./assets/gallery/cc-13.jpg", square: true },
  { no: "26", title: "建材ショールーム｜素材が主役のWebデザイン", cat: "建築・ショールーム", tags: ["architecture"], img: "./assets/gallery/cc-15.jpg", square: true },
  { no: "27", title: "花屋｜季節の花が主役のWebデザイン", cat: "店舗・フラワー", tags: ["business"], img: "./assets/gallery/cc-25.jpg", square: true },
  { no: "28", title: "ペットサロン｜やさしく楽しいWebデザイン", cat: "店舗・ペット", tags: ["beauty", "business"], img: "./assets/gallery/cc-28.jpg", square: true },
  { no: "29", title: "保育園｜毎日の様子が伝わるWebデザイン", cat: "教育・施設", tags: ["business"], img: "./assets/gallery/cc-30.jpg", square: true },
  { no: "30", title: "造園会社｜緑と光を感じるWebデザイン", cat: "建築・造園", tags: ["architecture"], img: "./assets/gallery/cc-08.jpg", square: true },
  { no: "31", title: "左官・木工｜手仕事を伝えるWebデザイン", cat: "建築・職人", tags: ["architecture"], img: "./assets/gallery/cc-03.jpg", square: true },
  { no: "32", title: "建設会社の採用｜人が主役のWebデザイン", cat: "法人・採用サイト", tags: ["architecture", "business"], img: "./assets/gallery/cc-06.jpg", square: true },
  { no: "33", title: "外壁塗装｜色選びを楽しむWebデザイン", cat: "建築・リフォーム", tags: ["architecture"], img: "./assets/gallery/cc-07.jpg", square: true },
  { no: "34", title: "設備会社｜困りごとから探せるWebデザイン", cat: "工事・サービス", tags: ["architecture"], img: "./assets/gallery/cc-04.jpg", square: true },
  { no: "35", title: "電気工事会社｜ブルーが映えるWebデザイン", cat: "工事・法人", tags: ["architecture"], img: "./assets/gallery/cc-09.jpg", square: true },
  { no: "36", title: "屋根工事会社｜構造を見せるWebデザイン", cat: "工事・建築", tags: ["architecture"], img: "./assets/gallery/cc-10.jpg", square: true },
  { no: "37", title: "鉄骨・金属加工｜質感で魅せるWebデザイン", cat: "製造・法人", tags: ["architecture", "business"], img: "./assets/gallery/cc-11.jpg", square: true },
  { no: "38", title: "防水工事｜相談しやすいWebデザイン", cat: "工事・メンテナンス", tags: ["architecture"], img: "./assets/gallery/cc-12.jpg", square: true },
  { no: "39", title: "看板・サイン会社｜大胆なWebデザイン", cat: "制作・サイン", tags: ["architecture", "business"], img: "./assets/gallery/cc-14.jpg", square: true },
  { no: "40", title: "解体・土木会社｜力強いWebデザイン", cat: "建設・土木", tags: ["architecture"], img: "./assets/gallery/cc-02.jpg", square: true }
];

document.addEventListener("DOMContentLoaded", () => {
  // 1. Shared Password Gate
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
  };

  try {
    if (sessionStorage.getItem(PASS_SESSION_KEY) === "1") {
      unlockPage();
    }
  } catch {
    // ignore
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
    const hashed = await computeSha256Hex(pwInput.value.trim());
    if (hashed === PASS_HASH_HEX) {
      try { sessionStorage.setItem(PASS_SESSION_KEY, "1"); } catch {}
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

  // Toast helper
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

  // 2. Render & Filter Catalog Grid
  const grid = document.getElementById("catalogGrid");
  const countEl = document.getElementById("catalogCount");
  const filterTabs = document.querySelectorAll(".filter-tab");

  // Modal elements
  const modal = document.getElementById("designModal");
  const dmImg = document.getElementById("dmImg");
  const dmNum = document.getElementById("dmNum");
  const dmCat = document.getElementById("dmCat");
  const dmTitle = document.getElementById("dmTitle");
  const dmOrderBtn = document.getElementById("dmOrderLineBtn");
  let activeItem = null;

  const openModal = (item) => {
    activeItem = item;
    if (dmImg) {
      dmImg.src = withVer(item.img);
      dmImg.alt = item.title;
    }
    if (dmNum) dmNum.textContent = `No.${item.no}`;
    if (dmCat) dmCat.textContent = item.cat;
    if (dmTitle) dmTitle.textContent = item.title;
    if (dmOrderBtn) {
      dmOrderBtn.textContent = `No.${item.no} をコピーしてLINEで無料見本を依頼する`;
    }
    if (modal) {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    }
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-close-dm]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  dmOrderBtn?.addEventListener("click", async () => {
    if (!activeItem) return;
    const msg =
      `【無料見本・お見積り希望】\n` +
      `カタログの「No.${activeItem.no}：${activeItem.title}」の雰囲気が気に入りました！\n` +
      `・自分の業種／屋号：\n` +
      `この雰囲気をベースに無料見本をお願いします。`;
    try {
      await navigator.clipboard.writeText(msg);
      showToast(`No.${activeItem.no} の希望文をコピーしました！LINEに貼り付けて送信してください`);
    } catch {
      // optional
    }
    window.open(LINE_OFFICIAL_URL, "_blank", "noopener,noreferrer");
  });

  const renderItems = (cat) => {
    if (!grid) return;
    const list =
      cat === "all"
        ? CATALOG_ITEMS
        : CATALOG_ITEMS.filter((it) => it.tags.includes(cat));

    if (countEl) {
      countEl.innerHTML = `表示中：<strong>${list.length}</strong>件のデザイン見本`;
    }

    grid.innerHTML = "";
    list.forEach((item) => {
      const card = document.createElement("article");
      card.className = "catalog-card";
      card.innerHTML = `
        <div class="cc-thumb ${item.square ? "is-square" : ""}">
          <img src="${withVer(item.img)}" alt="${item.title}" loading="lazy" />
          <span class="cc-num">No.${item.no}</span>
          ${item.featured ? `<span class="cc-featured">${item.featured}</span>` : ""}
        </div>
        <div class="cc-body">
          <span class="cc-cat">${item.cat}</span>
          <h3 class="cc-title">${item.title}</h3>
          <div class="cc-foot">
            <span>この雰囲気で見本0円</span>
            <span class="cc-zoom">拡大・選択 →</span>
          </div>
        </div>
      `;
      card.addEventListener("click", () => openModal(item));
      grid.appendChild(card);
    });
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderItems(tab.dataset.cat || "all");
    });
  });

  renderItems("all");

  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
