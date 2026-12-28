import { NextRequest, NextResponse } from "next/server";

// video_approve, Instagram'ın Reels container'ının işlenmesini (en fazla 120s,
// bkz. waitForContainerReady) bekliyor — default fonksiyon süresinden daha
// uzun sürebilir, bu yüzden açıkça artırıldı.
export const maxDuration = 180;

const REPO_OWNER = "arkmedia25-cmyk";
const REPO_NAME = "amarenl.com";

interface TelegramCallbackQuery {
  id: string;
  data?: string;
  message?: {
    message_id: number;
    chat: { id: number };
  };
}

interface TelegramUpdate {
  callback_query?: TelegramCallbackQuery;
}

async function telegramApi(method: string, body: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN not configured");
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function githubDispatch(prNumber: number) {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      event_type: "promote-draft",
      client_payload: { pr_number: prNumber },
    }),
  });
  if (!res.ok) {
    throw new Error(`GitHub dispatch failed: ${res.status} ${await res.text()}`);
  }
}

async function githubClosePr(prNumber: number) {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const res = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/pulls/${prNumber}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ state: "closed" }),
    }
  );
  if (!res.ok) {
    throw new Error(`GitHub PR close failed: ${res.status} ${await res.text()}`);
  }

  // Delete the draft branch too — otherwise a future run that picks the same
  // topic again (the generator has no memory of rejected-but-unmerged PRs)
  // fails at `git push` because the old branch name still exists on origin.
  const pr = (await res.json()) as { head?: { ref?: string } };
  const branch = pr.head?.ref;
  if (branch) {
    const delRes = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/git/refs/heads/${encodeURIComponent(branch)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
        },
      }
    );
    // 422/404 just means it's already gone — not worth failing the whole callback over.
    if (!delRes.ok && delRes.status !== 422 && delRes.status !== 404) {
      console.error(`[telegram-webhook] branch delete failed for ${branch}: ${delRes.status} ${await delRes.text()}`);
    }
  }
}

interface PinQueueItem {
  id: string;
  title: string;
  description: string;
  link: string;
  image: string;
  boardCategory: string;
  status: string;
}

interface SocialQueueItem {
  id: string;
  topic: string;
  caption: string;
  image: string;
  link: string;
  status: string;
}

interface VideoQueueItem {
  id: string;
  topic: string;
  caption: string;
  video: string;
  link: string;
  status: string;
}

const PIN_QUEUE_PATH = "content/pinterest-queue.json";
const SOCIAL_QUEUE_PATH = "content/social-queue.json";
const VIDEO_QUEUE_PATH = "content/video-queue.json";

async function getPinQueueFile(): Promise<{ items: PinQueueItem[]; sha: string }> {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const res = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${PIN_QUEUE_PATH}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error(`GitHub fetch pin queue failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { content: string; sha: string };
  const items = JSON.parse(Buffer.from(data.content, "base64").toString("utf-8")) as PinQueueItem[];
  return { items, sha: data.sha };
}

async function updatePinQueueFile(items: PinQueueItem[], sha: string, message: string) {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const content = Buffer.from(JSON.stringify(items, null, 2) + "\n", "utf-8").toString("base64");
  const res = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${PIN_QUEUE_PATH}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        message,
        content,
        sha,
        committer: { name: "VitaalRoute Pinterest Bot", email: "actions@github.com" },
      }),
    }
  );
  if (!res.ok) throw new Error(`GitHub update pin queue failed: ${res.status} ${await res.text()}`);
}

async function getSocialQueueFile(): Promise<{ items: SocialQueueItem[]; sha: string }> {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const res = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${SOCIAL_QUEUE_PATH}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error(`GitHub fetch social queue failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { content: string; sha: string };
  const items = JSON.parse(Buffer.from(data.content, "base64").toString("utf-8")) as SocialQueueItem[];
  return { items, sha: data.sha };
}

async function updateSocialQueueFile(items: SocialQueueItem[], sha: string, message: string) {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const content = Buffer.from(JSON.stringify(items, null, 2) + "\n", "utf-8").toString("base64");
  const res = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${SOCIAL_QUEUE_PATH}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        message,
        content,
        sha,
        committer: { name: "VitaalRoute Social Bot", email: "actions@github.com" },
      }),
    }
  );
  if (!res.ok) throw new Error(`GitHub update social queue failed: ${res.status} ${await res.text()}`);
}

async function getVideoQueueFile(): Promise<{ items: VideoQueueItem[]; sha: string }> {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const res = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${VIDEO_QUEUE_PATH}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error(`GitHub fetch video queue failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { content: string; sha: string };
  const items = JSON.parse(Buffer.from(data.content, "base64").toString("utf-8")) as VideoQueueItem[];
  return { items, sha: data.sha };
}

async function updateVideoQueueFile(items: VideoQueueItem[], sha: string, message: string) {
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) throw new Error("GH_DISPATCH_TOKEN not configured");
  const content = Buffer.from(JSON.stringify(items, null, 2) + "\n", "utf-8").toString("base64");
  const res = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${VIDEO_QUEUE_PATH}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        message,
        content,
        sha,
        committer: { name: "VitaalRoute Video Bot", email: "actions@github.com" },
      }),
    }
  );
  if (!res.ok) throw new Error(`GitHub update video queue failed: ${res.status} ${await res.text()}`);
}

// Instagram Content Publishing API — iki adımlı: önce bir media container
// oluşturulur (görsel URL'i + caption), sonra o container yayınlanır.
async function createInstagramPost(accessToken: string, igUserId: string, item: SocialQueueItem): Promise<string> {
  const createRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      image_url: item.image,
      caption: item.caption,
      access_token: accessToken,
    }),
  });
  const createData = (await createRes.json()) as { id?: string; error?: unknown };
  if (!createRes.ok || !createData.id) {
    throw new Error(`Instagram media oluşturma başarısız: ${JSON.stringify(createData)}`);
  }

  // Görseller de videolar gibi Meta tarafında kısa bir işleme anı yaşayabiliyor
  // ("Media ID is not available", code 9007) — canlıda gözlemlendi (07-09-2026,
  // 3 art arda başarısız deneme, 4.'de kendiliğinden düzeldi). Videodan daha
  // hızlı bittiği için kısa bir timeout/interval yeterli.
  await waitForContainerReady(createData.id, accessToken, { timeoutMs: 30_000, intervalMs: 3_000 });

  const publishRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media_publish`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      creation_id: createData.id,
      access_token: accessToken,
    }),
  });
  const publishData = (await publishRes.json()) as { id?: string; error?: unknown };
  if (!publishRes.ok || !publishData.id) {
    throw new Error(`Instagram yayınlama başarısız: ${JSON.stringify(publishData)}`);
  }
  return publishData.id;
}

// Video/Reels — görselden farklı: container oluşturulduktan sonra Instagram
// videoyu arka planda işler (status_code: IN_PROGRESS → FINISHED/ERROR).
// Publish'i FINISHED olmadan çağırmak hata verir, bu yüzden burada bekleniyor.
async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForContainerReady(
  containerId: string,
  accessToken: string,
  { timeoutMs = 120_000, intervalMs = 5_000 } = {}
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${containerId}?fields=status_code&access_token=${accessToken}`
    );
    const data = (await res.json()) as { status_code?: string; error?: unknown };
    if (data.status_code === "FINISHED") return;
    if (data.status_code === "ERROR" || data.status_code === "EXPIRED") {
      throw new Error(`Instagram video işleme başarısız: ${JSON.stringify(data)}`);
    }
    await sleep(intervalMs);
  }
  throw new Error("Instagram video işleme zaman aşımına uğradı (120s).");
}

async function createInstagramReel(accessToken: string, igUserId: string, item: VideoQueueItem): Promise<string> {
  const createRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      media_type: "REELS",
      video_url: item.video,
      caption: item.caption,
      access_token: accessToken,
    }),
  });
  const createData = (await createRes.json()) as { id?: string; error?: unknown };
  if (!createRes.ok || !createData.id) {
    throw new Error(`Instagram video container oluşturma başarısız: ${JSON.stringify(createData)}`);
  }

  await waitForContainerReady(createData.id, accessToken);

  const publishRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media_publish`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      creation_id: createData.id,
      access_token: accessToken,
    }),
  });
  const publishData = (await publishRes.json()) as { id?: string; error?: unknown };
  if (!publishRes.ok || !publishData.id) {
    throw new Error(`Instagram Reels yayınlama başarısız: ${JSON.stringify(publishData)}`);
  }
  return publishData.id;
}

async function resolvePinterestBoardId(accessToken: string, categoryName: string): Promise<string> {
  const res = await fetch("https://api.pinterest.com/v5/boards?page_size=100", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = (await res.json()) as { items?: { id: string; name: string }[] };
  if (!data.items?.length) throw new Error("Pinterest hesabında hiç board bulunamadı.");
  const match = data.items.find((b) => b.name.toLowerCase() === categoryName.toLowerCase());
  return (match ?? data.items[0]).id;
}

async function createPinterestPin(accessToken: string, boardId: string, pin: PinQueueItem) {
  const res = await fetch("https://api.pinterest.com/v5/pins", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      title: pin.title,
      description: pin.description,
      link: pin.link,
      media_source: { source_type: "image_url", url: pin.image },
      board_id: boardId,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Pinterest pin oluşturma başarısız: ${JSON.stringify(data)}`);
  return data as { id: string };
}

export async function POST(req: NextRequest) {
  // Optional extra verification layer: if TELEGRAM_WEBHOOK_SECRET is configured,
  // require the matching header (set via setWebhook's secret_token param).
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (expectedSecret) {
    const got = req.headers.get("x-telegram-bot-api-secret-token");
    if (got !== expectedSecret) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  }

  let update: TelegramUpdate;
  try {
    update = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const cq = update.callback_query;
  if (!cq || !cq.data || !cq.message) {
    // Not a callback we care about — acknowledge and ignore.
    return NextResponse.json({ ok: true });
  }

  const allowedChatId = process.env.TELEGRAM_CHAT_ID;
  if (allowedChatId && cq.message.chat.id.toString() !== allowedChatId) {
    await telegramApi("answerCallbackQuery", {
      callback_query_id: cq.id,
      text: "Yetkisiz sohbet.",
      show_alert: true,
    }).catch(() => {});
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const [action, id] = cq.data.split(":");

  if (action === "pin_approve" || action === "pin_reject") {
    try {
      const { items, sha } = await getPinQueueFile();
      const pin = items.find((p) => p.id === id);

      if (!pin) {
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: "⚠️ Pin bulunamadı (kuyrukta yok).",
          show_alert: true,
        });
        return NextResponse.json({ ok: false }, { status: 404 });
      }

      if (action === "pin_reject") {
        pin.status = "rejected";
        await updatePinQueueFile(items, sha, `pin: reddedildi — ${pin.id}`);
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: `❌ ${pin.id} reddedildi.`,
        });
        await telegramApi("editMessageReplyMarkup", {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
          reply_markup: { inline_keyboard: [[{ text: "❌ Reddedildi", callback_data: "noop" }]] },
        });
        return NextResponse.json({ ok: true });
      }

      // pin_approve
      const accessToken = process.env.PINTEREST_ACCESS_TOKEN;
      if (!accessToken) {
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: "⚠️ Pinterest henüz bağlı değil (Standard erişim onayı bekleniyor).",
          show_alert: true,
        });
        return NextResponse.json({ ok: false, error: "PINTEREST_ACCESS_TOKEN not configured" }, { status: 500 });
      }

      const boardId = await resolvePinterestBoardId(accessToken, pin.boardCategory);
      const created = await createPinterestPin(accessToken, boardId, pin);

      pin.status = "posted";
      await updatePinQueueFile(items, sha, `pin: yayınlandı — ${pin.id}`);

      await telegramApi("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: `✅ ${pin.id} Pinterest'e gönderildi!`,
      });
      await telegramApi("editMessageReplyMarkup", {
        chat_id: cq.message.chat.id,
        message_id: cq.message.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: "✅ Pinlendi", url: `https://pinterest.com/pin/${created.id}/` }]],
        },
      });
      return NextResponse.json({ ok: true });
    } catch (err) {
      console.error("[telegram-webhook][pinterest]", err);
      await telegramApi("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: "⚠️ Bir hata oluştu, tekrar dene.",
        show_alert: true,
      }).catch(() => {});
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }

  if (action === "ig_approve" || action === "ig_reject") {
    try {
      const { items, sha } = await getSocialQueueFile();
      const post = items.find((p) => p.id === id);

      if (!post) {
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: "⚠️ Gönderi bulunamadı (kuyrukta yok).",
          show_alert: true,
        });
        return NextResponse.json({ ok: false }, { status: 404 });
      }

      if (action === "ig_reject") {
        post.status = "rejected";
        await updateSocialQueueFile(items, sha, `social: reddedildi — ${post.id}`);
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: `❌ ${post.id} reddedildi.`,
        });
        await telegramApi("editMessageReplyMarkup", {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
          reply_markup: { inline_keyboard: [[{ text: "❌ Reddedildi", callback_data: "noop" }]] },
        });
        return NextResponse.json({ ok: true });
      }

      // ig_approve
      const accessToken = process.env.META_IG_ACCESS_TOKEN;
      const igUserId = process.env.META_IG_USER_ID;
      if (!accessToken || !igUserId) {
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: "⚠️ Instagram henüz bağlı değil (META_IG_ACCESS_TOKEN/META_IG_USER_ID eksik).",
          show_alert: true,
        });
        return NextResponse.json({ ok: false, error: "META_IG_ACCESS_TOKEN or META_IG_USER_ID not configured" }, { status: 500 });
      }

      const publishedId = await createInstagramPost(accessToken, igUserId, post);

      post.status = "posted";
      await updateSocialQueueFile(items, sha, `social: yayınlandı — ${post.id}`);

      await telegramApi("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: `✅ ${post.id} Instagram'a gönderildi!`,
      });
      await telegramApi("editMessageReplyMarkup", {
        chat_id: cq.message.chat.id,
        message_id: cq.message.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: "✅ Yayınlandı", url: `https://www.instagram.com/p/${publishedId}/` }]],
        },
      });
      return NextResponse.json({ ok: true });
    } catch (err) {
      console.error("[telegram-webhook][instagram]", err);
      await telegramApi("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: "⚠️ Bir hata oluştu, tekrar dene.",
        show_alert: true,
      }).catch(() => {});
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }

  if (action === "video_approve" || action === "video_reject") {
    try {
      const { items, sha } = await getVideoQueueFile();
      const video = items.find((v) => v.id === id);

      if (!video) {
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: "⚠️ Video bulunamadı (kuyrukta yok).",
          show_alert: true,
        });
        return NextResponse.json({ ok: false }, { status: 404 });
      }

      if (action === "video_reject") {
        video.status = "rejected";
        await updateVideoQueueFile(items, sha, `video: reddedildi — ${video.id}`);
        await telegramApi("answerCallbackQuery", {
          callback_query_id: cq.id,
          text: `❌ ${video.id} reddedildi.`,
        });
        await telegramApi("editMessageReplyMarkup", {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
          reply_markup: { inline_keyboard: [[{ text: "❌ Reddedildi", callback_data: "noop" }]] },
        });
        return NextResponse.json({ ok: true });
      }

      // video_approve — hemen geri bildirim ver, Instagram işlemesi 2 dakikaya
      // kadar sürebilir (waitForContainerReady), Telegram callback'i o kadar
      // bekletmemek için "işleniyor" mesajı önce gönderiliyor.
      await telegramApi("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: `⏳ ${video.id} işleniyor, Instagram video hazırlıyor...`,
      });

      const accessToken = process.env.META_IG_ACCESS_TOKEN;
      const igUserId = process.env.META_IG_USER_ID;
      if (!accessToken || !igUserId) {
        await telegramApi("editMessageReplyMarkup", {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
          reply_markup: { inline_keyboard: [[{ text: "⚠️ Instagram bağlı değil", callback_data: "noop" }]] },
        });
        return NextResponse.json({ ok: false, error: "META_IG_ACCESS_TOKEN or META_IG_USER_ID not configured" }, { status: 500 });
      }

      const publishedId = await createInstagramReel(accessToken, igUserId, video);

      video.status = "posted";
      await updateVideoQueueFile(items, sha, `video: yayınlandı — ${video.id}`);

      await telegramApi("editMessageReplyMarkup", {
        chat_id: cq.message.chat.id,
        message_id: cq.message.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: "✅ Yayınlandı", url: `https://www.instagram.com/reel/${publishedId}/` }]],
        },
      });
      return NextResponse.json({ ok: true });
    } catch (err) {
      console.error("[telegram-webhook][video]", err);
      await telegramApi("sendMessage", {
        chat_id: cq.message.chat.id,
        text: `⚠️ Video yayınlama başarısız: ${err instanceof Error ? err.message : String(err)}`,
      }).catch(() => {});
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }

  const prNumber = Number(id);
  if (!["approve", "reject"].includes(action) || !Number.isFinite(prNumber)) {
    return NextResponse.json({ ok: false, error: "invalid callback_data" }, { status: 400 });
  }

  try {
    if (action === "approve") {
      await githubDispatch(prNumber);
      await telegramApi("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: `✅ PR #${prNumber} onaylandı, yayınlanıyor...`,
      });
      await telegramApi("editMessageReplyMarkup", {
        chat_id: cq.message.chat.id,
        message_id: cq.message.message_id,
        reply_markup: { inline_keyboard: [[{ text: "✅ Onaylandı — yayınlanıyor", callback_data: "noop" }]] },
      });
    } else {
      await githubClosePr(prNumber);
      await telegramApi("answerCallbackQuery", {
        callback_query_id: cq.id,
        text: `❌ PR #${prNumber} reddedildi.`,
      });
      await telegramApi("editMessageReplyMarkup", {
        chat_id: cq.message.chat.id,
        message_id: cq.message.message_id,
        reply_markup: { inline_keyboard: [[{ text: "❌ Reddedildi", callback_data: "noop" }]] },
      });
    }
  } catch (err) {
    console.error("[telegram-webhook]", err);
    await telegramApi("answerCallbackQuery", {
      callback_query_id: cq.id,
      text: "⚠️ Bir hata oluştu, tekrar dene.",
      show_alert: true,
    }).catch(() => {});
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
