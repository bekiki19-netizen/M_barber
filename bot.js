const { Telegraf, Markup } = require('telegraf');

// Bot token from user
const bot = new Telegraf('8720843353:AAFpH1swZ9sxdmvPp1wZd3363KzLtL_M5XU');
const ADMIN_ID = '5019614452';

// Web App URL
const webAppUrl = 'https://mbarber-klimovsk.netlify.app';

// Handle /start command
bot.start((ctx) => {
  ctx.reply(
    'Добро пожаловать в премиум барбершоп M-BARBER! ✂️\n\nЗдесь вы можете посмотреть наш каталог популярных стрижек или сразу записаться к мастеру онлайн.',
    Markup.keyboard([
      [Markup.button.webApp("Открыть M-BARBER 💈", webAppUrl)],
      ["💇‍♂️ Каталог стилей"]
    ]).resize()
  );
});

// Handle "Каталог стилей" button
bot.hears("💇‍♂️ Каталог стилей", async (ctx) => {
  const styles = [
    { type: 'photo', media: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=500&q=80', caption: '1. Crop (Кроп)\nТрендовая текстурная стрижка.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1593962646270-3d84fbb7dcac?w=500&q=80', caption: '2. Undercut (Андеркат)\nКлассика с выбритыми висками.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=500&q=80', caption: '3. Полубокс\nПрактичная и стильная стрижка.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=500&q=80', caption: '4. Caesar (Цезарь)\nСтрогие линии и ровная челка.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=500&q=80', caption: '5. Fade (Фейд)\nПлавный переход от нуля до нужной длины.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1512864084360-7c0c4d0a0845?w=500&q=80', caption: '6. Pompadour (Помпадур)\nОбъемная челка в стиле Элвиса.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1520699049698-acd2fce18736?w=500&q=80', caption: '7. Buzz Cut (Базз кат)\nУльтракороткая стрижка под машинку.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=500&q=80', caption: '8. Quiff (Квифф)\nСовременный микс помпадура и флэт-топа.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1621644065609-b7b51b3d75fb?w=500&q=80', caption: '9. Slicked Back (Слик бэк)\nЭлегантная зализанная назад стрижка.' },
    { type: 'photo', media: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&q=80', caption: '10. Оформление бороды\nИдеальный контур и уход за бородой.' }
  ];

  await ctx.reply('⏳ Загружаем каталог моделей...');
  
  // Telegram media group limit is 10, we send 2 groups of 5 for safer loading
  await ctx.replyWithMediaGroup(styles.slice(0, 5));
  await ctx.replyWithMediaGroup(styles.slice(5, 10));
  await ctx.reply("Выберите понравившийся стиль и запишитесь к нам, нажав на кнопку ниже!", Markup.keyboard([
      [Markup.button.webApp("ЗАПИСАТЬСЯ ОНЛАЙН 💈", webAppUrl)],
      ["💇‍♂️ Каталог стилей"]
    ]).resize());
});

// If the web app sends data back (via sendData)
bot.on('web_app_data', (ctx) => {
  try {
    const data = JSON.parse(ctx.message.web_app_data.data);
    
    if (data.action === 'book') {
      const user = ctx.from;
      // Send message to user
      ctx.reply('✅ Ваша заявка успешно принята! Скоро мы с вами свяжемся.');
      
      // Notify Admin
      const notifyMessage = `🔔 НОВАЯ ЗАПИСЬ ИЗ ПРИЛОЖЕНИЯ:\n\n👤 Клиент: ${user.first_name} ${user.last_name || ''} (@${user.username || 'скрыт'})\n🆔 ID: ${user.id}\n💬 Сообщение: ${data.msg || 'Хочет записаться'}`;
      
      bot.telegram.sendMessage(ADMIN_ID, notifyMessage);
    }
  } catch (e) {
    console.error('Error handling web_app_data:', e);
  }
});

bot.launch().then(() => {
  console.log('Bot is running with new catalog logic...');
  bot.telegram.sendMessage(ADMIN_ID, '✅ Бот успешно запущен (с добавленным каталогом и фиксами)!');
}).catch((err) => {
  console.error('Failed to launch bot:', err);
});

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
