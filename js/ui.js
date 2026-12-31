// Interface: a title, a row of buttons to pick a level (only while nothing runs), a sound toggle, a swipe hint and the share sheet. No transport controls: one push, one run.
const $ = id => document.getElementById(id);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  again: svg('<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4 4.500v4.600h4.6"/>'),
  sound: svg('<path d="M4 9.500v5h3.500l4.5 4v-13l-4.5 4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.500a7.5 7.5 0 0 1 0 11"/>'),
  mute: svg('<path d="M4 9.500v5h3.500l4.5 4v-13l-4.5 4z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'),
  share: svg('<path d="M12 15V4M8 7.500L12 3.500l4 4"/><path d="M5 12v6.500A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.500V12"/>'),
  hand: svg('<path d="M9 11.200V5.300a1.6 1.6 0 0 1 3.2 0v4.900l4.6 1a2.6 2.6 0 0 1 2 2.900l-.6 4.200a3 3 0 0 1-3 2.600h-4.300a3 3 0 0 1-2.3-1.100l-3.9-4.700a1.5 1.5 0 0 1 2.2-2z"/>'),
};
const ZH = /^zh/i.test(navigator.language || '');
const TEXT = {
  swipe: ['Swipe to push the first domino', '滑一下，推倒第一块骨牌'],
  greet: ['Happy New Year!', '新年快乐！'], eyebrow: ['Domino · Hello 2027', '多米诺 · 你好 2027'], shareTitle: ['Happy New Year 2027', '2027 新年快乐'],
  shareText: ['A small domino gift. Pass it on to someone you would like to greet.', '一份小小的新年礼物，转给你想问候的人吧。'],
  wechat: ['Tap ··· at the top right, then “Send to Chat”.', '点击右上角「···」，选择「发送给朋友」。'],
  share: ['Share', '分享'], replay: ['Play again', '再玩一次'], copied: ['Link copied', '链接已复制'],
  soundOn: ['Sound on', '声音已开启'], soundOff: ['Sound off', '已静音'],
  title: ['Domino · Hello 2027', '多米诺 · 你好 2027'], desc: ['Swipe to push the first domino. It ends with Happy New Year 2027.', '滑一下，推倒第一块骨牌，最后倒出 2027 新年快乐。'],
};
// the level picker, in the order of LEVELS
const PICK = [['Level 1', 'Level 2', 'Plan A', 'Plan B', 'Plan C'], ['第一关', '原第二关', '方案 A', '方案 B', '方案 C']];
const t = k => TEXT[k][ZH ? 1 : 0];

export function initUI(app, { audio }) {
  const G = app.G, wechat = /MicroMessenger/i.test(navigator.userAgent);
  document.documentElement.lang = ZH ? 'zh-CN' : 'en'; document.title = t('title'); $('loadTitle').textContent = t('title');
  $('hint').querySelector('.hand').innerHTML = ICON.hand; $('hintText').textContent = t('swipe');
  $('greetText').textContent = t('greet'); $('shareEyebrow').textContent = t('eyebrow'); $('shareTitle').textContent = t('shareTitle'); $('shareText').textContent = t('shareText');
  $('shareBtn').innerHTML = `${ICON.share}<span>${t('share')}</span>`; $('shareAgain').innerHTML = `${ICON.again}<span>${t('replay')}</span>`;
  if (wechat) { $('shareHow').hidden = false; $('shareHow').textContent = t('wechat'); $('shareBtn').hidden = true; }

  let toastT = 0;
  const toast = msg => { const el = $('toast'); el.textContent = msg; el.classList.add('on'); toastT = 2.2; };
  const hint = on => $('hint').classList.toggle('on', !!on);
  const soundIcon = () => { const on = audio.on.sfx; $('btnSound').innerHTML = on ? ICON.sound : ICON.mute; $('btnSound').classList.toggle('off', !on); };
  soundIcon();

  function closeShare() { $('share').hidden = true; document.body.classList.remove('sharing'); $('greet').before($('pick')); }
  function openShare() { $('greet').hidden = true; $('share').hidden = false; document.body.classList.add('sharing'); $('shareHow').after($('pick')); }   // the picker moves into the sheet, clear of the picture

  $('btnSound').addEventListener('click', () => { const on = app.toggleSound(); soundIcon(); toast(t(on ? 'soundOn' : 'soundOff')); });
  $('shareAgain').addEventListener('click', () => { closeShare(); app.restart(); });
  $('shareBtn').addEventListener('click', async () => {
    const url = location.href.split('#')[0].split('?')[0], data = { title: t('title'), text: t('desc'), url };
    try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch (e) { toast(url); }
  });

  const picks = PICK[ZH ? 1 : 0].map((label, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.addEventListener('click', () => { b.blur(); if (app.busy || i === app.ix && G.state !== 'done') return; closeShare(); app.go(i); });
    $('pick').append(b); return b;
  });

  const sync = () => {
    const st = G.state;
    $('pick').hidden = !(st === 'ready' || st === 'intro' || st === 'done' && G.def.last);
    picks.forEach((b, i) => { b.classList.toggle('on', i === app.ix); b.setAttribute('aria-current', i === app.ix ? 'true' : 'false'); });
    if (st !== 'done') { closeShare(); $('greet').hidden = true; }
    hint(st === 'ready');
  };
  for (const ev of ['ready', 'start']) G.on(ev, sync);
  G.on('done', () => { sync(); if (G.def.last) openShare(); });
  G.on('greet', () => { $('greet').hidden = false; });
  G.on('load', def => {
    $('sceneName').textContent = ZH ? def.zh : def.name;
    $('lvNum').textContent = `${Math.min(app.ix, 1) + 1} / 2`;
    $('greet').hidden = true; closeShare(); sync();
  });

  return { toast, hint, frame(dt) { if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); } } };
}
