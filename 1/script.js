"use strict";

const title = document.querySelector(".title");
const yesBtn = document.querySelector(".btn-yes");
const noBtn = document.querySelector(".btn-no");
const img = document.querySelector(".img");
const buttons = document.querySelector(".buttons");

const questions = [
  "Are you sure?",
  "Really sure?",
  "Think again 🥺",
  "Please reconsider 💔",
  "I'm gonna cry 🥺",
  "Don't do this to me 😭",
  "You're breaking my heart 💔",
  "Please 🥹🙏",
  "Last chance 🥹",
];

let questionIndex = 0;

/* YES → FINAL ANSWER */
yesBtn.addEventListener("click", () => {
  title.textContent = "YES 💖 I will be your Valentine!";
  buttons.classList.add("hidden");

  // ✅ happy cat (WITH QUOTES!)
  img.src = "https://media.tenor.com/6ZJkN9m0dGIAAAAi/cat-love.gif";

  setTimeout(() => {
    alert("Thank you! 💖\n\nOur date will be on February 14, 2026.\n\nMark the date. See you! 🗓️✨");
  }, 500);
});

/* NO → MOVE + CHANGE QUESTION */
noBtn.addEventListener("click", () => {
  title.textContent =
    questions[Math.min(questionIndex, questions.length - 1)];
  questionIndex++;

  const x = Math.random() * 200 - 100;
  const y = Math.random() * 200 - 100;
  noBtn.style.transform = `translate(${x}px, ${y}px)`;

  // ✅ sad cat
  img.src = "https://media.tenor.com/9z6F6Z6iKxAAAAAi/crying-cat.gif";
});
