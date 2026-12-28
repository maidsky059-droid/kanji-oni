// ===== 漢字検定道場（5級）=====
// 練習（11分野・10問ずつ）、まちがい直し、ミニ検定、本番形式の模擬試験（200点・60分）
// 問題は dojo-data.js と ALL（読み・書き取り）、BUSHU（部首）、STROKES（画数）から作る
const DJ = (() => {
  const G6 = '並乱乳亡仁供俳俵値傷優党冊処券刻割創劇勤危卵厳収后否吸呼善困垂域奏奮姿存孝宅宇宗宙宝宣密寸専射将尊就尺届展層己巻幕干幼庁座延律従忘忠恩憲我批承担拝拡捨探推揮操敬敵映晩暖暮朗机枚染株棒模権樹欲段沿泉洗派済源潮激灰熟片班異疑痛皇盛盟看砂磁私秘穀穴窓筋策簡糖系紅納純絹縦縮署翌聖肺胃背胸脳腸腹臓臨至舌若著蒸蔵蚕衆裁装裏補視覧討訪訳詞誌認誕誠誤論諸警貴賃退遺郵郷針銭鋼閉閣降陛除障難革頂預骨';
  const rows = k => DJ_DATA[k].trim().split('\n').map(l => l.split('|'));
  const D = {}; for (const k in DJ_DATA) D[k] = rows(k);
  const kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
  // 部首の べつの呼び方もいっしょに見せる
  const ALIAS = {'攵': 'のぶん・ぼくづくり', '辶': 'しんにょう・しんにゅう', '罒': 'あみがしら・あみめ・よこめ', '灬': 'れんが・れっか', '幺': 'よう・いとがしら', '戈': 'ほこづくり・ほこがまえ',
    '革': 'かくのかわ・つくりがわ', '尸': 'かばね・しかばね', '冂': 'どうがまえ・けいがまえ・まきがまえ', '卩': 'わりふ・ふしづくり', '殳': 'るまた・ほこづくり', '干': 'かん・いちじゅう', '亠': 'なべぶた・けいさんかんむり', '儿': 'ひとあし・にんにょう', '王': 'おうへん・たまへん'};
  const bName = ch => ALIAS[BUSHU[ch][0]] || BUSHU[ch][1];
  const ONKUN = ['ア　音と音', 'イ　音と訓', 'ウ　訓と訓', 'エ　訓と音'];
  const KOUSEI = ['ア　反対や対になる意味（強弱）', 'イ　同じような意味（進行）', 'ウ　上の字が下の字を説明（国旗）', 'エ　下の字から上の字へ返って読む（消火）'];
  const by = (arr, k, f) => arr.find(r => f(r) === k);
  const okAll = s => [...s].every(c => RECOG.has(c));
  const readPool = () => ALL.filter(a => [...a.target].some(c => G6.includes(c)));
  const uniqBy = (arr, f) => { const s = new Set(); return arr.filter(x => !s.has(f(x)) && s.add(f(x))); };

  // 分野。n=本番の問題数 p=1問の点 m=ミニ検定の問題数 pick(n)=問題のキーをえらぶ make(key)=問題を作る
  const SEC = [
    {name: '漢字の読み', short: '読み', n: 20, p: 1, m: 5, log: 'yomi', inst: '赤い漢字の読みを ひらがなで書こう',
      tip: '送りがなの部分は 書かないよ。赤い字の読みだけ！',
      pick: n => uniqBy(shuffle(readPool()), a => a.target).slice(0, n).map(a => a.id),
      make: k => { const a = ALL.find(x => x.id === k); return a && {t: 'kana', w: a.target, p: `${esc(a.pre)}<b class="djt">${esc(a.target)}</b>${esc(a.post)}`, a: a.yomi}; }},
    {name: '部首と部首名', short: '部首', n: 10, p: 1, m: 2, log: 'bushu', inst: '部首と 部首の名前を えらぼう',
      tip: '「部首」は 辞書で漢字をさがすときの 目じるしの部分。',
      pick: n => shuffle([...G6].filter(c => BUSHU[c])).slice(0, n / 2).flatMap(c => [c + '.c', c + '.n']),
      make: k => { const c = k[0], isN = k.endsWith('n'), b = BUSHU[c]; if (!b) return null;
        const others = shuffle(uniqBy(Object.keys(BUSHU).filter(x => BUSHU[x][0] !== b[0] && bName(x) !== bName(c)), x => isN ? bName(x) : BUSHU[x][0])).slice(0, 7);
        return {t: 'choice', w: c, big: c, sub: isN ? '部首の名前は？' : '部首は どれ？', opts: shuffle([c, ...others]).map(x => isN ? bName(x) : BUSHU[x][0]), a: isN ? bName(c) : b[0], cls: isN ? 'txt' : 'sym', ex: `「${c}」の部首は「${b[0]}」（${bName(c)}）`}; }},
    {name: '筆順と画数', short: '画数', n: 10, p: 1, m: 2, inst: '赤い画は何画目？ 全部で何画？ 数字で答えよう',
      tip: '指で空中に書きながら 数えてみよう。',
      pick: n => shuffle([...G6].filter(c => STROKES[c] && STROKES[c].length >= 5)).slice(0, n / 2).flatMap(c => { const i = 1 + Math.floor(Math.random() * (STROKES[c].length - 1)); return [`${c}.${i}.n`, `${c}.${i}.t`]; }),
      make: k => { const [c, i, s] = k.split('.'), n = STROKES[c].length; return {t: 'num', w: c, stroke: [c, +i], sub: s === 'n' ? '赤い画は 何画目？' : '総画数は 何画？', a: String(s === 'n' ? +i + 1 : n), ex: `赤い画は${+i + 1}画目、ぜんぶで${n}画`}; }},
    {name: '漢字と送りがな', short: '送りがな', n: 5, p: 2, m: 1, log: 'kaki', inst: 'カタカナを 漢字一字と送りがなで書こう',
      tip: '形が変わるところから 送りがなにするのが基本。「おぎな-う・おぎな-わない」→ 補う',
      pick: n => shuffle(D.okuri).slice(0, n).map(r => r[0] + r[1]),
      make: k => { const r = by(D.okuri, k, r => r[0] + r[1]); return r && {t: 'okuri', w: r[0], n: 1, p: `${esc(r[3])}<b class="djt">${kata(r[2])}</b>${esc(r[4])}`, a: r[0], o: r[1], ex: `${r[0]}${r[1]}（${r[2]}）`}; }},
    {name: '音と訓', short: '音と訓', n: 10, p: 2, m: 3, inst: '熟語の読みは どの組み合わせ？',
      tip: '聞いただけで意味がわかるのが 訓読み（やま）、わかりにくいのが 音読み（サン）。',
      pick: n => shuffle(D.onkun).slice(0, n).map(r => r[0]),
      make: k => { const r = by(D.onkun, k, r => r[0]); return r && {t: 'choice', w: r[0], big: r[0], opts: ONKUN, a: ONKUN['アイウエ'.indexOf(r[2])], cls: 'txt2', ex: `${r[0]}（${r[1]}）は ${ONKUN['アイウエ'.indexOf(r[2])].slice(2)}`}; }},
    {name: '四字の熟語', short: '四字熟語', n: 10, p: 2, m: 3, log: 'kaki', inst: 'カタカナを 漢字一字になおそう',
      tip: '意味といっしょに覚えると 忘れにくいよ。',
      pick: n => shuffle(D.yoji).slice(0, n).map(r => r[0]),
      make: k => { const r = by(D.yoji, k, r => r[0]); if (!r) return null; const i = +r[2], c = [...r[0]];
        return {t: 'hand', w: c[i], n: 1, big4: 1, p: c.map((x, j) => j === i ? `<b class="djt">${kata(r[3])}</b>` : x).join(''), a: c[i], ex: `${r[0]}（${r[1]}）<br>${r[4]}`}; }},
    {name: '対義語・類義語', short: '対義・類義', n: 10, p: 2, m: 3, log: 'kaki', inst: '□に入る漢字一字を 下のひらがなから えらんで書こう',
      tip: '対義語は 反対・対になることば、類義語は よくにた意味のことば。',
      pick: n => { const h = Math.ceil(n / 2); return [...shuffle(D.taigi.filter(r => r[0] === '対')).slice(0, h), ...shuffle(D.taigi.filter(r => r[0] === '類')).slice(0, n - h)].map(r => r[1] + '-' + r[2]); },
      make: k => { const r = by(D.taigi, k, r => r[1] + '-' + r[2]); if (!r) return null; const i = +r[3], c = [...r[2]], ty = r[0] === '対' ? '対義語' : '類義語';
        const hint = shuffle([r[4], ...shuffle([...new Set(D.taigi.map(x => x[4]).filter(x => x !== r[4]))]).slice(0, 7)]);
        return {t: 'hand', w: c[i], n: 1, big4: 1, sub: ty, p: `${r[1]} ― ${c.map((x, j) => j === i ? '<b class="djbox">　</b>' : x).join('')}`, hint, a: c[i], ex: `${r[1]} ${r[0] === '対' ? '⇔' : '＝'} ${r[2]}（「${r[4]}」を使う）`}; }},
    {name: '熟語作り', short: '熟語作り', n: 5, p: 2, m: 1, inst: '意味に合う熟語を 漢字を二つえらんで作ろう',
      tip: '意味の文の中に ヒントの言葉がかくれているよ。',
      pick: n => shuffle(D.tsukuri).slice(0, n).map(r => r[0]),
      make: k => { const r = by(D.tsukuri, k, r => r[0]); if (!r) return null;
        const rest = shuffle([...new Set(D.tsukuri.filter(x => x !== r).map(x => x[0]).join(''))].filter(c => !r[0].includes(c))).slice(0, 10);
        return {t: 'tiles', w: r[0], p: esc(r[2]), opts: shuffle([...r[0], ...rest]), a: r[0], ex: `${r[0]}（${r[1]}）`}; }},
    {name: '熟語の構成', short: '熟語の構成', n: 10, p: 2, m: 3, inst: '二つの漢字は どんな関係？',
      tip: '訓読みにして 短い文を作ってみよう。「消火」→ 火を消す だから エ。',
      pick: n => shuffle(D.kousei).slice(0, n).map(r => r[0]),
      make: k => { const r = by(D.kousei, k, r => r[0]); return r && {t: 'choice', w: r[0], big: r[0], opts: KOUSEI, a: KOUSEI['アイウエ'.indexOf(r[2])], cls: 'txt2', ex: `${r[0]}（${r[1]}）… ${r[3]}`}; }},
    {name: '同じ読みの漢字', short: '同じ読み', n: 10, p: 2, m: 3, log: 'kaki', inst: 'カタカナを 漢字になおそう。同じ読みに注意！',
      tip: '文の意味を考えて 使い分けよう。',
      pick: n => { const g = {}; D.doon.forEach(r => (g[r[0]] = g[r[0]] || []).push(r)); return shuffle(Object.values(g)).slice(0, Math.ceil(n / 2)).flatMap(x => shuffle(x).slice(0, 2)).slice(0, n).map(r => r[1] + r[2]); },
      make: k => { const r = by(D.doon, k, r => r[1] + r[2]); return r && {t: 'hand', w: r[2], n: [...r[2]].length, p: `${esc(r[1])}<b class="djt">${kata(r[0])}</b>${esc(r[3])}`, a: r[2], ex: `同じ読み：${D.doon.filter(x => x[0] === r[0]).map(x => x[2]).join('・')}`}; }},
    {name: '漢字の書き取り', short: '書き取り', n: 20, p: 2, m: 5, log: 'kaki', inst: 'カタカナを 漢字になおそう',
      tip: 'とめ・はね・はらいまで ていねいに。配点がいちばん大きい分野！',
      pick: n => uniqBy(shuffle(readPool().filter(a => [...a.target].length <= 3 && okAll(a.target))), a => a.target).slice(0, n).map(a => a.id),
      make: k => { const a = ALL.find(x => x.id === k); return a && {t: 'hand', w: a.target, n: [...a.target].length, p: `${esc(a.pre)}<b class="djt">${kata(a.yomi)}</b>${esc(a.post)}`, a: a.target}; }},
  ];
  const TOTAL = SEC.reduce((s, x) => s + x.n * x.p, 0);   // 200
  const build = (si, k) => { const q = SEC[si].make(k); return q && Object.assign(q, {s: si, k, id: si + ':' + k}); };

  // ---- 記録 ----
  const st = () => { const d = S.dojo = S.dojo || {}; d.best = d.best || {}; d.miss = d.miss || {}; d.exams = d.exams || []; return d; };
  const BELTS = [['白帯', '#f4f4f4'], ['黄帯', '#f5d13d'], ['緑帯', '#4fb86a'], ['青帯', '#4b86e8'], ['茶帯', '#9a6236'], ['黒帯', '#23202b'], ['金の黒帯', '#e9b949']];
  function beltNo(){
    const d = st(), n = SEC.filter((_, i) => (d.best[i] || 0) >= 80).length, top = Math.max(0, ...d.exams.filter(e => !e.mini).map(e => e.score));
    return top >= 180 ? 6 : top >= 140 ? 5 : n >= 11 ? 4 : n >= 7 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0;
  }
  const NEXT = ['2つの分野で 80点以上を取ると 黄帯', '4つの分野で 80点以上を取ると 緑帯', '7つの分野で 80点以上を取ると 青帯', '11分野すべて 80点以上で 茶帯', '模擬試験で 140点以上を取ると 黒帯（合格！）', '模擬試験で 180点以上を取ると 金の黒帯', '師範も おどろく 最高の帯だ！'];
  const beltTag = i => `<span class="djbelt" style="--b:${BELTS[i][1]}"><i></i>${BELTS[i][0]}</span>`;
  const EX_KEY = () => SAVE_KEY + '_exam';
  const loadExam = () => { try { return JSON.parse(localStorage.getItem(EX_KEY())); } catch (e) { return null; } };
  const saveExam = x => { try { x ? localStorage.setItem(EX_KEY(), JSON.stringify(x)) : localStorage.removeItem(EX_KEY()); } catch (e) {} };
  const missList = () => Object.keys(st().miss).map(id => { const i = id.indexOf(':'); try { return build(+id.slice(0, i), id.slice(i + 1)); } catch (e) { return null; } }).filter(Boolean);

  // ---- 今日の勉強（漢字検定の11分野＋鬼の再来の復習・聞かれる字は すべて6年生の漢字）----
  // 鬼の再来（前に正解した問題の復習）は 読み・書き取りの9問のところに入る。9体より多い日は そのぶん問題がふえる（15体まで）
  const DAY = [[10, 5], [0, 4], [1, 2], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 2]], DAY_N = 20;
  const DROW = {3: ['okuri', r => r[0] + r[1], r => r[0]], 4: ['onkun', r => r[0], r => r[0]], 5: ['yoji', r => r[0], r => [...r[0]][+r[2]]],
    6: ['taigi', r => r[1] + '-' + r[2], r => [...r[2]][+r[3]]], 7: ['tsukuri', r => r[0], r => r[0]], 8: ['kousei', r => r[0], r => r[0]], 9: ['doon', r => r[1] + r[2], r => r[2]]};
  function dayPick(si, n){
    if (si === 0 || si === 10) return Array.from({length: n}, () => pickG6(si ? 'kaki' : 'yomi', si ? a => [...a.target].length <= 3 && okAll(a.target) : null).it.id);
    if (si === 1) return Array.from({length: n}, (_, i) => pickG6('bushu').bch + (i % 2 ? '.n' : '.c'));
    const seen = g6Seen(), g = w => [...w].filter(c => G6.includes(c)), bump = w => g(w).forEach(c => seen[c] = (seen[c] || 0) + 1);
    if (si === 2) return Array.from({length: n}, () => { const c = least([...G6].filter(c => STROKES[c] && STROKES[c].length >= 5), c => seen[c] || 0); bump(c); return `${c}.${1 + Math.floor(Math.random() * (STROKES[c].length - 1))}.${pick(['n', 't'])}`; });
    // まだ出していない問題 → 出た回数の少ない漢字 の順に えらぶ
    const [name, key, asked] = DROW[si], used = st().asked = st().asked || {}, out = [];
    while (out.length < n) {
      const x = least(D[name].filter(x => g(asked(x)).length && !out.includes(key(x))), x => (used[si + ':' + key(x)] || 0) * 1000 + Math.min(...g(asked(x)).map(c => seen[c] || 0)));
      out.push(key(x)); used[si + ':' + key(x)] = (used[si + ':' + key(x)] || 0) + 1; bump(asked(x));
    }
    return out;
  }
  const REV_MAX = 15, dayPlan = due => DAY_N - 9 + Math.max(9, Math.min(REV_MAX, due));
  // 復習の問題のキー。書けるものは 5問に3問を書き取りに
  const revKey = (a, i) => ([...a.target].length <= 3 && okAll(a.target) && i % 5 < 3 ? '10:' : '0:') + a.id;
  function takeDue(n, used = []){
    const L = dueItems().filter(a => !used.includes(a.id)).slice(0, n), seen = g6Seen();
    L.forEach(a => { S.asked[a.id] = (S.asked[a.id] || 0) + 1; [...a.target].forEach(c => { if (G6.includes(c)) seen[c] = (seen[c] || 0) + 1; }); });
    return L;
  }
  function newDay(times){
    const rev = takeDue(REV_MAX), rk = rev.map(revKey), revIds = rev.map(a => a.id);
    let rest = Math.max(0, 9 - rk.length);
    const nk = Math.min(rest, Math.max(0, 5 - rk.filter(k => k.startsWith('10:')).length)), need = {10: nk, 0: rest - nk};
    // 道場でまちがえた問題も 3問まで まぜる
    const miss = shuffle(missList().filter(q => [...q.w].some(c => G6.includes(c)) && !revIds.includes(q.k))).slice(0, 3).map(q => q.id), ids = [...rk];
    for (const [si, n0] of DAY) {
      const n = si in need ? need[si] : n0, again = miss.filter(id => +id.split(':')[0] === si).slice(0, n);
      ids.push(...again, ...dayPick(si, n - again.length).map(k => si + ':' + k));
    }
    // 同じ言葉が 読みと書き取りの両方に出ないようにする
    const set = new Set(), have = new Set(), add = id => { const m = id.match(/^(?:0|10):(.+)$/); if (m) { if (have.has(m[1])) return; have.add(m[1]); } set.add(id); };
    ids.forEach(add); while (set.size < dayPlan(rk.length)) add('10:' + dayPick(10, 1)[0]);
    st().day = {d: today(), ids: shuffle([...set]), i: 0, ok: 0, ng: [], times, rev: revIds};
    save();
  }
  const dayNow = () => { const t = st().day; return t && t.d === today() ? t : null; };
  const idQ = id => { const i = id.indexOf(':'); return build(+id.slice(0, i), id.slice(i + 1)); };
  function study(){
    let t = dayNow();
    if (!t) { newDay(0); t = dayNow(); } else if (t.done) { newDay(t.times); t = dayNow(); }
    if (!t.rev) {   // 前の版で とちゅうまで進めていた日：再来の鬼を うしろに足す
      const L = takeDue(REV_MAX, t.ids.map(id => id.slice(id.indexOf(':') + 1)));
      t.rev = L.map(a => a.id); t.ids.push(...L.map(revKey)); save();
    }
    const qs = t.ids.map(idQ);
    qs.forEach(q => { q.rev = (q.s === 0 || q.s === 10) && t.rev.includes(q.k); });
    X = {prac: true, day: true, si: -2, qs, i: t.i, ok: t.ok, ng: t.ng.map(idQ)};
    B = null; t.i < qs.length ? askP() : endP();
  }
  const keepDay = () => { if (!X.day) return; const t = st().day; t.i = X.i + 1; t.ok = X.ok; t.ng = X.ng.map(q => q.id); };

  // ---- マップの入口（「今日の修行」の中に出す）----
  function dayCard(){
    const t = dayNow(), due = dueItems().length, done = t && t.done, n = t ? t.ids.length : dayPlan(due), k = t ? t.i : 0;
    const left = t && t.rev && !done ? t.ids.slice(k).filter(id => /^(0|10):/.test(id) && t.rev.includes(id.slice(id.indexOf(':') + 1))).length : Math.min(REV_MAX, due);
    return `<button class="stage daycard ${done ? 'done' : ''}" id="studyBtn"><img class="px" src="assets/${done ? 'dojo_m3' : 'dojo_m1'}.png" alt="師範"><div class="daymain">
      <div class="nm">今日の勉強　${beltTag(beltNo())}</div>
      <div class="meta">漢字検定5級の11分野で 6年生の漢字を ${n}問</div>
      ${left ? `<div class="dayrev"><img class="px" src="assets/weak_2.png" alt=""><span>鬼の再来 <b>${left}体</b>　${done ? 'まだ のこっているよ' : '前に正解した問題の ふくしゅうも いっしょに'}</span></div>` : ''}
      <div class="dayprog"><div class="mbar"><i style="width:${k / n * 100}%"></i></div><span>${k}/${n}</span></div>
      <div class="daygo">${done ? `今日の分は 達成！　もう${dayPlan(due)}問 やる ▶` : t && t.times ? (k ? 'おかわりの続きから ▶' : 'おかわりを はじめる ▶') : k ? '続きから ▶' : 'はじめる ▶'}</div></div></button>`;
  }
  const status = () => { const x = loadExam(), m = Object.keys(st().miss).length; return x ? '試験のとちゅう！' : m ? `まちがい直し ${m}問` : '分野別・模擬試験'; };
  const bind = () => {
    const b = $('#dojoBtn'); if (b) b.onclick = () => { SE.tap(); home(); };
    const c = $('#studyBtn'); if (c) c.onclick = () => { SE.tap(); guard(study); };
  };
  const guard = fn => { if (window.STROKES && RECOG.ready()) return fn(); toast('漢字のデータを 読みこみ中… もう一度 押してね'); };

  // ---- 道場の中 ----
  let X = null, timer = null;   // X = 練習または試験
  const stopTimer = () => { clearInterval(timer); timer = null; };
  const SAY = ['よく来たな。今日も 一問ずつ ていねいにいこう。', '漢字は 毎日の積み重ねじゃ。', '苦手な分野から やるのが 合格への近道じゃ。', '書き取りは 40点分。いちばんの得点源じゃぞ。'];
  function scene(img, text, hero){
    return `<div class="djscene ${hero ? 'low' : ''}" id="arena"><img class="px djm" id="djm" src="assets/${img}.png" alt="師範">${hero ? `<div class="djhero"><div id="heroArt">${heroImg(S.lv)}</div></div>` : ''}<div class="djsay" id="djsay">${text}</div></div>`;
  }
  function home(){
    stopTimer(); X = null; B = null; window.scrollTo(0, 0);
    const d = st(), x = loadExam(), m = missList().length, b = beltNo(), last = d.exams.filter(e => !e.mini).slice(-5);
    $('#app').innerHTML = `<div class="top"><button class="btn small" id="djback">◀ マップ</button><div class="area">漢字検定道場　5級</div>${beltTag(b)}</div>
    ${scene('dojo_m1', pick(SAY))}
    <div class="small-num">つぎの帯：${NEXT[b]}</div>
    <section class="panel"><h2>けいこ　<small>分野ごとに10問・80点以上で ◎</small></h2>
      <div class="djgrid">${SEC.map((s, i) => { const v = d.best[i]; return `<button class="djsec ${v >= 80 ? 'ok' : ''}" data-s="${i}"><b>${s.name}</b><span>本番 ${s.n * s.p}点</span><em>${v == null ? 'まだ' : `${v >= 80 ? '◎ ' : ''}最高 ${v}点`}</em></button>`; }).join('')}</div>
      <button class="btn ${m ? 'gold' : ''}" id="djmiss" ${m ? '' : 'disabled'}>まちがい直し　${m}問</button></section>
    <section class="panel"><h2>模擬試験</h2>
      ${x ? `<button class="btn gold" id="djcont">▶ 続きから（${x.mini ? 'ミニ検定' : '模擬試験'}・のこり${Math.ceil(x.left / 60)}分）</button>` : ''}
      <div class="djrow"><button class="btn" id="djmini"><b>ミニ検定</b><br><small>${SEC.reduce((a, s) => a + s.m, 0)}問・15分</small></button>
      <button class="btn" id="djfull"><b>本番形式の模擬試験</b><br><small>${SEC.reduce((a, s) => a + s.n, 0)}問・60分・200点満点</small></button></div>
      <div class="small-num">合格のめやすは 200点中 140点（70%）。とちゅうでやめても 続きからできるよ。</div>
      ${last.length ? `<div class="djhist">${last.map(e => `<div><i style="height:${Math.max(4, e.score / 200 * 70)}px" class="${e.score >= 140 ? 'ok' : ''}"></i><b>${e.score}</b><span>${e.d.slice(5).replace('-', '/')}</span></div>`).join('')}</div>` : ''}</section>
    <div class="small-num">この道場の問題は 練習用に作ったもので、過去問ではありません。日本漢字能力検定協会とは 関係ありません。</div>`;
    BGM.play('wamap');
    $('#djback').onclick = () => { SE.tap(); renderMap(); };
    document.querySelectorAll('.djsec').forEach(e => e.onclick = () => guard(() => practice(+e.dataset.s)));
    $('#djmiss').onclick = () => guard(() => practice(-1));
    $('#djmini').onclick = () => guard(() => askExam(true));
    $('#djfull').onclick = () => guard(() => askExam(false));
    if (x) $('#djcont').onclick = () => guard(() => { X = x; exam(); });
  }

  // ---- 答える部分（練習・試験で共通）----
  const KANA = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や　ゆ　よ', 'らりるれろ', 'わ　を　ん'];
  const CYC = ['かが', 'きぎ', 'くぐ', 'けげ', 'こご', 'さざ', 'しじ', 'すず', 'せぜ', 'そぞ', 'ただ', 'ちぢ', 'つっづ', 'てで', 'とど', 'はばぱ', 'ひびぴ', 'ふぶぷ', 'へべぺ', 'ほぼぽ', 'やゃ', 'ゆゅ', 'よょ'];
  const strokeSvg = (c, hi) => `<svg class="djsvg" viewBox="0 0 109 109" role="img" aria-label="${c}">${STROKES[c].map((f, i) => [i, f]).sort((a, b) => (a[0] === hi) - (b[0] === hi)).map(([i, f]) => `<polyline points="${f.join(' ')}" stroke="${i === hi ? '#d7263d' : '#22202a'}" stroke-width="${i === hi ? 6.5 : 4}"/>`).join('')}</svg>`;
  const inkSvg = cells => cells.map(c => `<svg class="djink" viewBox="0 0 1 1">${c.map(s => `<polyline points="${s.map(p => p.map(v => v.toFixed(3)).join(',')).join(' ')}"/>`).join('')}</svg>`).join('');
  function body(q){
    const head = q.stroke ? `<div class="djbig">${strokeSvg(...q.stroke)}</div>` : q.big ? `<div class="djbig">${q.big}</div>` : `<div class="sentence ${q.big4 ? 'djyoji' : ''}">${q.p}</div>`;
    const hint = q.hint ? `<div class="djhint">${q.hint.join('・')}</div>` : '';
    const kana = `<div class="djans" id="djans"></div><div class="djkana">${[0, 1, 2, 3, 4].map(r => KANA.map(k => k[r] === '　' ? '<span></span>' : `<button data-k="${k[r]}">${k[r]}</button>`).join('')).join('')}</div><div class="row"><button class="btn small" id="djdaku">゛゜小</button><button class="btn small" data-k="ー">ー</button><button class="btn small" id="djdel">1字けす</button></div>`;
    const hand = `<div class="canvas-wrap"><canvas class="pad" id="pad"></canvas></div><div class="row"><button class="btn small" id="undo">↶ 1画もどす</button><button class="btn small" id="clr">ぜんぶけす</button></div>`;
    const input = {kana, hand, okuri: hand + '<div class="djlabel">送りがな（ひらがな）</div>' + kana,
      num: `<div class="djans" id="djans"></div><div class="djnum">${'1234567890'.split('').map(k => `<button data-k="${k}">${k}</button>`).join('')}<button id="djdel">けす</button></div>`,
      choice: q.opts && `<div class="djopts ${q.cls}">${q.opts.map(o => `<button class="choice" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`,
      tiles: q.opts && `<div class="djans two" id="djans"></div><div class="djopts sym">${q.opts.map((o, i) => `<button class="choice" data-i="${i}">${o}</button>`).join('')}</div><div class="row"><button class="btn small" id="djdel">えらびなおす</button></div>`}[q.t];
    return `${q.sub ? `<div class="djsub">${q.sub}</div>` : ''}${head}${hint}${input}`;
  }
  // a = 答えの入れもの {v: 文字, ink: [マスごとの画]}。書きかえるたびに on() をよぶ
  function wire(q, a, on = () => {}){
    const show = () => { const e = $('#djans'); if (!e) return; e.textContent = q.t === 'tiles' ? (a.v || '').padEnd(2, '□') : (a.v || '') + (q.t === 'num' && a.v ? '画' + (q.k.endsWith('n') ? '目' : '') : ''); };
    const max = q.t === 'num' ? 2 : 12;
    document.querySelectorAll('#sheet [data-k]').forEach(b => b.onclick = () => { if ((a.v || '').length < max) { a.v = (a.v || '') + b.dataset.k; show(); on(); } });
    const daku = $('#djdaku'); if (daku) daku.onclick = () => { const v = a.v || '', c = v.slice(-1), g = CYC.find(x => x.includes(c)); if (c && g) { a.v = v.slice(0, -1) + g[(g.indexOf(c) + 1) % g.length]; show(); on(); } };
    const del = $('#djdel'); if (del) del.onclick = () => { a.v = q.t === 'tiles' ? '' : (a.v || '').slice(0, -1); if (q.t === 'tiles') { a.ti = []; paint(); } show(); on(); };
    const paint = () => document.querySelectorAll('#sheet .choice').forEach(b => b.classList.toggle('sel', b.dataset.o != null ? b.dataset.o === a.v : (a.ti || []).includes(+b.dataset.i)));
    document.querySelectorAll('#sheet .choice').forEach(b => b.onclick = () => {
      if (b.dataset.o != null) a.v = b.dataset.o;
      else { const i = +b.dataset.i; a.ti = a.ti || []; if (a.ti.includes(i) || a.ti.length >= 2) return; a.ti.push(i); a.v = a.ti.map(j => q.opts[j]).join(''); show(); }
      SE.tap(); paint(); on();
    });
    if (q.n) {
      setupPad(q.n); const cv = $('#pad');
      if (a.ink) { cv._strokes = a.ink.flatMap((c, i) => c.map(s => s.map(([x, y]) => [(x + i % cv._cols) * cv._box, (y + Math.floor(i / cv._cols)) * cv._box]))); cv._redraw(); }
      const keep = () => { a.ink = cells(cv, q.n); on(); };
      cv.addEventListener('pointerup', () => setTimeout(keep, 0)); cv.addEventListener('pointercancel', () => setTimeout(keep, 0));
      $('#undo').onclick = () => { if (cv._strokes.length) { cv._strokes.pop(); cv._redraw(); keep(); } };
      $('#clr').onclick = () => { cv._strokes = []; cv._redraw(); keep(); };
    }
    paint(); show();
  }
  function cells(cv, n){
    const box = cv._box, cols = cv._cols, out = Array.from({length: n}, () => []);
    for (const s of cv._strokes) {
      const cx = s.reduce((t, p) => t + p[0], 0) / s.length, cy = s.reduce((t, p) => t + p[1], 0) / s.length;
      const i = Math.max(0, Math.min(n - 1, Math.floor(cy / box) * cols + Math.max(0, Math.min(cols - 1, Math.floor(cx / box)))));
      const ox = i % cols, oy = Math.floor(i / cols); out[i].push(s.map(([x, y]) => [+(x / box - ox).toFixed(3), +(y / box - oy).toFixed(3)]));
    }
    return out;
  }
  const inked = a => !!(a && a.ink && a.ink.some(c => c.length));
  const answered = (q, a) => !!a && (q.t === 'hand' ? inked(a) : q.t === 'okuri' ? inked(a) && !!a.v : q.t === 'tiles' ? (a.v || '').length === 2 : !!a.v);
  function judge(q, a){
    if (!a) return {ok: false, note: ''};
    if (q.n) {
      const r = [...q.a].map((c, i) => RECOG.judge(((a.ink || [])[i] || []).map(s => s.map(([x, y]) => [x * 109, y * 109])), c));
      const bad = r.find(x => !x || !x.ok), hand = !bad, oku = q.t !== 'okuri' || a.v === q.o;
      return {ok: hand && oku, hand, oku, bad: [...q.a].filter((_, i) => !r[i] || !r[i].ok).join(''), note: !hand ? (bad && bad.empty ? '書いていない字があるよ' : bad && Math.abs(bad.nIn - bad.nTpl) >= 2 ? `画の数がちがうよ（${bad.nIn}画 → 正しくは${bad.nTpl}画）` : bad && bad.best && !q.a.includes(bad.best) ? `「${bad.best}」に見えるよ` : '形をよく見てみよう') : !oku ? `送りがなが ちがうよ（${a.v || 'なし'}）` : ''};
    }
    return {ok: a.v === q.a, note: ''};
  }
  const full = q => q.t === 'okuri' ? q.a + q.o : q.a;

  // ---- けいこ（練習）----
  function practice(si){
    const qs = si < 0 ? shuffle(missList()).slice(0, 15) : shuffleKeep(SEC[si], si);
    if (!qs.length) return home();
    X = {prac: true, si, qs, i: 0, ok: 0, ng: []}; askP();
  }
  const shuffleKeep = (s, si) => s.pick(10).map(k => build(si, k)).filter(Boolean);
  function revScene(){
    const [img, name, type] = pick(MON_POOL()); X.mon = {img, name, type};
    return scene(img, `再来・${name}が よみがえった！`, true).replace('djscene', 'djscene revsc').replace('alt="師範"', `alt="${name}"`);
  }
  // 正解で 再来の鬼をたおす（玉鋼・図鑑・クエストは 前と同じ）
  function revWin(){
    S.tama++; dexAdd(X.mon); track('kill'); save();
    say(`再来・${X.mon.name}を たおした！`); $('#djm').classList.add('revdie');
  }
  function askP(){
    const q = X.qs[X.i], s = SEC[q.s], a = {}; X.t0 = Date.now(); window.scrollTo(0, 0);
    $('#app').innerHTML = `<div class="top"><button class="btn small" id="djback">${X.day ? '◀ マップ' : '◀ 道場'}</button><div class="area">${X.day ? '今日の勉強' : X.si < 0 ? 'まちがい直し' : s.name}</div><div class="dots">${X.qs.map((_, i) => `<i class="${i < X.i ? 'done' : i === X.i ? 'now' : ''}"></i>`).join('')}</div></div>
      ${q.rev ? revScene() : scene('dojo_m2', X.i || X.day ? s.inst : s.tip, true)}
      <section class="sheet djsheet" id="sheet"><div class="qhead"><span class="tag">${s.name}</span>${q.rev ? '<span class="tag revtag">鬼の再来・ふくしゅう</span>' : ''}<span class="streak">${X.i + 1} / ${X.qs.length}</span></div>${body(q)}<button class="btn gold" id="djok">こたえあわせ</button></section>`;
    $('#djback').onclick = () => { SE.tap(); X.day ? renderMap() : home(); };
    wire(q, a);
    $('#djok').onclick = () => {
      if (!answered(q, a)) return say('まず 答えを入れるのじゃ。');
      const r = judge(q, a); done(q, a, r);
    };
  }
  const say = (t, img) => { const e = $('#djsay'); if (e) e.innerHTML = t; if (img) $('#djm').src = `assets/${img}.png`; };
  const OK = ['みごと！', 'すばらしい一筆じゃ！', 'そのちょうし！', 'うむ、完ぺきじゃ！'], NG = ['おしい！ ここで覚えれば だいじょうぶ。', 'まちがいは 強くなるチャンスじゃ。', 'もう一度 形を見てみよう。'];
  function done(q, a, r){
    document.querySelectorAll('#sheet button').forEach(b => b.disabled = true);
    const cv = $('#pad'); if (cv) cv.style.pointerEvents = 'none';
    document.querySelectorAll('#sheet .choice').forEach(b => { if (b.dataset.o === q.a) b.classList.add('ok'); else if (b.classList.contains('sel') && b.dataset.o != null) b.classList.add('ng'); });
    const sec = SEC[q.s];
    const mark = ok => { const d = st(); if (ok) { X.ok++; delete d.miss[q.id]; } else { d.miss[q.id] = 1; X.ng.push(q); } };
    const it = q.s === 0 || q.s === 10 ? ALL.find(x => x.id === q.k) : null;
    const old = it && JSON.stringify([(S.mastery || {})[it.id] || null, (S.missed || {})[it.id] || null]);
    mark(r.ok); keepDay(); it ? master(it, r.ok, sec.log) : logAnswer(sec.log || null, r.ok); if (r.ok) { S.total++; stampToday(); track('correct'); if (sec.log) track(sec.log); if (q.n) track('hand'); } save();
    const react = ok => { if (q.rev) return ok ? revWin() : say(`${X.mon.name}は にげた… 明日 また よみがえるぞ。`); say(ok ? pick(OK) : pick(NG), ok ? 'dojo_m3' : 'dojo_m2'); };
    react(r.ok);
    if (r.ok) { SE.hit(); anim($('#heroArt'), 'h-atk', 450); heroPose('atk'); setTimeout(() => heroPose(''), 400); } else SE.ouch();
    $('#djok').outerHTML = `<div class="judge ${r.ok ? 'ok' : 'ng'}" id="judgeMsg"><b>${r.ok ? '◯ せいかい！' : '✕ ざんねん'}</b>${r.note ? '<br>' + r.note : ''}</div>
      <div class="answer">こたえ：<b>${full(q)}</b></div>${q.ex ? `<div class="djex">${q.ex}</div>` : ''}
      <div id="djtrace"></div><div class="row" id="djrow2"><button class="btn gold" id="djnext">${X.i + 1 < X.qs.length ? 'つぎへ ▶' : 'けっかを見る ▶'}</button>${!r.ok && q.n && !r.hand && r.oku ? '<button class="btn small" id="djfix">判定がおかしい？ ◯にする</button>' : ''}</div>`;
    const nx = $('#djnext');
    $('#undo')?.parentElement.remove();
    if (!r.ok && r.bad) { nx.hidden = true; withTrace($('#djtrace'), r.bad, () => { nx.hidden = false; nx.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }); }
    const fix = $('#djfix'); if (fix) fix.onclick = () => { $('#djtrace').remove(); nx.hidden = false; X.ng.pop(); mark(true); keepDay();
      if (it) { const [m, w] = JSON.parse(old); m ? S.mastery[it.id] = m : delete S.mastery[it.id]; w ? S.missed[it.id] = w : delete S.missed[it.id]; master(it, true, null, true); } const L = S.log[today()]; if (L) L.ok++; save(); react(true); $('#judgeMsg').outerHTML = '<div class="judge ok" id="judgeMsg"><b>◯ せいかいにしたよ</b></div>'; fix.remove(); };
    $('#djnext').onclick = () => { SE.tap(); X.i++; X.i < X.qs.length ? askP() : endP(); };
    if (!nx.hidden) { nx.scrollIntoView({block: 'nearest', behavior: 'smooth'}); nx.focus({preventScroll: true}); }
  }
  function endP(){
    const d = st(), sc = Math.round(X.ok / X.qs.length * 100), b0 = beltNo(), si = X.si;
    const best = si >= 0 && sc > (d.best[si] == null ? -1 : d.best[si]); if (best) d.best[si] = sc;
    const b1 = beltNo(), t = X.day && st().day, first = t && !t.done && !t.times, revOk = t && !t.done && t.rev && t.rev.length && S.revDone !== today(), tama = (sc >= 80 ? 3 : 1) + (first ? 5 : 0) + (revOk ? 10 : 0);
    if (revOk) S.revDone = today(); S.tama += tama;
    if (t && !t.done) { t.done = true; t.times++; if (first) track('study'); }
    const ups = addExp(X.ok * 8); save();
    const good = sc >= 80; good ? SE.win() : SE.tap();
    overlay(`<img class="px" src="assets/${good ? 'dojo_m3' : 'dojo_m1'}.png" alt="師範"><h3>${X.day ? '今日の勉強 達成！　' : ''}${sc}点</h3><p>${X.qs.length}問中 ${X.ok}問 正解${best && sc ? '　自己ベスト！' : ''}<br>EXP +${X.ok * 8}　玉鋼 +${tama}</p>
      ${b1 > b0 ? `<div class="lvnew"><div>昇級！　${beltTag(b1)}を 授けよう！</div></div>` : ''}
      ${X.ng.length ? `<div class="weaklist">${X.ng.map(q => `<div><b>${full(q)}</b>　${q.ex || q.p}</div>`).join('')}</div>` : '<p>全問正解！ 言うことなしじゃ！</p>'}
      <div class="row"><button class="btn gold" id="djagain">${X.day ? 'マップへ' : si < 0 ? '道場へ' : 'もう一回'}</button>${X.day ? '<button class="btn" id="djmore">もっと やる</button>' : si < 0 ? '' : '<button class="btn" id="djhome">道場へ</button>'}</div>`, () => {
      const go = f => () => { closeOv(); ups.length ? showLevelUp(ups, f) : f(); };
      if ($('#djmore')) $('#djmore').onclick = go(study);
      $('#djagain').onclick = go(X.day ? renderMap : si < 0 ? home : () => practice(si)); if (si >= 0) $('#djhome').onclick = go(home);
    });
  }

  // ---- 模擬試験 ----
  function askExam(mini){
    const has = loadExam();
    overlay(`<img class="px" src="assets/dojo_m2.png" alt="師範"><h3>${mini ? 'ミニ検定' : '模擬試験'}</h3><p>${mini ? '15分で 11分野を ひとまわり。点数は 200点満点に直して出すぞ。' : '本番と同じ 11の大問・200点満点・60分。静かなところで 集中して のぞむのじゃ。'}<br>答えあわせは 最後に まとめて行う。</p>${has ? '<p style="color:var(--red)">とちゅうの試験は 消えてしまうぞ。</p>' : ''}
      <div class="row"><button class="btn gold" id="djgo">はじめ！</button><button class="btn" data-close>やめる</button></div>`, () => { $('#djgo').onclick = () => { closeOv(); startExam(mini); }; });
  }
  function startExam(mini){
    const used = new Set(), qs = [];
    // 書き取り → 読み の順に選び、同じ言葉が 二か所に出ないようにする
    const picks = {};
    [10, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(i => {
      const s = SEC[i], n = mini ? s.m : s.n;
      const want = i === 0 || i === 10 ? s.pick(n + 40) : s.pick(n);
      const out = [];
      for (const k of want) { const q = build(i, k); if (!q || ((i === 0 || i === 10) && used.has(q.w))) continue; if (i === 0 || i === 10) used.add(q.w); out.push(q); if (out.length >= n) break; }
      picks[i] = out;
    });
    SEC.forEach((_, i) => qs.push(...picks[i]));
    const hints = shuffle([...new Set(qs.filter(q => q.hint).flatMap(q => q.ex.match(/「(.+?)」/)[1]))]);
    qs.forEach(q => { if (q.hint && !mini) q.hint = hints; });   // 本番と同じく 10問で同じ ひらがなのわく
    X = {mini, qs, an: qs.map(() => ({})), i: 0, left: (mini ? 15 : 60) * 60, d: today()};
    saveExam(X); exam();
  }
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function exam(){
    stopTimer(); BGM.stop(); B = null; let last = Date.now(), n = 0;
    timer = setInterval(() => {
      if (!X || X.prac || !$('#djtime')) return stopTimer();
      const now = Date.now(), dt = Math.round((now - last) / 1000); if (dt < 1) return;
      last = now; if (dt < 5) X.left = Math.max(0, X.left - dt);   // 画面を閉じていた時間は 数えない
      $('#djtime').textContent = fmt(X.left); $('#djtime').classList.toggle('hurry', X.left < 300);
      if (++n % 5 === 0) saveExam(X);
      if (!X.left) { closeOv(); toast('時間です！ 筆をおいて。'); finish(); }
    }, 1000);
    askE();
  }
  function askE(){
    const q = X.qs[X.i], s = SEC[q.s], a = X.an[X.i], no = X.qs.slice(0, X.i + 1).filter(x => x.s === q.s).length, cnt = X.qs.filter(x => x.s === q.s).length; window.scrollTo(0, 0);
    $('#app').innerHTML = `<div class="top"><button class="btn small" id="djback">中断</button><div class="area">のこり <b id="djtime" class="djtime">${fmt(X.left)}</b></div><button class="btn small" id="djlist">一覧・提出</button></div>
      <div class="djprog"><i style="width:${(X.i + 1) / X.qs.length * 100}%"></i></div>
      <section class="sheet djsheet" id="sheet"><div class="qhead"><span class="tag">大問${'一二三四五六七八九十'[q.s] || '十一'}　${s.name}（${no}/${cnt}）</span><span class="streak">${s.p}点</span></div><div class="djinst">${s.inst}</div>${body(q)}</section>
      <div class="djnav"><button class="btn" id="djprev" ${X.i ? '' : 'disabled'}>◀ 前へ</button><span>${X.i + 1} / ${X.qs.length}</span><button class="btn gold" id="djnext">${X.i + 1 < X.qs.length ? '次へ ▶' : '見直し・提出'}</button></div>`;
    wire(q, a);
    const go = i => { saveExam(X); X.i = i; askE(); };
    $('#djprev').onclick = () => go(X.i - 1);
    $('#djnext').onclick = () => X.i + 1 < X.qs.length ? go(X.i + 1) : list();
    $('#djlist').onclick = list;
    $('#djback').onclick = () => { saveExam(X); toast('ここまでを 保存したよ'); home(); };
  }
  function list(){
    saveExam(X); const un = X.qs.filter((q, i) => !answered(q, X.an[i])).length;
    overlay(`<h3>見直し</h3><p>${un ? `まだ答えていない問題が <b style="color:var(--gold)">${un}問</b> あるぞ` : 'ぜんぶ答えたな！'}</p>
      <div class="djlist">${SEC.map((s, si) => { const ix = X.qs.map((q, i) => i).filter(i => X.qs[i].s === si); return ix.length ? `<div><span>${s.short}</span><p>${ix.map((i, j) => `<button data-j="${i}" class="${answered(X.qs[i], X.an[i]) ? 'on' : ''} ${i === X.i ? 'now' : ''}">${j + 1}</button>`).join('')}</p></div>` : ''; }).join('')}</div>
      <div class="row"><button class="btn gold" data-close>もどる</button><button class="btn" id="djfin">${un ? 'このまま ' : ''}提出する</button></div>`, () => {
      document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { closeOv(); X.i = +b.dataset.j; askE(); });
      $('#djfin').onclick = () => { closeOv(); finish(); };
    });
  }
  function finish(){
    stopTimer();
    $('#app').innerHTML = `${scene('dojo_m1', '採点中じゃ… しばし待て。')}`;
    setTimeout(() => {
      X.res = X.qs.map((q, i) => answered(q, X.an[i]) ? judge(q, X.an[i]) : {ok: false, none: true, note: ''});
      const d = st();
      X.qs.forEach((q, i) => { if (X.res[i].none) { d.miss[q.id] = 1; return; } logAnswer(SEC[q.s].log || null, X.res[i].ok); if (X.res[i].ok) { S.total++; delete d.miss[q.id]; } else d.miss[q.id] = 1; });
      if (X.res.some(r => r.ok)) stampToday();
      X.b0 = beltNo(); const sc = score();
      d.exams.push({d: today(), mini: !!X.mini, score: sc.v, sec: sc.sec, t: (X.mini ? 900 : 3600) - X.left}); d.exams = d.exams.slice(-30);
      const n = X.res.filter(r => r.ok).length, pass = sc.v >= 140; X.tama = (X.mini ? 5 : 20) + (pass ? (X.mini ? 5 : 80) : 0); S.tama += X.tama; X.exp = n * 10; X.ups = addExp(X.exp);
      saveExam(null); save(); result(true);
    }, 60);
  }
  function score(){
    const got = SEC.map(() => 0), max = SEC.map(() => 0);
    X.qs.forEach((q, i) => { max[q.s] += SEC[q.s].p; if (X.res[i].ok) got[q.s] += SEC[q.s].p; });
    const g = got.reduce((a, b) => a + b, 0), m = max.reduce((a, b) => a + b, 0);
    return {v: Math.round(g / m * 200), sec: got.map((x, i) => max[i] ? Math.round(x / max[i] * 100) : 0), got, max};
  }
  function result(first){
    const sc = score(), pass = sc.v >= 140, b = beltNo(), low = sc.sec.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0] || SEC[y[1]].n * SEC[y[1]].p - SEC[x[1]].n * SEC[x[1]].p).filter(x => x[0] < 80).slice(0, 3);
    window.scrollTo(0, 0);
    const ansOf = (q, a) => (q.n && inked(a) ? inkSvg(a.ink) : '') + (a.v ? `<span>${esc(a.v)}</span>` : '') || '<span class="none">（なし）</span>';
    $('#app').innerHTML = `<div class="top"><button class="btn small" id="djback">◀ 道場</button><div class="area">${X.mini ? 'ミニ検定' : '模擬試験'}の けっか</div>${beltTag(b)}</div>
      ${scene(pass ? 'dojo_m3' : 'dojo_m1', pass ? '合格ラインを こえた！ よくがんばった！' : sc.v >= 110 ? 'あと少しじゃ！ 苦手なところを けいこしよう。' : '今の力が わかったのが 一番の収かくじゃ。一つずつ いこう。')}
      <section class="panel djres ${pass ? 'pass' : ''}"><div class="djscore"><b>${sc.v}</b> / 200点</div><div class="djstamp">${pass ? '合格ライン とっぱ' : `合格ラインまで あと${140 - sc.v}点`}</div>
        ${X.mini ? '<div class="small-num">ミニ検定の点は 200点満点に直した めやす</div>' : ''}<div class="small-num">EXP +${X.exp}　玉鋼 +${X.tama}</div>
        <div class="djbars">${SEC.map((s, i) => `<div><span>${s.short}</span><p><i class="${sc.sec[i] >= 80 ? 'ok' : sc.sec[i] < 50 ? 'ng' : ''}" style="width:${sc.sec[i]}%"></i></p><em>${sc.got[i]}/${sc.max[i]}</em></div>`).join('')}</div>
        ${low.length ? `<div class="small-num">つぎに けいこすると よい分野</div><div class="row">${low.map(([, i]) => `<button class="btn small" data-p="${i}">${SEC[i].name}</button>`).join('')}</div>` : ''}</section>
      <section class="panel"><h2>答えあわせ</h2><div class="djreview">${X.qs.map((q, i) => { const r = X.res[i], h = i === 0 || X.qs[i - 1].s !== q.s; return `${h ? `<h4>${SEC[q.s].name}</h4>` : ''}<div class="${r.ok ? 'ok' : 'ng'}"><b>${r.ok ? '◯' : '✕'}</b><div><div>${q.stroke ? `${q.stroke[0]}　${q.sub}` : q.big ? `${q.big}　${q.sub || ''}` : q.p}</div><div class="my">${ansOf(q, X.an[i])}${r.ok ? '' : ` → <strong>${full(q)}</strong>`}</div>${r.ok ? '' : `<small>${[r.note, q.ex].filter(Boolean).join('<br>')}</small>`}${!r.ok && !r.none && q.n && !r.hand && r.oku ? `<button class="btn small" data-f="${i}">正しく書けている ◯にする</button>` : ''}</div></div>`; }).join('')}</div></section>`;
    $('#djback').onclick = () => { SE.tap(); home(); };
    document.querySelectorAll('[data-p]').forEach(e => e.onclick = () => practice(+e.dataset.p));
    document.querySelectorAll('[data-f]').forEach(e => e.onclick = () => {
      const i = +e.dataset.f, y = window.scrollY, d = st(), was = score().v; X.res[i].ok = true; delete d.miss[X.qs[i].id]; const L = S.log[today()]; if (L) L.ok++;
      const s2 = score(), rec = d.exams[d.exams.length - 1]; rec.score = s2.v; rec.sec = s2.sec;
      if (was < 140 && s2.v >= 140) { const t = X.mini ? 5 : 80; S.tama += t; X.tama += t; }
      save(); result(false); window.scrollTo(0, y);
    });
    const up = b > X.b0; if (up) X.b0 = b;
    const belt = () => up && overlay(`<img class="px" src="assets/dojo_m3.png" alt="師範"><h3>昇級！</h3><p>${beltTag(b)}を 授けよう！<br>${NEXT[b]}</p><button class="btn gold" data-close>ありがとうございます！</button>`);
    if (first) { pass ? SE.win() : SE.tap(); X.ups.length ? showLevelUp(X.ups, belt) : belt(); } else belt();
  }
  return {dayCard, status, study, dayNow, bind, home, SEC, TOTAL, build, judge, practice, startExam, finish, beltNo, get X(){ return X; }, D, G6};
})();
