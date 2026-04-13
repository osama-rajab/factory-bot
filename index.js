const { Telegraf } = require('telegraf');
const mongoose = require('mongoose');

// --- 1. إعدادات قاعدة البيانات ---
const dbURI ="mongodb://asamhrjbmhmd58_db_user:12345@ac-1obodqc-shard-00-00.blnapxq.mongodb.net:27017,ac-1obodqc-shard-00-01.blnapxq.mongodb.net:27017,ac-1obodqc-shard-00-02.blnapxq.mongodb.net:27017/?ssl=true&replicaSet=atlas-adb2e2-shard-0&authSource=admin&appName=Cluster0"
  

mongoose.connect(dbURI,{serverSelectionTimeoutMS:5000})


    .then(() => console.log("✅ قاعدة البيانات متصلة بنجاح"))
    .catch(err => console.error("❌ فشل اتصال القاعدة:", err));

// --- 2. تعريف موديل المستخدم ---
const User = mongoose.model('User', new mongoose.Schema({
    userId: { type: Number, unique: true },
    isVip: { type: Boolean, default: false },
    linkedBots: { type: Array, default: [] } // لتخزين توكنات البوتات المربوطة
}));

// --- 3. تشغيل بوت المصنع الأساسي ---
const bot = new Telegraf('8572849333:AAEv7QulDCnVPO8TFm-eCqzOXVx8ehUC14o');
const ADMIN_ID = 8358462692; // ⚠️ ضع الآيدي الخاص بك هنا لتفعيل الـ VIP

// رسالة الترحيب
bot.start(async (ctx) => {
    try {
        // البحث عن المستخدم أو إنشاؤه في القاعدة
        let user = await User.findOne({ userId: ctx.from.id });
        if (!user) {
            user = await User.create({ userId: ctx.from.id });
            console.log('✅ مستخدم جديد سجل في القاعدة: ${ctx.from.first_name}');
        }

        // إرسال رسالة ترحيب بأزرار جذابة
        ctx.reply(`مرحباً بك يا ${ctx.from.first_name} في مصنع الحماية 🛡️\n\n` +
                 ' يمكنك الآن صنع بوتك الخاص أو إدارة اشتراكك.', {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "🚀 إنشاء بوت جديد", callback_data: "create_bot" }],
                    [{ text: "💎 ترقية للـ VIP", callback_data: "buy_vip" }],
                    [{ text: "📊 معلومات حسابي", callback_data: "my_stats" }]
                ]
            }
        });
    } catch (err) {
        console.error("❌ خطأ في قاعدة البيانات:", err);
    }
});

// تفعيل VIP للمستخدم (للأدمن فقط)
bot.command('setvip', async (ctx) => {
    if (ctx.from.id !== ADMIN_ID) return;
    const targetId = ctx.message.text.split(' ')[1];
    if (targetId) {
        await User.findOneAndUpdate({ userId: targetId }, { isVip: true });
        ctx.reply('✅ تم تفعيل الـ VIP للعضو: ${targetId}');
        bot.telegram.sendMessage(targetId, "🎉 تم ترقية حسابك لـ VIP بنجاح!");
    }
});
// --- التعامل مع ضغطات الأزرار ---

// 1. زرار "إنشاء بوت"
bot.action('create_bot', (ctx) => {
    ctx.answerCbQuery(); // بيمسح علامة التحميل اللي بتظهر فوق الزرار
    ctx.reply('أرسل الآن "توكن" البوت الذي استخرجته من @BotFather لربطه بالمصنع:');
});

// 2. زرار "اشتراك VIP"
bot.action('buy_vip', (ctx) => {
    ctx.answerCbQuery();
    ctx.reply('💎 مميزات الـ VIP:\n- صنع عدد غير محدود من البوتات.\n- دعم فني 24 ساعة.\n\nللاشتراك تواصل مع المالك: @Ooooosama'); // حط يوزرك هنا
});

// 3. زرار "معلومات حسابي"
bot.action(`my_stats`, async (ctx) => {
    ctx.answerCbQuery();
    const user = await User.findOne({ userId: ctx.from.id });
    const status = user.isVip ? "مشترك VIP 💎" : "عضو عادي 👤";
    const botsCount = user.linkedBots.length;

    ctx.reply(`📊 معلومات حسابك:\n\n• الحالة: ${status}\n• عدد بوتاتك المربوطة: ${botsCount}`);
});
// --- 4. منطق استقبال التوكن وتشغيل بوت الحماية ---
bot.on('text', async (ctx) => {
    const text = ctx.message.text;
    const userId = ctx.from.id;

    if (text.includes(':')) { // التحقق من أنه توكن
        let user = await User.findOne({ userId });
        
        // فحص القيود
        if (!user.isVip && user.linkedBots.length >= 1) {
            return ctx.reply("⚠️ مسموح لك ببوت واحد فقط في الخطة المجانية.\nاشترك في VIP لربط المزيد.");
        }

        try {
            const userBot = new Telegraf(text);
            
            // إضافة ميزة الحماية للبوت الجديد
            userBot.on('message', async (uCtx) => {
                const msg = uCtx.message.text || "";
                // منع الروابط
                if (msg.includes('http') || msg.includes('t.me/')) {
                    try {
                        await uCtx.deleteMessage();
                        uCtx.reply("⚠️ الروابط ممنوعة في هذا الجروب!");
                    } catch (e) { /* البوت ليس مشرفاً */ }
                }
            });
            // استبدل الرقم ده بـ آيدي التليجرام بتاعك أنت عشان مفيش حد غيرك يستخدم الأمر
const OWNER_ID = 8358462692; 

bot.command('setvip', async (ctx) => {
    // التأكد إن اللي بيبعت الأمر هو أنت (المالك)
    if (ctx.from.id !== OWNER_ID) return ctx.reply("❌ عذراً، هذا الأمر للمالك فقط.");

    const targetId = ctx.message.text.split(' ')[1]; // بناخد الآيدي اللي هتكتبه بعد الأمر

    if (!targetId) return ctx.reply("⚠️ يرجى إرسال الآيدي بعد الأمر، مثال:\n/setvip 12345678");

    try {
        const user = await User.findOneAndUpdate(
            { userId: targetId }, 
            { isVip: true }, 
            { new: true }
        );

        if (user) {
            ctx.reply('✅ تم تفعيل الـ VIP بنجاح للمستخدم: ${targetId}');
            // إرسال رسالة للمستخدم يبلغه إنه بقى VIP
            bot.telegram.sendMessage(targetId, "🎉 مبروك! تم تفعيل اشتراك VIP لك بنجاح. يمكنك الآن الاستمتاع بكافة المميزات.");
        } else {
            ctx.reply("❌ هذا المستخدم غير مسجل في قاعدة البيانات.");
        }
    } catch (err) {
        ctx.reply("❌ حدث خطأ أثناء التفعيل.");
    }
});

            userBot.launch(); // تشغيل بوت المستخدم
            
            // حفظ التوكن في القاعدة
            user.linkedBots.push(text);
            await user.save();
            
            ctx.reply("🚀 تم تشغيل بوت الحماية الخاص بك بنجاح!");
        } catch (err) {
            ctx.reply("❌ التوكن غير صحيح أو منتهي الصلاحية.");
        }
    }
});
bot.command(`stats`, async (ctx) => {
    if (ctx.from.id !== OWNER_ID) return; // للمالك فقط

    try {
        const totalUsers = await User.countDocuments(); // عدد كل الناس
        const vipUsers = await User.countDocuments({ isVip: true }); // عدد الـ VIP
        
        ctx.reply(`📊 إحصائيات المصنع الآن:
• إجمالي المستخدمين: ${totalUsers};
• عدد المشتركين VIP: ${vipUsers}`);
    } catch (err) {
        ctx.reply("❌ فشل في جلب الإحصائيات.");
    }


bot.launch();
console.log("🤖 المصنع يعمل الآن...");
});