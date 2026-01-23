require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

// 🔐 Admin chat ID — o‘zingizning Telegram ID’ingizni yozing
const ADMIN_ID = 6495579271;

// 📋 Savollar ro‘yxati
const questions = [
  {
    text: "Siz erkakmisiz yoki ayol?",
    options: ["👨 Erkak", "👩 Ayol"]
  },
  {
    text: "Mahsulotimiz yoqdimi?",
    options: ["✅ Ha", "❌ Yo‘q"]
  },
  {
    text: "Qaysi tomoni yoqdi?",
    options: ["🍵 Ta’mi", "🌸 Hidi", "💰 Narxi", "📦 Qadoqlanishi"]
  },
  {
    text: "Mahsulotni yana sotib olasizmi?",
    options: ["✅ Ha", "❌ Yo‘q"]
  },
  {
    text: "Do‘stlaringizga tavsiya qilasizmi?",
    options: ["✅ Ha", "❌ Yo‘q"]
  },
  {
    text: "Qaysi turdagi choyni ko‘proq yoqtirasiz?",
    options: ["⚫ Qora choy Ceylon", "🟢 Ko‘k choy 8810", "🟢 Ko‘k choy 7710", "🌿 Jasmin oq choy"]
  },
  {
    text: "Bizning xizmatimizni qanday baholaysiz?",
    options: ["⭐ 1", "⭐⭐ 2", "⭐⭐⭐ 3", "⭐⭐⭐⭐ 4", "⭐⭐⭐⭐⭐ 5"]
  }
];

// 🧠 Foydalanuvchi holatini saqlash
let userState = {};

// 📌 Bot menyusi
bot.setMyCommands([
  { command: "/start", description: "Savollarni boshlash" },
  { command: "/info", description: "Abeer Tea haqida ma’lumot" },
  { command: "/feedback", description: "Fikr bildirish" }
]);

// 🟢 /start komandasi
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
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

// 📤 Savol yuborish funksiyasi
function sendQuestion(chatId) {
  const step = userState[chatId].step;
  const question = questions[step];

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
  if (text === "/start" || text === "/info" || text === "/feedback") return;

  const step = userState[chatId].step;
  userState[chatId].answers.push(text);
  userState[chatId].step++;

  if (userState[chatId].step < questions.length) {
    sendQuestion(chatId);
  } else {
    bot.sendMessage(chatId, "Rahmat! Javoblaringiz saqlandi ✅");

    const summary = userState[chatId].answers.map((a, i) => `${i + 1}) ${questions[i].text} → ${a}`).join("\n");
    bot.sendMessage(ADMIN_ID, `🆕 Yangi feedback:\n\n${summary}`);

    delete userState[chatId];
  }
});
