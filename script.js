const TOTAL_QUESTIONS = 30;
const EXAM_SECONDS = 60 * 60;
const LETTERS = ["A", "B", "C", "D"];
let currentExam = [];
let answers = {};
let currentIndex = 0;
let remaining = EXAM_SECONDS;
let timerId = null;
let examStartedAt = null;
let lastResult = null;

const $ = (id) => document.getElementById(id);
const screens = ["home-screen", "exam-screen", "result-screen"];
function showScreen(id) {
  screens.forEach(s => $(s).classList.toggle("hidden", s !== id));
  window.scrollTo({top: 0, behavior: "smooth"});
}
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function startExam() {
  currentExam = shuffle(window.QUESTION_BANK).slice(0, TOTAL_QUESTIONS);
  answers = {};
  currentIndex = 0;
  remaining = EXAM_SECONDS;
  examStartedAt = Date.now();
  $("timer").classList.remove("warning");
  showScreen("exam-screen");
  renderQuestion();
  renderQuestionGrid();
  updateProgress();
  updateTimer();
  clearInterval(timerId);
  timerId = setInterval(() => {
    remaining--;
    updateTimer();
    if (remaining <= 0) finishExam(true);
  }, 1000);
}
function updateTimer() {
  const mins = Math.floor(Math.max(0, remaining) / 60);
  const secs = Math.max(0, remaining) % 60;
  $("time-left").textContent = `${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
  $("timer").classList.toggle("warning", remaining <= 300);
}
function renderQuestion() {
  const q = currentExam[currentIndex];
  $("question-number").textContent = `CÂU ${String(currentIndex + 1).padStart(2,"0")} / ${TOTAL_QUESTIONS}`;
  $("source-tag").textContent = q.source.toUpperCase();
  $("question-text").textContent = q.question;
  $("nav-count").textContent = `${currentIndex + 1} / ${TOTAL_QUESTIONS}`;
  $("options").innerHTML = "";
  LETTERS.forEach(letter => {
    const label = document.createElement("label");
    label.className = "option" + (answers[currentIndex] === letter ? " selected" : "");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "answer";
    radio.value = letter;
    radio.checked = answers[currentIndex] === letter;
    radio.addEventListener("change", () => {
      answers[currentIndex] = letter;
      renderQuestion();
      renderQuestionGrid();
      updateProgress();
    });
    const badge = document.createElement("span");
    badge.className = "option-letter";
    badge.textContent = letter;
    const text = document.createElement("span");
    text.textContent = q.options[letter];
    label.append(radio, badge, text);
    $("options").appendChild(label);
  });
  $("prev-btn").disabled = currentIndex === 0;
  $("next-btn").textContent = currentIndex === TOTAL_QUESTIONS - 1 ? "Đến câu đầu →" : "Câu tiếp →";
}
function renderQuestionGrid() {
  $("question-grid").innerHTML = "";
  currentExam.forEach((_, i) => {
    const btn = document.createElement("button");
    btn.className = "q-number" + (answers[i] ? " done" : "") + (i === currentIndex ? " current" : "");
    btn.textContent = i + 1;
    btn.addEventListener("click", () => { currentIndex = i; renderQuestion(); renderQuestionGrid(); });
    $("question-grid").appendChild(btn);
  });
}
function updateProgress() {
  const count = Object.keys(answers).length;
  $("answered-label").textContent = `Đã trả lời ${count}/${TOTAL_QUESTIONS} câu`;
  $("progress-percent").textContent = `${Math.round(count / TOTAL_QUESTIONS * 100)}%`;
  $("progress-bar").style.width = `${count / TOTAL_QUESTIONS * 100}%`;
}
function finishExam(timeUp = false) {
  if (!timeUp && !confirm("Bạn chắc chắn muốn nộp bài?")) return;
  clearInterval(timerId);
  let correct = 0, blank = 0;
  const details = currentExam.map((q, i) => {
    const chosen = answers[i] || null;
    if (!chosen) blank++;
    if (chosen === q.answer) correct++;
    return {...q, chosen, questionNo: i + 1, isCorrect: chosen === q.answer};
  });
  const wrong = TOTAL_QUESTIONS - correct - blank;
  const score = correct / TOTAL_QUESTIONS * 10;
  const result = {date: new Date().toISOString(), score, correct, wrong, blank, timeUp, details};
  lastResult = result;
  saveHistory(result);
  $("score-value").textContent = score.toFixed(2).replace(/\.?0+$/,"");
  $("score-ring").style.setProperty("--score", `${correct / TOTAL_QUESTIONS * 100}%`);
  $("correct-count").textContent = correct;
  $("wrong-count").textContent = wrong;
  $("blank-count").textContent = blank;
  $("result-message").textContent = timeUp ? "Hết giờ! Bài làm đã được tự động nộp." : "Bài làm đã được chấm điểm tự động.";
  $("review-section").classList.add("hidden");
  showScreen("result-screen");
}
function renderReview(onlyWrong) {
  const list = onlyWrong ? lastResult.details.filter(x => !x.isCorrect) : lastResult.details;
  $("review-title").textContent = onlyWrong ? `Các câu sai hoặc bỏ trống (${list.length})` : "Toàn bộ 30 câu hỏi";
  $("review-list").innerHTML = "";
  if (!list.length) {
    $("review-list").innerHTML = '<p class="empty">Không có câu sai. Làm rất tốt!</p>';
  }
  list.forEach(q => {
    const card = document.createElement("article");
    card.className = "review-item " + (q.isCorrect ? "correct" : "wrong");
    const heading = document.createElement("h3");
    heading.textContent = `Câu ${q.questionNo}. ${q.question}`;
    const chosen = document.createElement("p");
    chosen.className = "your-answer";
    chosen.textContent = `Bạn chọn: ${q.chosen ? q.chosen + ". " + q.options[q.chosen] : "Bỏ trống"}`;
    const correct = document.createElement("p");
    correct.className = "right-answer";
    correct.textContent = `Đáp án đúng: ${q.answer}. ${q.options[q.answer]}`;
    card.append(heading, chosen, correct);
    $("review-list").appendChild(card);
  });
  $("review-section").classList.remove("hidden");
  $("review-section").scrollIntoView({behavior:"smooth",block:"start"});
}
function saveHistory(result) {
  const history = getHistory();
  history.unshift({date:result.date,score:result.score,correct:result.correct,wrong:result.wrong,blank:result.blank,timeUp:result.timeUp});
  localStorage.setItem("tinHoc1ExamHistory", JSON.stringify(history.slice(0,20)));
}
function getHistory() {
  try { return JSON.parse(localStorage.getItem("tinHoc1ExamHistory") || "[]"); }
  catch { return []; }
}
function renderHistory() {
  const history = getHistory();
  $("history-list").innerHTML = "";
  if (!history.length) {
    $("history-list").innerHTML = '<p class="empty">Chưa có lượt thi nào. Bắt đầu làm bài để lưu kết quả tại đây.</p>';
    return;
  }
  history.forEach((h,i) => {
    const row = document.createElement("div");
    row.className = "history-row";
    const info = document.createElement("div");
    const date = new Date(h.date).toLocaleString("vi-VN");
    info.innerHTML = `<strong>Lượt thi ${history.length-i}</strong><small>${date} · ${h.correct}/30 câu đúng</small>`;
    const score = document.createElement("div");
    score.className = "history-score";
    score.textContent = `${h.score.toFixed(2).replace(/\.?0+$/,"")} điểm`;
    row.append(info,score);
    $("history-list").appendChild(row);
  });
}
$("start-btn").addEventListener("click", startExam);
$("retry-btn").addEventListener("click", startExam);
$("prev-btn").addEventListener("click", () => { if(currentIndex>0){currentIndex--;renderQuestion();renderQuestionGrid();} });
$("next-btn").addEventListener("click", () => { currentIndex=(currentIndex+1)%TOTAL_QUESTIONS;renderQuestion();renderQuestionGrid(); });
$("submit-btn").addEventListener("click", () => finishExam(false));
$("review-wrong-btn").addEventListener("click", () => renderReview(true));
$("review-all-btn").addEventListener("click", () => renderReview(false));
$("clear-history").addEventListener("click", () => {
  if(confirm("Xóa toàn bộ lịch sử làm bài trên trình duyệt này?")) {
    localStorage.removeItem("tinHoc1ExamHistory"); renderHistory();
  }
});
renderHistory();
