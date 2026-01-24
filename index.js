require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

// 🔐 Admin ID — o‘zingizning Telegram ID’ingizni yozing
const ADMIN_ID = 6495579271;

// 📊 Statistika
let totalUsers = new Set();   // kirgan foydalanuvchilar ID’lari
let feedbackCount = 0;        // fikr bildirganlar soni

// 📋 Savollar ro‘yxati
const questions = [
  {
    text: "Jinsingiz?",
    options: ["👨 Erkak", "👩 Ayol"]
  },
  {
    text: "Yoshingiz nechida?",
    options: ["18-25", "26-40", "41-55", "55+"]
  },
  {
    text: "Оилада асосан ким чой сотиб олади?",
    options: ["Ўзим", "Уйдагилар", "Отам", "Онам"]
  },
  {
    text: "Оилада ким чойни танлаб ичади?",
    options: ["Ўзим", "Уйдагилар", "Отам", "Онам"]
  },
  {
    text: "Охирги марта қайси чойдан сотиб олгансиз?",
    options: null // ❗ Matnli javob
  },
  {
    text: "Нимага айнан шу чойни танлагансиз?",
    options: ["Мазаси яхши", "Нархи маъқул", "Совға", "Маслаҳат", "Табиий", "Миллий бренд"]
  },
  {
    text: "Ўртача неча пуллик чой сотиб оласиз?",
    options: ["5.000-10.000", "11.000-20.000", "21.000-40.000", "41.000+"]
  }
];

// 🧠 Foydalanuvchi holatini saqlash
let userState = {};

// 📌 Bot menyusi
bot.setMyCommands([
  { command: "/start", description: "Savollarni boshlash" },
  { command: "/info", description: "Abeer Tea haqida ma’lumot" },
  { command: "/feedback", description: "Fikr bildirish" },
  { command: "/stats", description: "Admin uchun statistika" }
]);

// 🟢 /start komandasi
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  // foydalanuvchini ro‘yxatga qo‘shamiz
  totalUsers.add(chatId);

  userState[chatId] = { step: 0, answers: [] };
  bot.sendMessage(chatId, "Assalomu alaykum! ☕ Bu Abeer Tea bot. Sizdan bir nechta savollarga javob olamiz.");
  sendQuestion(chatId);
});

// 📘 /info komandasi
bot.onText(/\/info/, (msg) => {
  bot.sendMessage(msg.chat.id, "☕ Abeer Tea — sizga sifatli va mazali choy taqdim etadi. Fikrlaringiz biz uchun muhim!");
});

// 🗣️ /feedback komandasi
bot.onText(/\/feedback/, (msg) => {
  bot.sendMessage(msg.chat.id, "Fikr bildirish uchun /start tugmasini bosing va savollarga javob bering.");
});

// 📊 /stats komandasi (faqat admin uchun)
bot.onText(/\/stats/, (msg) => {
  if (msg.chat.id === ADMIN_ID) {
    bot.sendMessage(ADMIN_ID,
      `📊 Statistika:\n\n👥 Kirgan foydalanuvchilar: ${totalUsers.size}\n📝 Fikr bildirganlar: ${feedbackCount}`
    );
  } else {
    bot.sendMessage(msg.chat.id, "Bu buyruq faqat admin uchun.");
  }
});

// 📤 Savol yuborish funksiyasi
function sendQuestion(chatId) {
  const step = userState[chatId].step;
  const question = questions[step];

  if (!question.options) {
    // Matnli javob kerak bo‘lsa
    bot.sendMessage(chatId, question.text);
    return;
  }

  let keyboardLayout = [];
  if (question.options.length === 2) {
    keyboardLayout.push(question.options); // yonma-yon
  } else {
    question.options.forEach(opt => keyboardLayout.push([opt])); // alohida qatorda
  }

  const options = {
    reply_markup: {
      keyboard: keyboardLayout,
      resize_keyboard: true,
      one_time_keyboard: true
    }
  };

  bot.sendMessage(chatId, question.text, options);
}

// 📥 Javobni qabul qilish
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!userState[chatId]) return;
  if (text.startsWith("/")) return; // komandalarni e’tiborsiz qoldiramiz

  const step = userState[chatId].step;
  userState[chatId].answers.push(text);
  userState[chatId].step++;

  if (userState[chatId].step < questions.length) {
    sendQuestion(chatId);
  } else {
    bot.sendMessage(chatId, "Rahmat! Javoblaringiz saqlandi ✅");

    const summary = userState[chatId].answers.map((a, i) => `${i + 1}) ${questions[i].text} → ${a}`).join("\n");

    // faqat admin uchun feedback
    bot.sendMessage(ADMIN_ID, `🆕 Yangi feedback:\n\n${summary}`);

    // statistikani yangilash
    feedbackCount++;

    delete userState[chatId];
  }
});
