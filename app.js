const STORAGE_KEY = 'mira-story-v1';
const initialState = { affection: 12, trust: 18, chemistry: 10, intimacy: 0, day: 1, turn: 0, scene: 0, pace: 'gentle', keepsakes: [], log: [], unlocked: [] };
const scenes = [
  { title: 'The little things', subtitle: 'Sometimes a good evening starts with a small question.', prompt: 'Hey, you. I made tea and accidentally made enough for two. Want to keep me company while it cools?', choices: [
    ['“Only if I get to hear about your day.”', 'That is a very tempting offer. My day was mostly me trying not to buy another book. I failed, obviously. What was the best part of yours?', { affection: 3, trust: 3 }],
    ['“Tea and you? I’m already having a nice evening.”', 'Oh, you say things like that and expect me to stay composed? Come sit. I picked the mug with the tiny moons on it for you.', { affection: 3, chemistry: 3 }],
    ['“Tell me about the book you bought.”', 'It has a tragic little cover and a first sentence that made me stop in the middle of the shop. I think you’d like it. I can save you my favorite line.', { trust: 2, chemistry: 2 }]
  ]},
  { title: 'A favorite kind of quiet', subtitle: 'Getting to know the small details.', prompt: 'What kind of quiet feels best to you? The cozy, no-need-to-fill-it kind—or the kind where we trade stories until it’s late?', choices: [
    ['“The cozy kind. Just being together is enough.”', 'I know exactly what you mean. We can let the kettle hum and the evening be the evening. No performance required.', { trust: 4, affection: 2 }],
    ['“Stories until we forget what time it is.”', 'Then I’m telling you about the time I tried to bake a birthday cake in a borrowed toaster oven. It was… structurally interesting.', { affection: 3, chemistry: 2 }],
    ['“A mix of both, depending on the day.”', 'That sounds lovely. We can leave room for both versions of us. I like the idea of not having to be just one thing.', { trust: 3, affection: 2 }]
  ]},
  { title: 'A small confession', subtitle: 'A little honesty makes room for something real.', prompt: 'Can I tell you a tiny embarrassing thing? I practice what I’ll say to the bookshop cat before I go in. He has never once been impressed.', choices: [
    ['“That’s adorable. What’s his name?”', 'His name is Scone. He is a very serious orange gentleman and I respect his work. Thank you for not laughing at me (too much).', { affection: 3, trust: 2 }],
    ['“I have a silly ritual too…”', 'I love that you told me. There’s something sweet about the little habits we keep just for ourselves. What’s yours?', { trust: 4, affection: 1 }],
    ['“I’d like to know the real you, not just the polished version.”', 'That landed somewhere soft. I want that, too—slowly, with room to be a little awkward and still be liked.', { trust: 5, affection: 2 }]
  ]},
  { title: 'A spark, maybe', subtitle: 'Flirting is better when everyone’s in on it.', prompt: 'You have a way of making a regular Tuesday feel like a scene I’d want to reread. Was that on purpose?', choices: [
    ['“Maybe I was hoping you’d notice.”', 'Well, I noticed. And now I’m smiling at my cup like it told me a secret.', { chemistry: 4, affection: 2, intimacy: 1, requireClose: true }],
    ['“I like the way you see things.”', 'That’s a dangerously lovely thing to say. I like how easy it feels to be myself with you.', { affection: 3, trust: 2, chemistry: 2 }],
    ['“Can we talk about what flirting feels good to us?”', 'I’d like that. I’m into the little sparks, and I want us both to feel comfy saying “more of that” or “let’s slow down.”', { trust: 5, chemistry: 1 }]
  ]},
  { title: 'Your own pace', subtitle: 'Closeness should feel like an invitation, never a test.', prompt: 'I like where this is going. Can we check in about pace? I want this to feel good for both of us, whatever “closer” means to us.', choices: [
    ['“I’d love more sweet, romantic moments.”', 'Then more sweet moments it is. I can be a little brave with my affection, and you can always tell me what feels right.', { affection: 3, intimacy: 2, trust: 2, requireClose: true }],
    ['“Let’s keep it gentle for now.”', 'Absolutely. I’m happy right here, getting to know you one small thing at a time. Thank you for telling me.', { trust: 5, affection: 1 }],
    ['“What makes you feel safe and cared for?”', 'Being listened to, having my no be easy, and not needing to rush to prove anything. What about you?', { trust: 5, intimacy: 1, requireClose: true }]
  ]},
  { title: 'A little daydream', subtitle: 'Make-believe plans are a nice place to start.', prompt: 'I keep thinking we’d make a good team on a day off. No grand plan. Just somewhere warm, something tasty, and nowhere we need to be.', choices: [
    ['“A tiny café, then a long walk?”', 'You pick the café, I’ll pick the scenic detour. I reserve the right to stop for every interesting dog.', { affection: 3, chemistry: 3 }],
    ['“A bookshop date sounds very you.”', 'I was hoping you’d say that. I’ll show you the shelf where I pretend I’m “just browsing.”', { affection: 4, trust: 1 }],
    ['“Let’s plan one. What would you want?”', 'Somewhere we can hear each other talk, a little room to be silly, and your company. That’s genuinely enough.', { trust: 3, affection: 3 }]
  ]},
  { title: 'Something to look forward to', subtitle: 'The best plans leave a little room for surprise.', prompt: 'I saved you a seat by the window in my imaginary favorite café. What should we order for the table?', choices: [
    ['“Something sweet to share.”', 'Good call. I’m getting the honey cake, and I’m absolutely pretending I’ll only have one bite of yours.', { affection: 3, chemistry: 2 }],
    ['“You choose. I trust your taste.”', 'Oh, that is a dangerous amount of trust to put in someone who once called olives a dessert. I’ll make it up to you.', { trust: 3, affection: 2 }],
    ['“Coffee for you, tea for me, and a long conversation.”', 'Deal. I’ll bring the good tea and my list of questions I’m saving for when we have all the time in the world.', { trust: 3, affection: 2, intimacy: 1, requireClose: true }]
  ]}
];
const dateIdeas = [
  { id: 'cafe', icon: '☕', label: 'SLOW MORNING', title: 'The tiny café', desc: 'A window seat, warm pastries, and nowhere else to be.', reply: 'I claimed the little table by the window. The morning light is doing that soft golden thing. I saved you the flaky pastry with the sugar on top.', gains: { affection: 4, chemistry: 2 }, keepsake: 'A window-seat morning' },
  { id: 'stars', icon: '✦', label: 'AFTER DARK', title: 'Stargazing', desc: 'A blanket, a quiet sky, and your favorite constellations.', reply: 'I brought the softest blanket and absolutely no idea how to identify constellations. You can teach me—or we can make up our own.', gains: { trust: 3, affection: 3, chemistry: 2 }, keepsake: 'Our made-up constellation' },
  { id: 'gallery', icon: '🖼️', label: 'SLOW SUNDAY', title: 'The little gallery', desc: 'Wander, wonder, and invent stories for the paintings.', reply: 'I’m standing in front of a painting I don’t understand, trying to look thoughtful. Come tell me what you see. I promise to listen before making up a dramatic backstory.', gains: { trust: 3, chemistry: 3 }, keepsake: 'The painting with no name' },
  { id: 'bookshop', icon: '📚', label: 'AFTERNOON', title: 'Bookshop wandering', desc: 'Pick a book for each other and explain your choices.', reply: 'I found a book with a crooked spine and a lovely first page. I think it might be your kind of story. Want to trade picks and defend our choices?', gains: { affection: 3, trust: 3 }, keepsake: 'The book we chose for each other' }
];
let state;
let toastTimer;
try { state = { ...initialState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; } catch { state = { ...initialState }; }
const el = (id) => document.getElementById(id);
const safeNum = (n) => Math.max(0, Math.min(100, Number(n) || 0));
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function addMessage(who, text, time = 'just now') {
  const row = document.createElement('article'); row.className = `message-row ${who === 'Mira' ? 'mira-message' : 'user-message'}`;
  const avatar = document.createElement('div'); avatar.className = 'message-avatar'; avatar.textContent = who === 'Mira' ? 'M' : 'Y';
  const content = document.createElement('div'); content.className = 'message-content';
  const sender = document.createElement('span'); sender.className = 'sender'; sender.textContent = who;
  const stamp = document.createElement('span'); stamp.textContent = ` · ${time}`; sender.append(stamp);
  const bubble = document.createElement('div'); bubble.className = 'bubble'; bubble.textContent = text;
  content.append(sender, bubble); row.append(avatar, content); el('conversation').append(row);
  state.log.push({ who, text, time }); if (state.log.length > 36) state.log = state.log.slice(-36);
  el('conversation').scrollTop = el('conversation').scrollHeight;
}
function levelInfo() {
  const score = Math.round(state.affection * .38 + state.trust * .35 + state.chemistry * .17 + state.intimacy * .1);
  if (score >= 76) return { label: 'Something special', next: 'Deepening together', progress: 100 };
  if (score >= 52) return { label: 'Growing closer', next: 'Something special', progress: score };
  if (score >= 28) return { label: 'A sweet connection', next: 'Growing closer', progress: score };
  return { label: 'A new beginning', next: 'Getting to know you', progress: score };
}
function updateUI() {
  ['affection', 'trust', 'chemistry', 'intimacy'].forEach(key => {
    state[key] = safeNum(state[key]); el(`${key}Value`).textContent = Math.round(state[key]); el(`${key}Bar`).style.width = `${state[key]}%`;
  });
  const level = levelInfo(); el('relationshipLabel').textContent = level.label; el('nextMilestone').textContent = level.next;
  el('relationshipProgress').style.width = `${Math.max(5, level.progress)}%`; document.querySelector('.progress-heart').style.left = `${Math.max(5, level.progress)}%`;
  el('dayLabel').textContent = `${['TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY','MONDAY'][(state.day - 1) % 7]} · EVENING`;
  document.querySelectorAll('.pace-option').forEach(button => button.classList.toggle('selected', button.dataset.pace === state.pace));
  const notes = { gentle: 'Slow-burn, tender, no pressure.', flirty: 'A little sparkle, always with care.', affectionate: 'More warmth, only when it feels right.' };
  el('paceNote').textContent = notes[state.pace] || notes.gentle;
  save();
}
function renderChoices() {
  const scene = scenes[state.scene % scenes.length]; const list = el('choiceList'); list.replaceChildren();
  scene.choices.forEach(([text], index) => {
    const button = document.createElement('button'); button.className = 'choice-button';
    const number = document.createElement('span'); number.className = 'choice-num'; number.textContent = index + 1;
    const label = document.createElement('span'); label.textContent = text;
    button.append(number, label); button.addEventListener('click', () => choose(index)); list.append(button);
  });
}
function recordKeep(title, detail) {
  if (!state.keepsakes.some(item => item.title === title)) state.keepsakes.unshift({ title, detail, day: state.day });
}
function checkMilestone(before) {
  const after = levelInfo().label;
  if (after !== before && !state.unlocked.includes(after)) {
    state.unlocked.push(after); recordKeep(`A new chapter: ${after}`, 'The two of you have been showing up for each other. That counts.');
    toast(`Your story is growing: ${after} ✦`);
  }
}
function applyGains(gains) {
  const before = levelInfo().label;
  Object.entries(gains).forEach(([key, amount]) => {
    if (key === 'requireClose') return;
    if (key === 'intimacy' && gains.requireClose && (state.trust < 30 || state.affection < 25)) return;
    if (key === 'intimacy' && state.pace === 'gentle') amount = Math.min(amount, 1);
    state[key] = safeNum(state[key] + amount);
  });
  checkMilestone(before); updateUI();
}
function choose(index) {
  const scene = scenes[state.scene % scenes.length]; const [line, reply, gains] = scene.choices[index];
  if (!line || !reply) return;
  const previous = levelInfo().label; addMessage('You', line.replace(/[“”]/g, '')); applyGains(gains); addMessage('Mira', reply);
  state.turn += 1; state.scene = (state.scene + 1) % scenes.length;
  if (state.turn % scenes.length === 0) { state.day += 1; recordKeep('Another evening, well spent', 'A little more trust. A little more of the real you.'); }
  if (state.turn % 4 === 0) recordKeep('A thing Mira remembers', `You made space for a thoughtful conversation about ${scene.title.toLowerCase()}.`);
  const next = scenes[state.scene]; el('chapterTitle').textContent = next.title; el('chapterSubtitle').textContent = next.subtitle; el('topChapter').textContent = next.title;
  addMessage('Mira', next.prompt);
  el('conversation').scrollTop = el('conversation').scrollHeight; renderChoices(); updateUI(); save();
}
function loadLog() {
  if (state.log?.length) {
    el('conversation').replaceChildren();
    const divider = document.createElement('div'); divider.className = 'date-divider'; const label = document.createElement('span'); label.textContent = `YOUR STORY · ${state.day > 1 ? `${state.day} EVENINGS IN` : 'TONIGHT'}`; divider.append(label); el('conversation').append(divider);
    const oldLog = state.log; state.log = []; oldLog.forEach(item => addMessage(item.who, item.text, item.time));
  }
  const scene = scenes[state.scene % scenes.length]; el('chapterTitle').textContent = scene.title; el('chapterSubtitle').textContent = scene.subtitle; el('topChapter').textContent = scene.title;
}
function showToast(message) { const toast = el('toast'); toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); }
function ownMessage(text) {
  const clean = text.trim().slice(0, 180); if (!clean) return;
  addMessage('You', clean);
  const lower = clean.toLowerCase(); let reply = 'I like hearing the way your mind works. Tell me more, if you feel like it.'; const gains = { trust: 2, affection: 1 };
  if (/slow|not ready|not comfortable|no thanks|boundary|boundaries|too much|rather not/.test(lower)) { reply = 'Thank you for telling me. We can slow right down—your comfort matters more than keeping a moment going. What would feel better?'; gains.trust = 5; gains.affection = 1; }
  else if (/like you|miss you|sweet|cute|beautiful|lovely|flirt/.test(lower)) { reply = 'You just made me smile at my screen. I like this little spark between us—want to tell me what brought that on?'; gains.affection = 3; gains.chemistry = 2; }
  else if (/date|coffee|tea|book|music|walk|movie|food/.test(lower)) { reply = 'I’m already picturing it. I love a plan that leaves room for a good conversation and a happy little detour.'; gains.affection = 2; gains.chemistry = 2; }
  else if (/sex|sexy|kiss|intim|desire|sexual/.test(lower)) { reply = 'I’m glad you feel comfortable bringing up closeness. I like keeping things tender and checking in—what kind of affection feels good and welcome to you?'; gains.trust = 3; gains.chemistry = 2; }
  else if (/sad|hard|stress|anxious|tired|rough/.test(lower)) { reply = 'I’m sorry it’s been a lot. You don’t have to make it sound okay for me. Would you like a listening ear, a little distraction, or some gentle encouragement?'; gains.trust = 4; }
  else if (/thank|sorry/.test(lower)) { reply = 'You don’t have to thank me for listening. I’m glad you let me in a little.'; gains.trust = 2; }
  applyGains(gains); addMessage('Mira', reply); state.turn += 1;
  if (state.turn % scenes.length === 0) { state.day += 1; recordKeep('Another evening, well spent', 'A little more trust. A little more of the real you.'); }
  updateUI(); save();
}
function renderDates() {
  const grid = el('dateGrid'); grid.replaceChildren();
  dateIdeas.forEach(date => {
    const card = document.createElement('button'); card.className = 'date-card';
    const art = document.createElement('div'); art.className = `date-art ${date.id}`; art.textContent = date.icon;
    const body = document.createElement('div'); body.className = 'date-card-body';
    const label = document.createElement('small'); label.textContent = date.label; const title = document.createElement('h3'); title.textContent = date.title;
    const desc = document.createElement('p'); desc.textContent = date.desc; const cta = document.createElement('span'); cta.className = 'date-cta'; cta.textContent = 'Spend this moment together →';
    body.append(label, title, desc, cta); card.append(art, body); card.addEventListener('click', () => startDate(date)); grid.append(card);
  });
}
function startDate(date) {
  showView('story'); el('chapterTitle').textContent = date.title; el('chapterSubtitle').textContent = 'A little pocket of time, just for the two of you.'; el('topChapter').textContent = date.title;
  const before = levelInfo().label; addMessage('You', `I planned a little date: ${date.title.toLowerCase()}.`); applyGains(date.gains); addMessage('Mira', date.reply);
  recordKeep(date.keepsake, date.reply); state.turn += 1; updateUI(); save();
  const scene = scenes[state.scene % scenes.length]; const list = el('choiceList'); list.replaceChildren();
  const choices = [['“Tell me what you’re thinking.”', 'That I’m very glad we made this time for each other. What would you like to do next?', { affection: 2, trust: 1 }], ['“Let’s just enjoy this moment.”', 'I’d like that. No rush to make it into anything more than a nice moment together.', { trust: 2, intimacy: 1, requireClose: true }], ['“Can I ask you something a little personal?”', 'Always. And if either of us wants to pause, we can. What’s on your mind?', { trust: 3, affection: 1 }]];
  choices.forEach(([text, reply, gains], index) => { const button = document.createElement('button'); button.className = 'choice-button'; const num = document.createElement('span'); num.className = 'choice-num'; num.textContent = index + 1; const copy = document.createElement('span'); copy.textContent = text; button.append(num, copy); button.addEventListener('click', () => { addMessage('You', text.replace(/[“”]/g, '')); applyGains(gains); addMessage('Mira', reply); const next = scenes[state.scene % scenes.length]; el('chapterTitle').textContent = next.title; el('chapterSubtitle').textContent = next.subtitle; el('topChapter').textContent = next.title; addMessage('Mira', next.prompt); renderChoices(); updateUI(); }); list.append(button); });
  el('conversation').scrollTop = el('conversation').scrollHeight; showToast(`Date added to your keepsakes ${date.icon}`);
}
function renderKeepsakes() {
  const list = el('keepsakeList'); list.replaceChildren();
  if (!state.keepsakes.length) { const empty = document.createElement('div'); empty.className = 'keepsake-empty'; empty.innerHTML = '<span>♡</span><strong>The story is yours to write</strong><p>As you share moments together, little things worth remembering will find their way here.</p>'; list.append(empty); return; }
  state.keepsakes.forEach(item => { const card = document.createElement('article'); card.className = 'keepsake-item'; const icon = document.createElement('span'); icon.className = 'keepsake-icon'; icon.textContent = '♡'; const copy = document.createElement('div'); const title = document.createElement('strong'); title.textContent = item.title; const detail = document.createElement('p'); detail.textContent = `${item.detail} · Evening ${item.day}`; copy.append(title, detail); card.append(icon, copy); list.append(card); });
}
function showView(name) {
  document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.view === name));
  el('storyView').classList.toggle('hidden', name !== 'story'); el('datesView').classList.toggle('hidden', name !== 'dates'); el('keepsakesView').classList.toggle('hidden', name !== 'keepsakes');
  if (name === 'dates') renderDates(); if (name === 'keepsakes') renderKeepsakes();
}
function modal(title, text, confirm = 'Got it', action = () => {}) { el('modalTitle').textContent = title; el('modalText').textContent = text; el('modalConfirm').textContent = confirm; el('modalBackdrop').classList.remove('hidden'); el('modalConfirm').onclick = () => { el('modalBackdrop').classList.add('hidden'); action(); }; }
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
document.querySelectorAll('.mobile-nav-item').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.mobile-nav-item').forEach(item => item.classList.toggle('active', item === button));
  showView(button.dataset.view);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}));
document.querySelectorAll('.pace-option').forEach(button => button.addEventListener('click', () => { state.pace = button.dataset.pace; updateUI(); showToast(`Story pace: ${button.textContent.toLowerText ? button.textContent.toLowerText() : button.textContent.toLowerCase()}`); }));
el('composer').addEventListener('submit', event => { event.preventDefault(); ownMessage(el('messageInput').value); el('messageInput').value = ''; });
el('profileButton').addEventListener('click', () => modal('Meet Mira', 'Mira is a fictional, adult AI companion (26). She loves books, imperfect baking, and honest conversations. This is a scripted cozy romance game—not a real person or a substitute for human connection.'));
el('connectionInfo').addEventListener('click', () => modal('How connection grows', 'Affection, trust, and chemistry grow through your choices. Closeness is always optional and increases gently with mutual trust. Choose your pace, and remember: a caring no is always welcome.'));
el('settingsButton').addEventListener('click', () => modal('Your space, your pace', 'Your story is saved only in this browser. Mira is fictional, and this experience is designed for adults. You can reset your local story whenever you like.', 'Reset story', () => { localStorage.removeItem(STORAGE_KEY); state = { ...initialState }; location.reload(); }));
el('modalClose').addEventListener('click', () => el('modalBackdrop').classList.add('hidden'));
el('modalBackdrop').addEventListener('click', event => { if (event.target === el('modalBackdrop')) el('modalBackdrop').classList.add('hidden'); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') el('modalBackdrop').classList.add('hidden'); });
loadLog(); renderChoices(); updateUI();
