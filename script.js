// ========= CONFIG =========
const WHATSAPP_NUMBER = "5511988194926";
const MUSIC_PREVIEW_MS = 20000;
// =========================

// ELEMENTOS
const cards = [...document.querySelectorAll(".card")];
const progressBar = document.getElementById("progressBar");
const toast = document.getElementById("toast");

let current = 0;
let currentAudio = null;
let audioTimeout = null;

// RESPOSTAS
const answers = {
  pedido: null,
  buque: null,
  sugestaoBuque: null,
  musica: null,
  sugestaoMusica: null,
  local: null,
  sugestaoLocal: null,
  alianca: null,
  sugestaoAlianca: null
};

// ================= PROGRESS =================
function setProgress() {
  const pct = ((current + 1) / cards.length) * 100;
  progressBar.style.width = `${pct}%`;
}

function showCard(index) {
  cards[current].classList.remove("active");
  current = index;
  cards[current].classList.add("active");
  setProgress();
}

setProgress();

// ================= PICKS =================
document.querySelectorAll(".pick").forEach(btn => {
  btn.addEventListener("click", () => {
    const grid = btn.closest(".grid");
    grid.querySelectorAll(".pick").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");

    const step = btn.closest(".card").dataset.step;
    const value = btn.dataset.pick;

    if (step === "2") answers.buque = value;
    if (step === "4") answers.local = value;
    if (step === "5") answers.alianca = value;
  });
});

// ================= MUSIC =================
document.querySelectorAll(".music").forEach(btn => {
  const audio = btn.querySelector("audio");
  const title = btn.dataset.musicTitle;

  btn.addEventListener("click", () => {

    // Se clicar na mesma música → pausa
    if (currentAudio === audio && !audio.paused) {
      stopAudio();
      return;
    }

    // Para qualquer outra música
    stopAudio();

    currentAudio = audio;
    answers.musica = `Música escolhida: ${title}`;

    audio.currentTime = 0;
    audio.play().catch(() => {});

    btn.classList.add("playing");

    // Limita a prévia
    audioTimeout = setTimeout(() => {
      stopAudio();
    }, MUSIC_PREVIEW_MS);
  });

  audio.addEventListener("ended", stopAudio);
});

function stopAudio() {
  if (!currentAudio) return;

  currentAudio.pause();
  currentAudio.currentTime = 0;

  document.querySelectorAll(".music").forEach(b => b.classList.remove("playing"));

  clearTimeout(audioTimeout);
  audioTimeout = null;
  currentAudio = null;
}

// ================= NEXT =================
document.querySelectorAll("[data-next]").forEach(btn => {
  btn.addEventListener("click", () => {
    const answer = btn.dataset.answer;
    if (answer) answers.pedido = answer;

    const inputSel = btn.dataset.suggest;
    const prefix = btn.dataset.prefix || "";

    if (inputSel) {
      const input = document.querySelector(inputSel);
      if (input && input.value.trim()) {
        const value = prefix + input.value.trim();
        if (inputSel === "#bouquetSuggestion") answers.sugestaoBuque = value;
        if (inputSel === "#musicSuggestion") answers.sugestaoMusica = value;
        if (inputSel === "#placeSuggestion") answers.sugestaoLocal = value;
      }
    }

    stopAudio();
    showCard(current + 1);
  });
});

// ================= FINISH =================
document.getElementById("finishBtn").addEventListener("click", () => {
  const ring = document.getElementById("ringSuggestion").value.trim();
  if (ring) answers.sugestaoAlianca = "Sugestão aliança: " + ring;

  toast.classList.add("show");

  const msg = encodeURIComponent(
    "💖 Respostas do Convite 💖\n\n" +
    Object.values(answers).filter(Boolean).join("\n")
  );

  setTimeout(() => {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");
  }, 600);
});
