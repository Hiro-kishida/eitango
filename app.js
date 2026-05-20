const STORAGE_KEY = "story-vocab-progress-v1";

let words = [];
let progress = loadProgress();
let deferredInstallPrompt = null;

const cardsEl = document.querySelector("#cards");
const emptyStateEl = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const worldFilter = document.querySelector("#worldFilter");
const modeSelect = document.querySelector("#modeSelect");
const totalCount = document.querySelector("#totalCount");
const knownCount = document.querySelector("#knownCount");
const weakCount = document.querySelector("#weakCount");
const installButton = document.querySelector("#installButton");

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

installButton?.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installButton.hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js");
  });
}

async function init() {
  try {
    const response = await fetch("./words.json", { cache: "no-store" });
    if (!response.ok) throw new Error("words.jsonを読み込めませんでした。");
    words = await response.json();
    buildWorldFilter(words);
    bindEvents();
    render();
  } catch (error) {
    cardsEl.innerHTML = `
      <article class="card">
        <h2>読み込みエラー</h2>
        <p>${escapeHtml(error.message)}</p>
        <p>GitHub Pagesにアップロードしたファイル名が正しいか確認してください。</p>
      </article>
    `;
  }
}

function bindEvents() {
  searchInput.addEventListener("input", render);
  worldFilter.addEventListener("change", render);
  modeSelect.addEventListener("change", render);
}

function buildWorldFilter(list) {
  const worlds = Array.from(new Set(list.map(item => item.world).filter(Boolean))).sort();
  worlds.forEach(world => {
    const option = document.createElement("option");
    option.value = world;
    option.textContent = world;
    worldFilter.appendChild(option);
  });
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedWorld = worldFilter.value;
  const mode = modeSelect.value;

  const filtered = words.filter(item => {
    const p = progress[item.id] || {};
    const haystack = [
      item.word,
      item.meaning,
      item.pattern,
      item.sentence,
      item.translation,
      item.story,
      item.world,
      item.level,
      ...(item.tags || [])
    ].join(" ").toLowerCase();

    if (query && !haystack.includes(query)) return false;
    if (selectedWorld && item.world !== selectedWorld) return false;
    if (mode === "review" && !p.known) return false;
    if (mode === "weak" && !p.weak) return false;
    return true;
  });

  totalCount.textContent = words.length;
  knownCount.textContent = Object.values(progress).filter(item => item.known).length;
  weakCount.textContent = Object.values(progress).filter(item => item.weak).length;

  emptyStateEl.hidden = filtered.length > 0;
  cardsEl.innerHTML = filtered.map(createCard).join("");

  document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", handleAction);
  });
}

function createCard(item) {
  const p = progress[item.id] || {};
  const knownClass = p.known ? "known" : "";
  const weakClass = p.weak ? "weak" : "";
  const weakActive = p.weak ? "active" : "";

  return `
    <article class="card" data-id="${escapeHtml(item.id)}">
      <div class="card-top">
        <div class="word-block">
          <h2 class="word">${escapeHtml(item.word)}</h2>
          <p class="meta">
            <span class="badge">${escapeHtml(item.world || "未分類")}</span>
            <span>${escapeHtml(item.level || "")}</span>
          </p>
        </div>
        <div class="actions">
          <button class="icon-button ${weakActive}" data-action="toggleWeak" data-id="${escapeHtml(item.id)}">
            ${p.weak ? "苦手中" : "苦手に入れる"}
          </button>
        </div>
      </div>

      <div class="sections">
        <details>
          <summary>意味を見る</summary>
          <div class="detail-content">${escapeHtml(item.meaning)}</div>
        </details>

        <details>
          <summary>型を見る</summary>
          <div class="detail-content"><strong>${escapeHtml(item.pattern || "")}</strong></div>
        </details>

        <details>
          <summary>ラスト一文を見る</summary>
          <div class="detail-content">
            <div class="sentence">${escapeHtml(item.sentence)}</div>
            <div class="translation">${escapeHtml(item.translation || "")}</div>
          </div>
        </details>

        <details>
          <summary>物語を見る</summary>
          <div class="detail-content">${escapeHtml(item.story || "")}</div>
        </details>
      </div>

      <div class="check-row">
        <button class="check-button ${knownClass}" data-action="toggleKnown" data-id="${escapeHtml(item.id)}">
          ${p.known ? "覚えた ✓" : "覚えたらチェック"}
        </button>
        <button class="weak-button ${weakClass}" data-action="toggleWeak" data-id="${escapeHtml(item.id)}">
          ${p.weak ? "苦手から外す" : "まだ不安"}
        </button>
      </div>
    </article>
  `;
}

function handleAction(event) {
  const action = event.currentTarget.dataset.action;
  const id = event.currentTarget.dataset.id;

  if (!progress[id]) {
    progress[id] = { known: false, weak: false };
  }

  if (action === "toggleKnown") {
    progress[id].known = !progress[id].known;
    if (progress[id].known) progress[id].weak = false;
  }

  if (action === "toggleWeak") {
    progress[id].weak = !progress[id].weak;
    if (progress[id].weak) progress[id].known = false;
  }

  saveProgress();
  render();
}

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

init();
