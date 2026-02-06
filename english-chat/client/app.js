const statusEl = document.getElementById("status");
const voiceBox = document.getElementById("voiceBox");
const cancelBtn = document.getElementById("cancelBtn");

const socket = io(); // ✅ shu serverning o‘ziga ulanadi (localhost:3000)

let currentLevel = null;

document.querySelectorAll(".lvl").forEach(btn => {
  btn.addEventListener("click", async () => {
    const level = btn.dataset.level;
    currentLevel = level;

    statusEl.classList.add("waiting");
    statusEl.classList.remove("connected");
    statusEl.textContent = `Qidirilyapti (${level})... iltimos kuting`;
    voiceBox.classList.remove("active");
    cancelBtn.classList.add("show");

    socket.emit("find", level);
  });
});

cancelBtn.addEventListener("click", () => {
  socket.emit("cancel");
});

socket.on("waiting", ({ level }) => {
  statusEl.classList.add("waiting");
  statusEl.textContent = `Qidirilyapti (${level})...`;
});

socket.on("matched", async ({ level }) => {
  statusEl.classList.remove("waiting");
  statusEl.classList.add("connected");
  statusEl.textContent = `✅ Topildi (${level})! Gaplashishni boshlang 🎤`;

  // Hozircha test: faqat mikrofon ruxsatini so‘raydi (WebRTC to‘liq ulash keyingi bosqich)
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });
    voiceBox.classList.add("active");
  } catch (e) {
    voiceBox.classList.add("active");
    document.querySelector(".voice-text").textContent =
      "🎤 Mikrofon ruxsati berilmadi (Allow qilib ko‘ring)";
  }
});

socket.on("cancelled", () => {
  statusEl.classList.remove("waiting");
  statusEl.classList.remove("connected");
  statusEl.textContent = "Bekor qilindi. Darajani qayta tanlang.";
  voiceBox.classList.remove("active");
  cancelBtn.classList.remove("show");
});
