// Các tính năng AI giữ nguyên từ Worker cũ (Workers AI + Azure nếu có khóa)
const MAX_AUDIO = 15e5;
const SPEECH_LANGS = new Set(["vi-VN", "zh-TW", "zh-CN"]);
const TEXT_LANGS = new Set(["vi", "zh-Hant", "zh-Hans"]);

function fail(msg, status = 400) {
  const e = new Error(msg);
  e.status = status;
  return e;
}

export async function translate(env, body) {
  const text = String(body?.text || "").trim();
  const from = String(body?.from || "");
  const to = String(body?.to || "");
  if (!text || text.length > 500) throw fail("text must be 1-500 characters");
  if (!TEXT_LANGS.has(from) || !TEXT_LANGS.has(to) || from === to) throw fail("bad language pair");
  if (!env.TRANSLATOR_KEY) throw fail("translator not configured", 501);
  const q = new URLSearchParams({ "api-version": "3.0", from, to });
  if (to !== "vi") q.set("toScript", "Latn");
  const r = await fetch(`https://api.cognitive.microsofttranslator.com/translate?${q}`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": env.TRANSLATOR_KEY,
      "Ocp-Apim-Subscription-Region": env.TRANSLATOR_REGION || "global",
      "Content-Type": "application/json"
    },
    body: JSON.stringify([{ Text: text }])
  });
  if (!r.ok) throw fail(`translator ${r.status}: ${(await r.text()).slice(0, 200)}`, 502);
  const t = (await r.json())[0]?.translations?.[0];
  return { text: t?.text || "", pinyin: t?.transliteration?.text };
}

async function readAudio(req) {
  const buf = await req.arrayBuffer();
  if (!buf.byteLength) throw fail("empty audio");
  if (buf.byteLength > MAX_AUDIO) throw fail("audio too long");
  return buf;
}

function speechUrl(env, lang, extra = {}) {
  if (!env.SPEECH_KEY || !env.SPEECH_REGION) throw fail("speech not configured", 501);
  const q = new URLSearchParams({ language: lang, format: "detailed", ...extra });
  return `https://${env.SPEECH_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?${q}`;
}

// Nhận giọng bằng Whisper (Workers AI), tự biết người học nói tiếng Việt hay tiếng Trung.
// Trả { text, lang: "vi" | "zh", prob }. Không lưu âm thanh.
const WHISPER = "@cf/openai/whisper-large-v3-turbo";
// câu Whisper hay bịa ra khi đoạn ghi gần như im lặng
const GHOST = /subscribe|đăng ký kênh|ghiền mì gõ|la la school|cảm ơn (các bạn )?đã (theo dõi|xem)|点赞|點贊|订阅|訂閱|字幕|謝謝(大家)?(觀看|收看)|谢谢(大家)?(观看|收看)/i;

function toBase64(buf) {
  const u = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}

async function whisperOnce(env, audio, language) {
  const r = await env.AI.run(WHISPER, { audio, task: "transcribe", vad_filter: true, condition_on_previous_text: false, ...(language ? { language } : {}) });
  const segs = r?.segments || [];
  const text = String(r?.text || "").trim();
  return {
    text: GHOST.test(text) ? "" : text,
    lang: language || r?.transcription_info?.language || "",
    prob: Number(r?.transcription_info?.language_probability ?? 0),
    // độ chắc chắn của câu nghe được (gần 0 = chắc)
    score: segs.length ? segs.reduce((a, x) => a + Number(x.avg_logprob ?? -9), 0) / segs.length : -9
  };
}

// câu tiếng Trung phải có chữ Hán, câu tiếng Việt thì không
const fits = (x) => !!x.text && (x.lang === "zh" ? /[\u3400-\u9fff]/.test(x.text) : x.lang === "vi" && !/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(x.text));

async function whisper(env, want, buf) {
  if (!env.AI) throw fail("AI binding not configured", 501);
  const audio = toBase64(buf);
  if (want !== "auto") {
    const r = await whisperOnce(env, audio, want);
    return { text: fits(r) ? r.text : "", lang: want, prob: r.prob };
  }
  // thời gian trả lời dao động 1-7 giây: gửi ba lượt song song, dùng ngay kết quả chắc chắn về trước
  return new Promise((resolve, reject) => {
    const got = {};
    let left = 3;
    let lastError;
    let sent = false;
    const send = (r) => {
      if (sent) return;
      sent = true;
      resolve({ text: r?.text || "", lang: r?.lang || "", prob: r?.prob || 0 });
    };
    const look = () => {
      const { auto, vi, zh } = got;
      if (auto && fits(auto) && auto.prob >= 0.6) return send(auto);
      const all = [auto, vi, zh].filter((x) => x && fits(x)).sort((a, b) => b.score - a.score);
      // hai lượt ép tiếng đã về và một bên chắc hơn hẳn: khỏi chờ lượt tự nhận
      if (vi && zh && all[0] && (!all[1] || all[0].score - all[1].score > 0.2)) return send(all[0]);
      if (!left) return Object.keys(got).length ? send(all[0]) : reject(lastError);
    };
    for (const [k, l] of [["auto"], ["vi", "vi"], ["zh", "zh"]])
      whisperOnce(env, audio, l)
        .then((r) => (got[k] = r), (e) => (lastError = e))
        .then(() => (left--, look()));
  });
}

export async function stt(env, url, req) {
  const lang = url.searchParams.get("lang") || "";
  if (lang === "auto" || lang === "vi" || lang === "zh") return whisper(env, lang, await readAudio(req));
  if (!SPEECH_LANGS.has(lang)) throw fail("bad lang");
  // app bản cũ còn lưu trên máy vẫn gọi mã tiếng của Azure: chưa có khóa thì nghe bằng Whisper
  if (!env.SPEECH_KEY) return whisper(env, lang.slice(0, 2), await readAudio(req));
  const r = await fetch(speechUrl(env, lang), {
    method: "POST",
    headers: { "Ocp-Apim-Subscription-Key": env.SPEECH_KEY, "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000" },
    body: await readAudio(req)
  });
  if (!r.ok) throw fail(`speech ${r.status}: ${(await r.text()).slice(0, 200)}`, 502);
  const j = await r.json();
  return { status: j.RecognitionStatus, text: j.DisplayText || j.NBest?.[0]?.Display || "" };
}

export async function assess(env, url, req) {
  const lang = url.searchParams.get("lang") || "";
  const ref = (url.searchParams.get("ref") || "").trim();
  if (lang !== "zh-TW" && lang !== "zh-CN") throw fail("bad lang");
  if (!env.SPEECH_KEY) throw fail("Bạn đang mở bản cũ của app. Đóng hẳn app rồi mở lại để chấm phát âm bằng bản mới.", 501);
  if (!ref || ref.length > 200) throw fail("reference text must be 1-200 characters");
  const cfg = { ReferenceText: ref, GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive", EnableMiscue: "True" };
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(cfg))));
  const r = await fetch(speechUrl(env, lang), {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": env.SPEECH_KEY,
      "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
      "Pronunciation-Assessment": b64
    },
    body: await readAudio(req)
  });
  if (!r.ok) throw fail(`speech ${r.status}: ${(await r.text()).slice(0, 200)}`, 502);
  const j = await r.json();
  return { status: j.RecognitionStatus, display: j.DisplayText || "", best: j.NBest?.[0] || null };
}

var DEFAULT_MODELS = ["@cf/qwen/qwen3.8-27b", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];
function systemPrompt(std, task) {
  const script = std === "cn" ? "simplified characters (Mainland China)" : "traditional characters (Taiwan)";
  const reading = std === "cn" ? "Use Mainland Putonghua readings (e.g. \u5783\u573E la1 ji1), with neutral tones (5) where Mainland speech uses them." : "Use Taiwan Mandarin (Guoyu) readings (e.g. \u5783\u573E le4 se4, \u661F\u671F xing1 qi2), and fewer neutral tones as Taiwan speakers say them.";
  const common = [
    "You help Vietnamese adults learn Mandarin.",
    `hanzi: the Mandarin sentence in ${script}, natural spoken style, keep sentence punctuation.`,
    `pinyin: the reading of hanzi in numbered pinyin, ONE syllable per Chinese character, space separated, in order (e.g. "wo3 xi1 wang4"). Citation tones (no tone sandhi). Choose the reading that fits the context for characters with several readings (\u884C hang2/xing2, \u4E86 le5/liao3, \u5F97 de5/dei3/de2). ${reading}`,
    "vi: natural Vietnamese meaning WITH full diacritics.",
    'Reply with JSON only: {"kind": "...", "hanzi": "...", "pinyin": "...", "vi": "..."}'
  ];
  const tasks = {
    auto: [
      "The user typed ONE of: (a) Hanyu Pinyin, often WITHOUT tone marks; (b) Vietnamese, possibly WITHOUT diacritics; (c) Chinese characters.",
      'kind: "pinyin" | "vietnamese" | "chinese".',
      'For pinyin input: EXACTLY one character per typed syllable, same order, nothing added or removed; pick words that make sense together (liuli after "zhongwen geng" = \u6D41\u5229, not \u7409\u7483).',
      'For Vietnamese input: first restore missing diacritics in your head ("toi met qua" = "t\xF4i m\u1EC7t qu\xE1"), then translate faithfully into Mandarin.'
    ],
    zh2vi: ['The user gives a Chinese sentence. kind: "chinese". hanzi: the same sentence (do not change it). Translate it faithfully into Vietnamese.']
  };
  return [...tasks[task] || tasks.auto, ...common].join("\n");
}

function parseJson(r) {
  if (r && typeof r === "object") return r;
  const m = String(r || "").replace(/<think>[\s\S]*?<\/think>/g, "").match(/\{[\s\S]*\}/);
  try {
    return m ? JSON.parse(m[0]) : null;
  } catch {
    return null;
  }
}

async function pickSenses(env, text) {
  if (!text || text.length > 4e3) throw fail("text must be 1-4000 characters");
  const system = [
    "Each line is a Chinese character followed by its dictionary meanings in Vietnamese, numbered.",
    "For each character, choose the ONE number whose meaning is the most common in everyday modern Mandarin",
    "(what a learner meets first when the character stands alone or in its most frequent words).",
    'You may only choose one of the listed numbers. Reply with JSON only: {"\u5B57": number, ...} for every line.'
  ].join("\n");
  let lastError = "no model";
  for (const model of (env.AI_MODELS || "").split(",").map((x) => x.trim()).filter(Boolean).concat(DEFAULT_MODELS)) {
    try {
      const out = await env.AI.run(model, {
        messages: [
          { role: "system", content: system },
          { role: "user", content: model.includes("qwen") ? text + " /no_think" : text }
        ],
        max_tokens: 1500,
        temperature: 0
      });
      const r = parseJson(out?.response ?? out?.choices?.[0]?.message?.content);
      if (r && typeof r === "object" && Object.keys(r).length) return { picks: r, model };
      lastError = model + ": no JSON";
    } catch (e) {
      lastError = model + ": " + String(e.message || e);
    }
  }
  throw fail("AI: " + lastError, 502);
}

export async function interpret(env, body) {
  if (body?.task === "senses") {
    if (!env.AI) throw fail("AI binding not configured", 501);
    return pickSenses(env, String(body?.text || "").trim());
  }
  const text = String(body?.text || "").trim();
  const std = body?.std === "cn" ? "cn" : "tw";
  const task = body?.task === "zh2vi" ? "zh2vi" : "auto";
  if (!text || text.length > 300) throw fail("text must be 1-300 characters");
  if (!env.AI) throw fail("AI binding not configured", 501);
  const models = (env.AI_MODELS || "").split(",").map((x) => x.trim()).filter(Boolean);
  let lastError = "no model";
  for (const model of models.length ? models : DEFAULT_MODELS) {
    try {
      const out = await env.AI.run(model, {
        messages: [
          { role: "system", content: systemPrompt(std, task) },
          // Qwen 3 models think before answering unless told not to; the answer must fit max_tokens
          { role: "user", content: model.includes("qwen") ? text + " /no_think" : text }
        ],
        max_tokens: 1200,
        temperature: 0.1
      });
      const r = parseJson(out?.response ?? out?.choices?.[0]?.message?.content);
      if (!r || typeof r.hanzi !== "string" || !r.hanzi.trim()) {
        lastError = model + ": no JSON";
        continue;
      }
      return {
        kind: String(r.kind || "unknown"),
        hanzi: r.hanzi.trim(),
        // some models number the syllables ("1. wo3 2. men5"): keep the syllables only
        pinyin: String(r.pinyin || "").replace(/\b\d+\.\s*/g, "").replace(/[,，]/g, " ").replace(/\s+/g, " ").trim(),
        vi: String(r.vi || "").trim(),
        model
      };
    } catch (e) {
      lastError = model + ": " + String(e.message || e);
    }
  }
  throw fail("AI: " + lastError, 502);
}

