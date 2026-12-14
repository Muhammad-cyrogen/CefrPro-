import { NextResponse } from "next/server";
import { createPasswordResetOtp, findUserByUsername } from "@/lib/db";

interface TelegramUpdate {
  message?: {
    chat?: { id: number; username?: string };
    text?: string;
  };
}

async function sendTelegramMessage(chatId: number, text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "Markdown",
    }),
  });
}

export async function POST(req: Request) {
  try {
    const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (webhookSecret) {
      const header = req.headers.get("x-telegram-bot-api-secret-token");
      if (header !== webhookSecret) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const update = (await req.json()) as TelegramUpdate;
    const chatId = update.message?.chat?.id;
    const text = (update.message?.text ?? "").trim();

    if (!chatId) {
      return NextResponse.json({ ok: true });
    }

    if (text.startsWith("/reset")) {
      const parts = text.split(/\s+/);
      const username = parts[1]?.replace(/^@/, "");
      if (!username) {
        await sendTelegramMessage(
          chatId,
          "Parolni tiklash uchun shunday yozing:\n`/reset sizning_login`"
        );
        return NextResponse.json({ ok: true });
      }

      const user = await findUserByUsername(username);
      if (!user) {
        await sendTelegramMessage(
          chatId,
          `\`${username}\` logini topilmadi. Iltimos, CefrPro loginingizni tekshirib qayta yuboring.`
        );
        return NextResponse.json({ ok: true });
      }

      const code = await createPasswordResetOtp(user.id, chatId);
      await sendTelegramMessage(
        chatId,
        `🔐 *CefrPro parol tiklash kodi:* \`${code}\`\n\nKod 15 daqiqa amal qiladi. Saytdagi *Forgot Password* sahifasiga kiriting.`
      );
      return NextResponse.json({ ok: true });
    }

    await sendTelegramMessage(
      chatId,
      "👋 *CefrPro Bot* ga xush kelibsiz!\n\nParolingizni unutgan bo‘lsangiz, quyidagicha yuboring:\n`/reset sizning_login`"
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
