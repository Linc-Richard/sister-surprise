/* ============================================================
   SISTER SURPRISE — Main Application
   ============================================================ */

(function () {
  "use strict";

  const fx = new EffectsManager();
  let currentScreen = "welcome";
  let noCount = 0;
  let quizIndex = 0;
  let quizScore = 0;
  let cardsRevealed = 0;
  let siblingCardsRevealed = 0;
  let nightMode = false;

  /* ===== HELPERS ===== */
  function $(id) { return document.getElementById(id); }
  function show(id) {
    document.querySelectorAll(".screen").forEach(function (s) { s.classList.remove("active"); });
    var el = $(id);
    if (el) { el.classList.add("active"); currentScreen = id.replace("screen-", ""); }
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ===== POPULATE CONFIG ===== */
  function initConfig() {
    $("welcome-text").textContent = CONFIG.welcomeText;
    $("welcome-question").textContent = CONFIG.mainQuestion;
    $("yes-subtitle").textContent = CONFIG.yesCelebration;
    $("yes-text").textContent = CONFIG.yesSubtext;
    $("letter-greeting").textContent = CONFIG.letterGreeting;
    $("appreciation-title").textContent = CONFIG.appreciationTitle;
    $("quiz-title").textContent = CONFIG.quizTitle;
    $("gift-title").textContent = CONFIG.giftTitle;
    $("gift-message").textContent = CONFIG.giftMessage;
    $("gift-submessage").textContent = CONFIG.giftSubmessage;
    $("final-title").textContent = CONFIG.finalTitle;

    var letterHTML = CONFIG.letterContent.replace("{brother}", CONFIG.yourName);
    $("letter-paper").textContent = letterHTML;

    var finalMessagesEl = $("final-messages");
    CONFIG.finalMessages.forEach(function (msg, i) {
      var p = document.createElement("p");
      p.className = "final-message";
      p.textContent = msg;
      p.style.animationDelay = (0.3 + i * 0.3) + "s";
      finalMessagesEl.appendChild(p);
    });
    $("final-shine").textContent = CONFIG.finalShine;
    $("final-signoff").textContent = CONFIG.finalSignoff + " " + CONFIG.yourName + " ❤️";
    $("final-footer").textContent = CONFIG.finalFooter;
  }

  /* ===== APPRECIATION CARDS ===== */
  function initAppreciation() {
    var grid = $("appreciation-grid");
    CONFIG.appreciationCards.forEach(function (card, i) {
      var div = document.createElement("div");
      div.className = "appreciation-item";
      div.setAttribute("role", "button");
      div.setAttribute("tabindex", "0");
      div.innerHTML =
        '<div class="appreciation-item-title">' + card.title + '</div>' +
        '<div class="appreciation-item-message">' + card.message + '</div>';
      div.style.animationDelay = (i * 0.12) + "s";
      div.addEventListener("click", function () { revealCard(div); });
      div.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); revealCard(div); }
      });
      grid.appendChild(div);
    });
  }

  function revealCard(el) {
    if (el.classList.contains("revealed")) return;
    el.classList.add("revealed");
    cardsRevealed++;
    var rect = el.getBoundingClientRect();
    fx.burst(
      (rect.left + rect.width / 2) / window.innerWidth * 100,
      (rect.top + rect.height / 2) / window.innerHeight * 100,
      5
    );
    if (cardsRevealed >= CONFIG.appreciationCards.length) {
      setTimeout(function () { $("btn-appreciation-continue").style.display = "inline-block"; }, 500);
    }
  }

  /* ===== SIBLING BOND ===== */
  function initSibling() {
    var sc = CONFIG.siblingSection;
    $("sibling-title").textContent = sc.title;
    $("sibling-subtitle").textContent = sc.subtitle;
    $("sibling-body").textContent = sc.bodyText;
    $("sibling-reveal-text").textContent = sc.bondReveal;
    $("sibling-reveal-subtext").textContent = sc.bondSubtext;
    $("sibling-sig-line").textContent = sc.signatureLine;
    $("sibling-sig-names").textContent = sc.signatureNames;
    $("sibling-sig-footer").textContent = sc.signatureFooter;

    var allMembers = sc.brothers.concat([sc.sister]);
    allMembers.forEach(function (member, i) {
      $("sibling-icon-" + i).textContent = member.icon;
      $("sibling-name-" + i).textContent = member.name;
      $("sibling-msg-" + i).textContent = member.message;

      var node = $("sibling-node-" + i);
      node.addEventListener("click", function () { tapSiblingNode(node, i); });
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapSiblingNode(node, i); }
      });
    });
  }

  function tapSiblingNode(node, index) {
    if (node.classList.contains("tapped")) return;
    node.classList.add("tapped");
    siblingCardsRevealed++;

    var rect = node.getBoundingClientRect();
    fx.burst(
      (rect.left + rect.width / 2) / window.innerWidth * 100,
      (rect.top + rect.height / 2) / window.innerHeight * 100,
      6
    );

    if (siblingCardsRevealed >= 3) {
      setTimeout(function () { showSiblingBondReveal(); }, 600);
    }
  }

  function showSiblingBondReveal() {
    document.querySelectorAll(".sibling-node").forEach(function (n) {
      n.classList.add("all-connected");
    });

    var visual = $("sibling-visual");
    visual.classList.add("sibling-lines-visible");

    fx.confetti(document.getElementById("effects-layer"), 20);

    setTimeout(function () {
      $("sibling-bond-reveal").style.display = "block";
    }, 500);

    setTimeout(function () {
      $("sibling-signature").style.display = "block";
    }, 1100);

    setTimeout(function () {
      $("btn-sibling-continue").style.display = "inline-block";
    }, 1600);

    var sc = CONFIG.siblingSection;
    var emojis = ["❤️", "✨", "🌸", "🤝"];
    for (var i = 0; i < 8; i++) {
      (function (delay) {
        setTimeout(function () {
          var e = emojis[Math.floor(Math.random() * emojis.length)];
          fx.spawnHeart(Math.random() * 80 + 10, Math.random() * 40 + 40);
          fx.spawnFlower(Math.random() * 80 + 10, Math.random() * 40 + 40);
        }, delay);
      })(i * 250);
    }
  }

  /* ===== QUIZ ===== */
  function initQuiz() {
    var prog = $("quiz-progress");
    CONFIG.quizQuestions.forEach(function (_, i) {
      var dot = document.createElement("div");
      dot.className = "quiz-dot" + (i === 0 ? " active" : "");
      prog.appendChild(dot);
    });
    showQuizQuestion();
  }

  function showQuizQuestion() {
    if (quizIndex >= CONFIG.quizQuestions.length) {
      showQuizResult();
      return;
    }
    var q = CONFIG.quizQuestions[quizIndex];
    $("quiz-question").textContent = q.question;
    $("quiz-options").innerHTML = "";

    var opts = [
      { label: q.optionA, value: "A" },
      { label: q.optionB, value: "B" }
    ];

    opts.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.className = "quiz-option";
      btn.textContent = opt.label;
      btn.addEventListener("click", function () { answerQuiz(opt.value); });
      $("quiz-options").appendChild(btn);
    });

    var dots = document.querySelectorAll(".quiz-dot");
    dots.forEach(function (d, i) {
      d.classList.toggle("active", i === quizIndex);
      if (i < quizIndex) d.classList.add("answered");
    });
  }

  function answerQuiz(answer) {
    var q = CONFIG.quizQuestions[quizIndex];
    var opts = $("quiz-options").querySelectorAll(".quiz-option");
    opts.forEach(function (o, i) {
      var val = i === 0 ? "A" : "B";
      if (val === q.correct) o.classList.add("correct");
      if (val === answer && val !== q.correct) o.classList.add("wrong");
      o.style.pointerEvents = "none";
    });

    if (answer === q.correct) quizScore++;

    setTimeout(function () {
      quizIndex++;
      showQuizQuestion();
    }, 900);
  }

  function showQuizResult() {
    $("quiz-question").style.display = "none";
    $("quiz-options").style.display = "none";
    $("quiz-progress").style.display = "none";
    $("quiz-result").style.display = "block";
    $("quiz-result-text").textContent = CONFIG.quizResult + " (" + quizScore + "/" + CONFIG.quizQuestions.length + ")";
    document.querySelectorAll(".quiz-dot").forEach(function (d) { d.classList.add("answered"); });
  }

  /* ===== NO BUTTON ===== */
  function handleNo() {
    noCount++;
    var messageEl = $("no-message");
    var noAgainBtn = $("btn-no-again");
    var continueBtn = $("btn-no-continue");

    if (noCount <= CONFIG.noResponses.length) {
      messageEl.textContent = CONFIG.noResponses[noCount - 1];
    }

    if (noCount >= CONFIG.noResponses.length) {
      noAgainBtn.style.display = "none";
      continueBtn.style.display = "inline-block";
      return;
    }

    noAgainBtn.style.transition = "none";
    var offsetX = (Math.random() - 0.5) * 60;
    var offsetY = (Math.random() - 0.5) * 30;
    noAgainBtn.style.transform = "translate(" + offsetX + "px, " + offsetY + "px)";
    setTimeout(function () {
      noAgainBtn.style.transition = "transform 0.3s ease";
      noAgainBtn.style.transform = "";
    }, 100);

    fx.spawnHeart(50 + offsetX, 50);
  }

  /* ===== GIFT BOX ===== */
  function openGift() {
    var box = $("gift-box");
    var btn = $("btn-open-gift");
    var reveal = $("gift-reveal");

    box.classList.add("opened");
    btn.style.display = "none";
    reveal.style.display = "block";

    var rect = box.getBoundingClientRect();
    fx.burst(
      (rect.left + rect.width / 2) / window.innerWidth * 100,
      (rect.top + rect.height / 2) / window.innerHeight * 100,
      15
    );
  }

  /* ===== LETTER ===== */
  function openLetter() {
    var envelope = $("envelope");
    var btn = $("btn-open-letter");
    var content = $("letter-content");

    envelope.classList.add("opened");
    btn.style.display = "none";

    setTimeout(function () {
      content.style.display = "block";
      envelope.style.display = "none";
    }, 700);
  }

  /* ===== THEME ===== */
  function toggleTheme() {
    nightMode = !nightMode;
    document.documentElement.setAttribute("data-theme", nightMode ? "night" : "day");
    $("theme-toggle").textContent = nightMode ? "☀️" : "🌙";
  }

  /* ===== MUSIC ===== */
  function initMusic() {
    var audio = $("bg-music");
    var playBtn = $("music-play");
    var pauseBtn = $("music-pause");
    var muteBtn = $("music-mute");

    playBtn.addEventListener("click", function () {
      audio.play().catch(function () { });
      playBtn.style.display = "none";
      pauseBtn.style.display = "inline-flex";
    });

    pauseBtn.addEventListener("click", function () {
      audio.pause();
      pauseBtn.style.display = "none";
      playBtn.style.display = "inline-flex";
    });

    muteBtn.addEventListener("click", function () {
      audio.muted = !audio.muted;
      muteBtn.textContent = audio.muted ? "🔇" : "🔊";
    });
  }

  /* ===== NAVIGATION ===== */
  function initNavigation() {
    $("btn-yes").addEventListener("click", function () {
      fx.burst(50, 50, 10);
      show("screen-yes");
      setTimeout(function () {
        fx.confetti($("yes-confetti-container"), 35);
      }, 400);
    });

    $("btn-no").addEventListener("click", function () {
      show("screen-no");
      $("no-message").textContent = CONFIG.noResponses[0];
    });

    $("btn-no-again").addEventListener("click", handleNo);

    $("btn-no-continue").addEventListener("click", function () {
      show("screen-yes");
      fx.burst(50, 50, 10);
    });

    $("btn-yes-continue").addEventListener("click", function () {
      show("screen-letter");
    });

    $("btn-open-letter").addEventListener("click", openLetter);

    $("btn-letter-continue").addEventListener("click", function () {
      show("screen-appreciation");
    });

    $("btn-appreciation-continue").addEventListener("click", function () {
      show("screen-sibling");
    });

    $("btn-sibling-continue").addEventListener("click", function () {
      show("screen-quiz");
      initQuiz();
    });

    $("btn-quiz-continue").addEventListener("click", function () {
      show("screen-gift");
    });

    $("btn-open-gift").addEventListener("click", openGift);

    $("btn-gift-continue").addEventListener("click", function () {
      show("screen-final");
    });

    $("btn-restart").addEventListener("click", function () {
      noCount = 0;
      quizIndex = 0;
      quizScore = 0;
      cardsRevealed = 0;

      $("btn-no-again").style.display = "inline-block";
      $("btn-no-again").style.transform = "";
      $("btn-no-continue").style.display = "none";
      $("btn-appreciation-continue").style.display = "none";

      $("envelope").classList.remove("opened");
      $("envelope").style.display = "";
      $("btn-open-letter").style.display = "inline-block";
      $("letter-content").style.display = "none";

      $("gift-box").classList.remove("opened");
      $("btn-open-gift").style.display = "inline-block";
      $("gift-reveal").style.display = "none";

      document.querySelectorAll(".appreciation-item").forEach(function (el) {
        el.classList.remove("revealed");
      });

      siblingCardsRevealed = 0;
      document.querySelectorAll(".sibling-node").forEach(function (n) {
        n.classList.remove("tapped", "all-connected");
      });
      $("sibling-visual").classList.remove("sibling-lines-visible");
      $("sibling-bond-reveal").style.display = "none";
      $("sibling-signature").style.display = "none";
      $("btn-sibling-continue").style.display = "none";

      $("quiz-question").style.display = "";
      $("quiz-options").style.display = "";
      $("quiz-progress").style.display = "";
      $("quiz-result").style.display = "none";
      $("quiz-progress").innerHTML = "";
      quizIndex = 0;
      quizScore = 0;
      initQuiz();

      show("screen-welcome");
    });

    $("theme-toggle").addEventListener("click", toggleTheme);

    document.addEventListener("click", function (e) {
      if (e.target.closest("#music-player") || e.target.closest("#theme-toggle") ||
          e.target.closest(".btn") || e.target.closest(".quiz-option") ||
          e.target.closest(".appreciation-item") || e.target.closest(".sibling-node")) return;
      fx.onClickEffect(e);
    });
  }

  /* ===== INIT ===== */
  function init() {
    initConfig();
    initAppreciation();
    initSibling();
    initNavigation();
    initMusic();
    fx.startAmbient();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
