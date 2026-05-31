import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DEFAULT_WORDS = [
  { en: "abandon", jp: "捨てる・放棄する", hint: "あ、バンドン！置いていかないで！" },
  { en: "absorb", jp: "吸収する", hint: "スポンジが水を吸い込むイメージ" },
  { en: "accurate", jp: "正確な", hint: "ピタッと当たる" },
  { en: "achieve", jp: "達成する", hint: "ゴールに届く" },
  { en: "adapt", jp: "適応する", hint: "環境に合わせて変身" },
  { en: "admire", jp: "称賛する", hint: "すごい！と見上げる" },
  { en: "advantage", jp: "有利・利点", hint: "先に進めるカード" },
  { en: "affect", jp: "影響する", hint: "心や結果に作用する" },
  { en: "analyze", jp: "分析する", hint: "バラして仕組みを見る" },
  { en: "appear", jp: "現れる", hint: "ぱっと出てくる" },
  { en: "approach", jp: "近づく・方法", hint: "そっと近づく" },
  { en: "argue", jp: "主張する・議論する", hint: "理由を出して言う" },
  { en: "avoid", jp: "避ける", hint: "サッとよける" },
  { en: "benefit", jp: "利益・恩恵", hint: "得するもの" },
  { en: "challenge", jp: "挑戦・課題", hint: "ボス戦" },
  { en: "compare", jp: "比較する", hint: "AとBを見比べる" },
  { en: "confident", jp: "自信がある", hint: "胸を張る" },
  { en: "consider", jp: "よく考える", hint: "一度立ち止まる" },
  { en: "create", jp: "創造する", hint: "ゼロから作る" },
  { en: "curious", jp: "好奇心がある", hint: "それ何？と知りたい" },
  { en: "develop", jp: "発達する・開発する", hint: "育って進化する" },
  { en: "efficient", jp: "効率的な", hint: "少ない力で大きな成果" },
  { en: "essential", jp: "不可欠な", hint: "ないと困る核心" },
  { en: "evidence", jp: "証拠", hint: "本当だと示す材料" },
  { en: "focus", jp: "集中する", hint: "一点に力を集める" },
  { en: "improve", jp: "改善する", hint: "前より良くする" },
  { en: "increase", jp: "増加する", hint: "ぐんぐん増える" },
  { en: "influence", jp: "影響・影響する", hint: "まわりに効いてくる力" },
  { en: "intend", jp: "意図する", hint: "するつもりでいる" },
  { en: "maintain", jp: "維持する", hint: "良い状態を保つ" },
  { en: "opportunity", jp: "機会", hint: "チャンスの扉" },
  { en: "participate", jp: "参加する", hint: "輪の中に入る" },
  { en: "predict", jp: "予測する", hint: "先を読む" },
  { en: "prevent", jp: "防ぐ", hint: "起こる前に止める" },
  { en: "purpose", jp: "目的", hint: "何のため？" },
  { en: "require", jp: "必要とする", hint: "必要条件" },
  { en: "respond", jp: "反応する・返答する", hint: "返す・応じる" },
  { en: "significant", jp: "重要な・かなりの", hint: "見逃せない大きさ" },
  { en: "solution", jp: "解決策", hint: "詰まりをほどく答え" },
  { en: "strategy", jp: "戦略", hint: "勝つための作戦" },
  { en: "support", jp: "支える・支持する", hint: "後ろから助ける" },
  { en: "transform", jp: "変形させる・一変させる", hint: "姿がガラッと変わる" },
  { en: "valuable", jp: "価値のある", hint: "大事にしたい" },
];

const STORAGE_KEY = "maha_chappy_vocab_v1";
const RESULT_WORDS = ["NICE", "GREAT", "MAHA!", "FEVER", "GENIUS", "CHAPPY!!"];

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage unavailable: ignore
  }
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function getRank(score) {
  if (score >= 12000) return "SSS 神速の単語魔法使い";
  if (score >= 8000) return "SS 光る語彙使い";
  if (score >= 5000) return "S チャッピー覚醒";
  if (score >= 3000) return "A 集中の達人";
  if (score >= 1200) return "B かなり強い";
  return "C まずは起動成功";
}

export default function MAHAChappy() {
  const saved = useMemo(loadSave, []);
  const [screen, setScreen] = useState("menu");
  const [customText, setCustomText] = useState(saved?.customText || "");
  const [wordStats, setWordStats] = useState(saved?.wordStats || {});
  const [bestScore, setBestScore] = useState(saved?.bestScore || 0);
  const [bestCombo, setBestCombo] = useState(saved?.bestCombo || 0);
  const [totalXP, setTotalXP] = useState(saved?.totalXP || 0);

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(75);
  const [level, setLevel] = useState(1);
  const [y, setY] = useState(0);
  const [current, setCurrent] = useState(null);
  const [choices, setChoices] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [feverUntil, setFeverUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [session, setSession] = useState({ correct: 0, wrong: 0, miss: 0, seen: 0, comboMax: 0 });
  const resolvingRef = useRef(false);
  const currentRef = useRef(current);

  const customWords = useMemo(() => {
    return customText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [en, jp] = line.split(/=|,|\t|：|:/).map((x) => x?.trim());
        if (!en || !jp) return null;
        return { en, jp, hint: "先生カスタム単語" };
      })
      .filter(Boolean);
  }, [customText]);

  const words = useMemo(() => {
    const merged = [...DEFAULT_WORDS, ...customWords];
    const seen = new Set();
    return merged.filter((w) => {
      const key = w.en.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [customWords]);

  const stars = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() * 2.3 + 0.8,
        opacity: Math.random() * 0.7 + 0.25,
        delay: Math.random() * 2,
      })),
    []
  );

  const fever = now < feverUntil;
  const chappyStage = totalXP >= 2200 ? "銀河アイドル" : totalXP >= 1200 ? "覚醒チャッピー" : totalXP >= 450 ? "光る見習い" : "たまごチャッピー";
  const chappyEmoji = totalXP >= 2200 ? "🌌" : totalXP >= 1200 ? "🪽" : totalXP >= 450 ? "✨" : "🥚";

  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  useEffect(() => {
    saveData({ customText, wordStats, bestScore, bestCombo, totalXP });
  }, [customText, wordStats, bestScore, bestCombo, totalXP]);

  function pickWord() {
    const weighted = words.map((w) => {
      const s = wordStats[w.en] || { right: 0, wrong: 0, miss: 0 };
      const mastery = Math.min(5, s.right - s.wrong * 0.7);
      const weakness = Math.max(0, s.wrong * 2 + s.miss * 2.5);
      const freshness = s.right ? 1 : 4;
      return { w, weight: Math.max(1, 8 - mastery + weakness + freshness + Math.random() * 3) };
    });
    const total = weighted.reduce((sum, item) => sum + item.weight, 0);
    let r = Math.random() * total;
    for (const item of weighted) {
      r -= item.weight;
      if (r <= 0) return item.w;
    }
    return weighted[0].w;
  }

  function makeChoices(answer) {
    const pool = words.filter((w) => w.en !== answer.en);
    const distractors = shuffle(pool)
      .slice(0, 3)
      .map((w) => w.jp);
    return shuffle([answer.jp, ...distractors]);
  }

  function spawnNext() {
    const next = pickWord();
    setCurrent(next);
    setChoices(makeChoices(next));
    setY(2);
    setLevel((prev) => clamp(1 + Math.floor((session.correct + session.seen) / 10), 1, 8));
  }

  function startGame() {
    setScore(0);
    setCombo(0);
    setLives(3);
    setTimeLeft(75);
    setLevel(1);
    setFeedback(null);
    setFeverUntil(0);
    setSession({ correct: 0, wrong: 0, miss: 0, seen: 0, comboMax: 0 });
    resolvingRef.current = false;
    setScreen("playing");
    setTimeout(spawnNext, 50);
  }

  function applyWordStat(word, type) {
    setWordStats((prev) => {
      const old = prev[word.en] || { right: 0, wrong: 0, miss: 0, last: 0 };
      const next = { ...old, last: Date.now() };
      if (type === "right") next.right += 1;
      if (type === "wrong") next.wrong += 1;
      if (type === "miss") next.miss += 1;
      return { ...prev, [word.en]: next };
    });
  }

  function resolve(choice, isMiss = false) {
    if (resolvingRef.current || screen !== "playing" || !currentRef.current) return;
    resolvingRef.current = true;
    const word = currentRef.current;
    const correct = !isMiss && choice === word.jp;
    const zoneBonus = y >= 42 && y <= 66;

    if (correct) {
      const nextCombo = combo + 1;
      const base = 100 + level * 15;
      const speedBonus = Math.round((100 - y) * 1.2);
      const comboBonus = nextCombo * 16;
      const feverBonus = fever ? 120 : 0;
      const mahaZone = zoneBonus ? 220 : 0;
      const gained = base + speedBonus + comboBonus + feverBonus + mahaZone;
      setScore((s) => s + gained);
      setCombo(nextCombo);
      setTotalXP((xp) => xp + 8 + Math.floor(nextCombo / 4));
      setBestCombo((b) => Math.max(b, nextCombo));
      setFeedback({ kind: zoneBonus ? "perfect" : fever ? "fever" : "good", text: zoneBonus ? "MAHA ZONE!!" : RESULT_WORDS[Math.floor(Math.random() * RESULT_WORDS.length)], sub: `+${gained}`, word });
      applyWordStat(word, "right");
      setSession((s) => ({ ...s, correct: s.correct + 1, seen: s.seen + 1, comboMax: Math.max(s.comboMax, nextCombo) }));
      if (nextCombo >= 5 && nextCombo % 5 === 0) setFeverUntil(Date.now() + 8500);
    } else {
      const wasMiss = isMiss;
      setCombo(0);
      if (wasMiss) setLives((h) => Math.max(0, h - 1));
      else setScore((s) => Math.max(0, s - 60));
      setFeedback({ kind: wasMiss ? "miss" : "bad", text: wasMiss ? "MISS...でも次で回収" : "惜しい！すぐ再出題", sub: `${word.en} = ${word.jp}`, word });
      applyWordStat(word, wasMiss ? "miss" : "wrong");
      setSession((s) => ({ ...s, wrong: s.wrong + (wasMiss ? 0 : 1), miss: s.miss + (wasMiss ? 1 : 0), seen: s.seen + 1 }));
    }

    setTimeout(() => {
      resolvingRef.current = false;
      if (screen === "playing") spawnNext();
    }, correct ? 480 : 850);
  }

  useEffect(() => {
    if (screen !== "playing") return;
    const t = setInterval(() => {
      setNow(Date.now());
      setTimeLeft((v) => Math.max(0, v - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [screen]);

  useEffect(() => {
    if (screen !== "playing") return;
    if (timeLeft <= 0 || lives <= 0) {
      setBestScore((b) => Math.max(b, score));
      setScreen("result");
    }
  }, [screen, timeLeft, lives, score]);

  useEffect(() => {
    if (screen !== "playing") return;
    let raf;
    let last = performance.now();
    const loop = (nowMs) => {
      const dt = (nowMs - last) / 16.67;
      last = nowMs;
      setY((prev) => {
        const speed = (0.17 + level * 0.02 + Math.min(combo, 20) * 0.004) * (fever ? 1.08 : 1);
        const next = prev + speed * dt;
        if (next >= 92 && !resolvingRef.current) {
          setTimeout(() => resolve(null, true), 0);
        }
        return Math.min(next, 94);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [screen, level, combo, fever]);

  const masteryList = useMemo(() => {
    return Object.entries(wordStats)
      .map(([en, s]) => ({ en, ...s, power: (s.right || 0) - (s.wrong || 0) * 1.3 - (s.miss || 0) * 1.6 }))
      .sort((a, b) => a.power - b.power)
      .slice(0, 6);
  }, [wordStats]);

  return (
    <div className="min-h-screen w-full overflow-hidden bg-slate-950 text-white selection:bg-fuchsia-400/30">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(168,85,247,0.28),transparent_35%),radial-gradient(circle_at_12%_80%,rgba(34,211,238,0.22),transparent_30%),radial-gradient(circle_at_90%_70%,rgba(244,63,94,0.22),transparent_30%)]" />
        {stars.map((s) => (
          <motion.span
            key={s.id}
            className="absolute rounded-full bg-white"
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, opacity: s.opacity }}
            animate={{ opacity: [s.opacity, 0.15, s.opacity], scale: [1, 1.7, 1] }}
            transition={{ duration: 2.5 + s.delay, repeat: Infinity, delay: s.delay }}
          />
        ))}
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-5 sm:px-6">
        <header className="mb-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.45em] text-cyan-200/80">English Vocab Arcade</div>
            <h1 className="bg-gradient-to-r from-cyan-200 via-fuchsia-200 to-amber-100 bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-5xl">
              MAHAチャッピー
            </h1>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-right shadow-2xl backdrop-blur">
            <div className="text-xs text-slate-300">BEST SCORE</div>
            <div className="text-2xl font-black text-amber-200">{bestScore.toLocaleString()}</div>
          </div>
        </header>

        {screen === "menu" && (
          <main className="grid flex-1 gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-[2rem] border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur-xl sm:p-7">
              <div className="mb-5 inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-sm font-bold text-cyan-100">
                落下 × 四択 × 連鎖 × 育成 × 苦手回収
              </div>
              <h2 className="mb-3 text-3xl font-black leading-tight sm:text-5xl">
                「覚える」より先に、<br />
                <span className="text-fuchsia-200">もう1回やりたい</span>を作る。
              </h2>
              <p className="mb-6 max-w-2xl text-base leading-8 text-slate-200">
                英単語が落ちてくる。意味を選ぶ。コンボが光る。苦手単語はこっそり戻ってくる。
                75秒で終わるから、授業のすき間・家のすき間・スマホを開いた瞬間に遊べます。
              </p>

              <div className="mb-6 grid gap-3 sm:grid-cols-3">
                {[
                  ["即快感", "正解0.5秒で光る・伸びる・鳴る"],
                  ["効率", "間違えた単語ほど再登場しやすい"],
                  ["育成", "XPでチャッピーが進化する"],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-3xl border border-white/10 bg-slate-950/45 p-4">
                    <div className="mb-1 text-lg font-black text-amber-100">{title}</div>
                    <div className="text-sm leading-6 text-slate-300">{body}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={startGame}
                  className="group relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-200 px-8 py-5 text-xl font-black text-slate-950 shadow-[0_0_45px_rgba(34,211,238,0.35)] transition hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="relative z-10">今すぐ75秒プレイ</span>
                  <span className="absolute inset-0 translate-x-[-120%] bg-white/40 blur-xl transition duration-700 group-hover:translate-x-[120%]" />
                </button>
                <button
                  onClick={() => {
                    setWordStats({});
                    setBestScore(0);
                    setBestCombo(0);
                    setTotalXP(0);
                  }}
                  className="rounded-3xl border border-white/15 bg-white/10 px-6 py-5 font-bold text-slate-100 transition hover:bg-white/15"
                >
                  記録リセット
                </button>
              </div>
            </section>

            <aside className="rounded-[2rem] border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="mb-5 rounded-3xl border border-fuchsia-200/20 bg-slate-950/55 p-5 text-center">
                <motion.div animate={{ y: [0, -7, 0], rotate: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 2.3 }} className="text-7xl">
                  {chappyEmoji}
                </motion.div>
                <div className="mt-2 text-sm text-slate-300">現在のチャッピー</div>
                <div className="text-2xl font-black text-fuchsia-100">{chappyStage}</div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-fuchsia-300" style={{ width: `${Math.min(100, (totalXP % 600) / 6)}%` }} />
                </div>
                <div className="mt-2 text-xs text-slate-400">TOTAL XP {totalXP}</div>
              </div>

              <label className="mb-2 block text-sm font-black text-cyan-100">先生カスタム単語</label>
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={'例：\nconvention=慣習・会議\nalter=変える\nurgency=緊急性'}
                className="h-36 w-full resize-none rounded-3xl border border-white/10 bg-slate-950/70 p-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
              />
              <div className="mt-2 text-xs leading-5 text-slate-400">1行に「英単語=日本語」。カンマ・タブ・コロンでもOK。</div>

              <div className="mt-5 rounded-3xl border border-white/10 bg-slate-950/45 p-4">
                <div className="mb-2 text-sm font-black text-amber-100">苦手候補</div>
                {masteryList.length === 0 ? (
                  <div className="text-sm text-slate-400">プレイすると、苦手単語がここに出ます。</div>
                ) : (
                  <div className="space-y-2">
                    {masteryList.map((w) => (
                      <div key={w.en} className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm">
                        <span className="font-bold">{w.en}</span>
                        <span className="text-slate-400">○{w.right || 0} ×{(w.wrong || 0) + (w.miss || 0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </main>
        )}

        {screen === "playing" && (
          <main className="grid flex-1 gap-4 lg:grid-cols-[1fr_310px]">
            <section className="relative min-h-[620px] overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/55 shadow-2xl backdrop-blur-xl">
              <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-4">
                <div className="grid grid-cols-4 gap-2 text-center text-xs sm:text-sm">
                  <div className="rounded-2xl bg-white/10 px-3 py-2"><div className="text-slate-400">SCORE</div><div className="font-black text-amber-100">{score.toLocaleString()}</div></div>
                  <div className="rounded-2xl bg-white/10 px-3 py-2"><div className="text-slate-400">COMBO</div><div className="font-black text-fuchsia-100">{combo}</div></div>
                  <div className="rounded-2xl bg-white/10 px-3 py-2"><div className="text-slate-400">TIME</div><div className="font-black text-cyan-100">{timeLeft}</div></div>
                  <div className="rounded-2xl bg-white/10 px-3 py-2"><div className="text-slate-400">LIFE</div><div className="font-black text-rose-100">{"♥".repeat(lives)}</div></div>
                </div>
                <button onClick={() => setScreen("menu")} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-bold hover:bg-white/15">
                  終了
                </button>
              </div>

              <div className="absolute left-1/2 top-[54%] h-24 w-[88%] -translate-x-1/2 rounded-[2rem] border border-cyan-200/40 bg-cyan-300/10 shadow-[0_0_55px_rgba(34,211,238,0.18)]">
                <div className="flex h-full items-center justify-center text-sm font-black tracking-[0.45em] text-cyan-100/70">MAHA ZONE</div>
              </div>

              <div className="absolute inset-x-0 top-24 bottom-44">
                <AnimatePresence mode="wait">
                  {current && (
                    <motion.div
                      key={`${current.en}-${session.seen}`}
                      initial={{ scale: 0.82, opacity: 0 }}
                      animate={{ scale: fever ? 1.08 : 1, opacity: 1, y: `${y * 4.15}px` }}
                      exit={{ scale: 1.25, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 180, damping: 19 }}
                      className="absolute left-1/2 top-0 -translate-x-1/2"
                    >
                      <div className={`relative rounded-[2rem] border px-10 py-6 text-center shadow-2xl ${fever ? "border-amber-200/60 bg-amber-200/15 shadow-amber-300/30" : "border-fuchsia-200/35 bg-white/10 shadow-fuchsia-500/20"}`}>
                        <div className="absolute -inset-3 rounded-[2.4rem] bg-gradient-to-r from-cyan-400/20 via-fuchsia-400/20 to-amber-300/20 blur-xl" />
                        <div className="relative text-5xl font-black tracking-tight sm:text-7xl">{current.en}</div>
                        <div className="relative mt-2 text-sm text-slate-300">{current.hint}</div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -30, scale: 1.15 }}
                    className="pointer-events-none absolute left-1/2 top-[38%] z-30 -translate-x-1/2 text-center"
                  >
                    <div className={`text-5xl font-black drop-shadow-2xl sm:text-7xl ${feedback.kind === "bad" || feedback.kind === "miss" ? "text-rose-200" : feedback.kind === "perfect" ? "text-cyan-100" : "text-amber-100"}`}>
                      {feedback.text}
                    </div>
                    <div className="mt-2 rounded-full bg-slate-950/70 px-4 py-2 text-lg font-bold text-white">{feedback.sub}</div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="absolute inset-x-0 bottom-0 z-20 grid gap-3 bg-gradient-to-t from-slate-950 via-slate-950/95 to-transparent p-4 pt-16 sm:grid-cols-2">
                {choices.map((c, i) => (
                  <button
                    key={`${c}-${i}`}
                    onClick={() => resolve(c, false)}
                    className="group rounded-3xl border border-white/10 bg-white/10 p-4 text-left text-lg font-black shadow-lg backdrop-blur transition hover:-translate-y-1 hover:border-cyan-200/45 hover:bg-white/15 active:translate-y-0"
                  >
                    <span className="mr-3 inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-950/70 text-cyan-100">{i + 1}</span>
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </section>

            <aside className="rounded-[2rem] border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
              <div className={`rounded-3xl border p-5 text-center ${fever ? "border-amber-200/40 bg-amber-200/10" : "border-white/10 bg-slate-950/45"}`}>
                <motion.div animate={{ scale: fever ? [1, 1.16, 1] : [1, 1.04, 1], rotate: fever ? [-5, 5, -5] : [-2, 2, -2] }} transition={{ repeat: Infinity, duration: fever ? 0.55 : 2.1 }} className="text-7xl">
                  {fever ? "🔥" : chappyEmoji}
                </motion.div>
                <div className="mt-2 text-sm text-slate-300">{fever ? "FEVER中：得点アップ" : chappyStage}</div>
                <div className="text-2xl font-black text-fuchsia-100">Combo {combo}</div>
              </div>

              <div className="mt-4 rounded-3xl border border-white/10 bg-slate-950/45 p-4">
                <div className="mb-2 flex justify-between text-sm"><span className="text-slate-400">Level</span><span className="font-black text-cyan-100">{level}</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-200" style={{ width: `${Math.min(100, ((session.correct + session.seen) % 10) * 10)}%` }} /></div>
              </div>

              <div className="mt-4 rounded-3xl border border-white/10 bg-slate-950/45 p-4">
                <div className="mb-3 text-sm font-black text-amber-100">ゲームの勝ち筋</div>
                <ul className="space-y-2 text-sm leading-6 text-slate-300">
                  <li>① 迷ったら早めに押す。テンポが正義。</li>
                  <li>② 真ん中のMAHA ZONEで押すと高得点。</li>
                  <li>③ 間違えた単語は後で戻ってくる。</li>
                  <li>④ 5コンボごとにFEVER発動。</li>
                </ul>
              </div>

              <div className="mt-4 rounded-3xl border border-white/10 bg-slate-950/45 p-4 text-sm text-slate-300">
                <div className="font-black text-cyan-100">現在の単語数：{words.length}</div>
                <div className="mt-1">標準単語＋先生カスタム単語で出題中。</div>
              </div>
            </aside>
          </main>
        )}

        {screen === "result" && (
          <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center">
            <section className="w-full rounded-[2rem] border border-white/10 bg-white/10 p-7 text-center shadow-2xl backdrop-blur-xl">
              <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-7xl">🏆</motion.div>
              <h2 className="mt-3 text-4xl font-black text-amber-100">{getRank(score)}</h2>
              <div className="mt-2 text-slate-300">75秒チャレンジ終了</div>
              <div className="mt-6 grid gap-3 sm:grid-cols-4">
                {[
                  ["Score", score.toLocaleString()],
                  ["Correct", session.correct],
                  ["Miss/Wrong", session.wrong + session.miss],
                  ["Max Combo", Math.max(session.comboMax, combo)],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-3xl border border-white/10 bg-slate-950/45 p-4">
                    <div className="text-xs text-slate-400">{k}</div>
                    <div className="text-2xl font-black text-white">{v}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/45 p-5 text-left">
                <div className="mb-2 text-lg font-black text-cyan-100">次に伸びる単語</div>
                {masteryList.length === 0 ? (
                  <div className="text-slate-400">まだデータが少ないです。もう1回プレイすると精度が上がります。</div>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {masteryList.map((w) => (
                      <div key={w.en} className="rounded-2xl bg-white/5 px-4 py-3">
                        <div className="font-black">{w.en}</div>
                        <div className="text-sm text-slate-400">正解 {w.right || 0} ／ 苦手 {(w.wrong || 0) + (w.miss || 0)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button onClick={startGame} className="rounded-3xl bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-200 px-8 py-5 text-xl font-black text-slate-950 transition hover:scale-[1.02] active:scale-[0.98]">
                  もう1回 MAHAる
                </button>
                <button onClick={() => setScreen("menu")} className="rounded-3xl border border-white/15 bg-white/10 px-7 py-5 font-bold hover:bg-white/15">
                  メニューへ
                </button>
              </div>
            </section>
          </main>
        )}
      </div>
    </div>
  );
}
