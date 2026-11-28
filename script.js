const tabs = [...document.querySelectorAll(".tab")];
const cards = [...document.querySelectorAll(".lesson-card")];
const plantCards = [...document.querySelectorAll(".plant-card")];
const factBox = document.getElementById("factBox");

const facts = {
  flower: ["Flower fact", "The flower makes seeds so new plants can grow."],
  leaf: ["Leaf fact", "Leaves use sunlight to make food for the plant."],
  stem: ["Stem fact", "The stem carries water and supports the plant."],
  root: ["Root fact", "Roots take in water and hold the plant in the soil."]
};

function showSection(sectionId) {
  cards.forEach(card => card.classList.toggle("active", card.id === sectionId));
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.section === sectionId));
  const sectionIndex = ["learn", "explore", "quiz", "finished"].indexOf(sectionId);
  tabs.forEach((tab, index) => tab.classList.toggle("complete", index < sectionIndex));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

tabs.forEach(tab => tab.addEventListener("click", () => showSection(tab.dataset.section)));

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => showSection(button.dataset.next));
});

document.querySelectorAll("[data-back]").forEach(button => {
  button.addEventListener("click", () => showSection(button.dataset.back));
});

plantCards.forEach(card => {
  card.addEventListener("click", () => {
    plantCards.forEach(item => item.classList.remove("selected"));
    card.classList.add("selected");
    const [title, text] = facts[card.dataset.part];
    factBox.innerHTML = `
      <span class="fact-icon">💡</span>
      <div><strong>${title}</strong><p>${text}</p></div>
    `;
  });
});

const choices = [...document.querySelectorAll(".choice-card")];
const growthMessage = document.getElementById("growthMessage");
const seedling = document.getElementById("seedling");
const exploreContinue = document.getElementById("exploreContinue");

choices.forEach(choice => {
  choice.addEventListener("click", () => {
    choice.classList.toggle("selected");
    const selected = document.querySelectorAll(".choice-card.selected").length;
    if (selected === 4) {
      growthMessage.textContent = "Great job! The plant has everything it needs.";
      seedling.classList.add("growing");
      exploreContinue.disabled = false;
    } else {
      growthMessage.textContent = `${selected} of 4 needs selected — keep going!`;
      seedling.classList.remove("growing");
      exploreContinue.disabled = true;
    }
  });
});

const questions = [
  {
    question: "Which plant part takes in water from the soil?",
    answers: [["Flower", "wrong"], ["Leaf", "wrong"], ["Roots", "correct"], ["Stem", "wrong"]],
    feedback: "Correct — roots absorb water!"
  },
  {
    question: "Which plant part makes food using sunlight?",
    answers: [["Flower", "wrong"], ["Leaves", "correct"], ["Roots", "wrong"], ["Stem", "wrong"]],
    feedback: "Correct — leaves make food!"
  },
  {
    question: "What is the main job of a flower?",
    answers: [["Hold the soil", "wrong"], ["Make seeds", "correct"], ["Drink water", "wrong"], ["Catch the wind", "wrong"]],
    feedback: "Correct — flowers help make seeds!"
  }
];

let questionIndex = 0;
let answered = false;
const questionText = document.getElementById("questionText");
const answers = document.getElementById("answers");
const answerFeedback = document.getElementById("answerFeedback");
const quizNext = document.getElementById("quizNext");
const quizDots = [...document.querySelectorAll(".quiz-dot")];

function renderQuestion() {
  const item = questions[questionIndex];
  answered = false;
  questionText.textContent = item.question;
  answerFeedback.textContent = "";
  quizNext.disabled = true;
  quizDots.forEach((dot, index) => {
    dot.classList.toggle("current", index === questionIndex);
    dot.classList.toggle("done", index < questionIndex);
  });
  answers.innerHTML = item.answers.map(([text, result], index) =>
    `<button type="button" data-answer="${result}"><span>${"ABCD"[index]}</span>${text}</button>`
  ).join("");
  answers.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => selectAnswer(button));
  });
}

function selectAnswer(button) {
  if (answered) return;
  answered = true;
  answers.querySelectorAll("button").forEach(item => item.disabled = true);
  const correct = button.dataset.answer === "correct";
  button.classList.add(correct ? "correct" : "incorrect");
  if (!correct) {
    answers.querySelector("[data-answer='correct']").classList.add("correct");
  }
  answerFeedback.textContent = correct ? questions[questionIndex].feedback : "Good try — the green answer shows the clue!";
  quizNext.disabled = false;
  quizNext.textContent = questionIndex === questions.length - 1 ? "Finish →" : "Next →";
}

quizNext.addEventListener("click", () => {
  if (questionIndex < questions.length - 1) {
    questionIndex += 1;
    renderQuestion();
  } else {
    document.getElementById("progressCount").textContent = "5";
    document.querySelector(".ring-value").style.strokeDashoffset = "0";
    showSection("finished");
  }
});

document.getElementById("replayButton").addEventListener("click", () => {
  questionIndex = 0;
  choices.forEach(choice => choice.classList.remove("selected"));
  seedling.classList.remove("growing");
  exploreContinue.disabled = true;
  growthMessage.textContent = "Select all four needs to help the seedling grow!";
  document.getElementById("progressCount").textContent = "2";
  document.querySelector(".ring-value").style.strokeDashoffset = "68";
  renderQuestion();
  showSection("learn");
});

const videoPlayer = document.getElementById("videoPlayer");
const videoPlay = document.getElementById("videoPlay");
const videoTime = document.getElementById("videoTime");
const videoTrack = document.getElementById("videoTrack");
const videoTrackFill = document.getElementById("videoTrackFill");
const videoChapter = document.getElementById("videoChapter");
const videoFullscreen = document.getElementById("videoFullscreen");
const videoSlides = [...document.querySelectorAll(".video-slide")];
const videoDuration = 100;
let videoPosition = 0;
let videoPlaying = false;
let videoTimer = null;

function formatVideoTime(seconds) {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  return `${minutes}:${String(whole % 60).padStart(2, "0")}`;
}

function showVideoSlide(index) {
  videoSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === index);
  });
  videoChapter.textContent = `Chapter ${index + 1} / 4`;
}

function updateVideo() {
  const percent = Math.round((videoPosition / videoDuration) * 100);
  videoTrackFill.style.width = `${percent}%`;
  videoTrack.setAttribute("aria-valuenow", String(percent));
  videoTime.textContent = `${formatVideoTime(videoPosition)} / 1:40`;
  showVideoSlide(Math.min(3, Math.floor(videoPosition / 25)));

  if (videoPosition >= videoDuration) {
    pauseVideo();
  }
}

function playVideo() {
  if (videoPosition >= videoDuration) videoPosition = 0;
  videoPlaying = true;
  videoPlay.textContent = "❚❚";
  videoPlay.setAttribute("aria-label", "Pause video");
  videoTimer = window.setInterval(() => {
    videoPosition += 1;
    updateVideo();
  }, 1000);
}

function pauseVideo() {
  videoPlaying = false;
  videoPlay.textContent = "▶";
  videoPlay.setAttribute("aria-label", "Play video");
  window.clearInterval(videoTimer);
  videoTimer = null;
}

videoPlay.addEventListener("click", () => {
  if (videoPlaying) pauseVideo();
  else playVideo();
});

videoTrack.addEventListener("click", event => {
  const bounds = videoTrack.getBoundingClientRect();
  const percent = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
  videoPosition = Math.round(percent * videoDuration);
  updateVideo();
});

videoTrack.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  videoPosition = Math.max(0, Math.min(videoDuration, videoPosition + (event.key === "ArrowRight" ? 5 : -5)));
  updateVideo();
});

videoFullscreen.addEventListener("click", async () => {
  if (!document.fullscreenElement) {
    await videoPlayer.requestFullscreen();
  } else {
    await document.exitFullscreen();
  }
});

document.querySelectorAll(".choose-option").forEach(option => {
  option.addEventListener("click", () => {
    document.querySelectorAll(".choose-option").forEach(item => item.classList.remove("correct", "incorrect"));
    const feedback = document.getElementById("chooseFeedback");
    if (option.dataset.good === "true") {
      option.classList.add("correct");
      feedback.textContent = "Correct! Glass lets light through.";
    } else {
      option.classList.add("incorrect");
      feedback.textContent = "Try again — we need to see through a window.";
    }
  });
});

const sheetOverlay = document.getElementById("powerpointSheetOverlay");
const sheetDialog = sheetOverlay.querySelector(".sheet-dialog");
const learningNotes = document.getElementById("learningNotes");
const sheetSaveStatus = document.getElementById("sheetSaveStatus");
const openPowerpointSheet = document.getElementById("openPowerpointSheet");
const closePowerpointSheet = document.getElementById("closePowerpointSheet");
const notesStorageKey = "sproutScience.everydayMaterialsNotes";

function openSheet() {
  try {
    learningNotes.value = localStorage.getItem(notesStorageKey) || "";
    sheetSaveStatus.textContent = "";
  } catch (error) {
    sheetSaveStatus.textContent = "Notes could not be loaded from this browser.";
  }
  sheetOverlay.hidden = false;
  sheetDialog.focus();
  learningNotes.focus();
}

function closeSheet() {
  sheetOverlay.hidden = true;
  openPowerpointSheet.focus();
}

openPowerpointSheet.addEventListener("click", openSheet);
closePowerpointSheet.addEventListener("click", closeSheet);
document.getElementById("saveLearningNotes").addEventListener("click", () => {
  try {
    localStorage.setItem(notesStorageKey, learningNotes.value);
    sheetSaveStatus.textContent = "Your notes are saved on this device.";
  } catch (error) {
    sheetSaveStatus.textContent = "Could not save notes. Please try again.";
  }
});

sheetOverlay.addEventListener("click", event => {
  if (event.target === sheetOverlay) closeSheet();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !sheetOverlay.hidden) closeSheet();
});