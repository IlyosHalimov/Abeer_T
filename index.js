require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

// Savollar ro‘yxati
const questions = [
  {
    text: "Mahsulotimiz yoqdimi?",
    options: ["✅ Ha", "❌ Yo‘q"]
  },
  {
    text: "Qaysi tomoni yoqdi?",
    options: ["🍵 Ta’mi", "🌸 Hidi", "💰 Narxi", "📦 Qadoqlanishi"]
  },
  {
    text: "Siz erkakmisiz yoki ayol?",
    options: ["👨 Erkak", "👩 Ayol"]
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
    options: ["⚫ Qora choy", "🟢 Ko‘k choy", "🌿 O‘simlik choyi"]
  },
  {
    text: "Bizning xizmatimizni qanday baholaysiz?",
    options: ["⭐ 1", "⭐⭐ 2", "⭐⭐⭐ 3", "⭐⭐⭐⭐ 4", "⭐⭐⭐⭐⭐ 5"]
  }
];

// Foydalanuvchi holatini saqlash
let userState = {};

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  userState[chatId] = { step: 0, answers: [] };
  bot.sendMessage(chatId, "Assalomu alaykum! ☕ Bu Abeer Tea bot. Sizdan bir nechta savollarga javob olamiz.");
  sendQuestion(chatId);
});

function sendQuestion(chatId) {
  const step = userState[chatId].step;
  const question = questions[step];

  // Tugmalar dizayni: agar 2 ta bo‘lsa yonma-yon, ko‘p bo‘lsa alohida qatorda
  let keyboardLayout = [];
  if (question.options.length === 2) {
    keyboardLayout.push(question.options);
  } else {
    question.options.forEach(opt => keyboardLayout.push([opt]));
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

bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!userState[chatId]) return;
  if (text === "/start") return;

  const step = userState[chatId].step;
  userState[chatId].answers.push(text);
  userState[chatId].step++;

  if (userState[chatId].step < questions.length) {
    sendQuestion(chatId);
  } else {
    bot.sendMessage(chatId, "Rahmat! Javoblaringiz saqlandi ✅");

    const summary = userState[chatId].answers.map((a, i) => `${i+1}) ${questions[i].text} → ${a}`).join("\n");
    bot.sendMessage(chatId, "Sizning javoblaringiz:\n\n" + summary);

    const ADMIN_ID = chatId; // o‘zingizning ID’ingizni qo‘ying
    bot.sendMessage(ADMIN_ID, `Yangi feedback:\n\n${summary}`);

    delete userState[chatId];
  }
});
