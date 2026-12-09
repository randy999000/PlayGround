const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

const companions=[
 {name:'Mira',descriptor:'Curious soul · Book lover · 24',image:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&h=700&q=90',mood:'In a soft, thoughtful mood',traits:['Thoughtful','Playful','Creative']},
 {name:'Theo',descriptor:'Easygoing · Music lover · 26',image:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&h=700&q=90',mood:'Unhurried and curious',traits:['Warm','Witty','Grounded']},
 {name:'Lena',descriptor:'Dreamer · Photographer · 25',image:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&h=700&q=90',mood:'Feeling a little imaginative',traits:['Creative','Gentle','Spontaneous']}
];
let saved=[];try{saved=JSON.parse(localStorage.getItem('muse-companions')||'[]')}catch(e){saved=[]}
let gallery=[];try{gallery=JSON.parse(localStorage.getItem('muse-gallery')||'[]')}catch(e){gallery=[]}
let activeName='Mira';

function persist(){
 localStorage.setItem('muse-companions',JSON.stringify(saved));
 localStorage.setItem('muse-gallery',JSON.stringify(gallery));
}
function escapeHTML(v=''){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":"&#39;'",'"':'&quot;'}[c]))}
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200)}

function activeCompanion(){return [...companions,...saved].find(c=>c.name===activeName)||companions[0]}

function updateCharacter(){
 const c=activeCompanion();activeName=c.name;
 ['#chatName','#profileName'].forEach(s=>{if($(s))$(s).textContent=c.name});
 ['#chatAvatar','#messageAvatar','#messageAvatar2'].forEach(s=>{if($(s)){ $(s).src=c.image;$(s).alt=c.name }});
 if($('#profilePortrait'))$('#profilePortrait').src=c.image;
 if($('#chatInput'))$('#chatInput').placeholder=`Write something to ${c.name}...`;
 if($('#moodLabel'))$('#moodLabel').textContent=c.mood||'Feeling open and present';
 const list=$('#companionList');
 if(list){
  list.innerHTML=[...companions,...saved].map((x,i)=>`<button class="companion-mini ${x.name===activeName?'active':''}" data-companion="${escapeHTML(x.name)}"><img src="${x.image}" alt=""><span><strong>${escapeHTML(x.name)}</strong><small>${x.name===activeName?'Active now':'Say hello'}</small></span></button>`).join('');
 }
}

function switchView(view){
 $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 $$('.view').forEach(v=>v.classList.remove('active'));
 const target=$('#'+({chat:'chatView',studio:'studioView',create:'createView',gallery:'galleryView'}[view]||'chatView'));
 if(target)target.classList.add('active');
 const labels={chat:'Chat',studio:'Style studio',create:'Create companion',gallery:'Your gallery'};
 if($('#pageLabel'))$('#pageLabel').textContent=labels[view];
 if(view==='gallery')renderGallery();
 window.scrollTo({top:0,behavior:'smooth'});
}

function studioTemplate(){
 return `<div class="workspace-header"><div><div class="eyebrow"><span class="live-dot"></span> STYLE STUDIO</div><h1>Make a look feel like you</h1><p>Explore an outfit, a mood, or a completely new scene.</p></div><button class="primary-button" id="galleryCreate">＋ New look</button></div>
 <div class="workspace-grid"><section class="editor-panel"><div class="section-title">Visual preview</div><p class="section-subtitle">Private, local mock preview</p><div class="editor-preview"><img id="editorImage" src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&h=900&q=90" alt="Style preview"><span class="preview-tag">✦ ORIGINAL STYLE</span><span class="preview-caption">Soft evening portrait</span><div class="preview-actions"><button id="compareButton">◐ Before</button><button id="downloadButton">↓ Save</button></div></div></section>
 <aside class="settings-panel"><h3 class="section-title">Shape the scene</h3><p class="section-subtitle">Adjust the mood and styling</p>
 <div class="control-group"><div class="control-head"><b>Expression</b><span>Natural</span></div><input class="range" data-range="body" type="range" value="50"></div>
 <div class="control-group"><div class="control-head"><b>Pose</b><span>Poised</span></div><input class="range" data-range="pose" type="range" value="28"></div>
 <div class="control-group"><div class="control-head"><b>Lighting</b><span>Soft evening</span></div><input class="range" data-range="light" type="range" value="62"></div>
 <div class="control-group"><b style="font-size:10px">Look direction</b><div class="outfit-categories" style="margin-top:10px"><button class="category-chip active">Everyday</button><button class="category-chip">Evening</button><button class="category-chip">Date</button><button class="category-chip">Cozy</button></div></div>
 <input id="stylePrompt" class="text-input" placeholder="Describe a look…" style="margin:12px 0;width:100%">
 <button class="primary-button" id="generateLook" style="width:100%">✧ Generate a variation</button></aside></div>`;
}

function creatorTemplate(){
 const avatars=['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&h=700&q=90','https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&h=700&q=90','https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&h=700&q=90','https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=700&h=700&q=90'];
 return `<div class="workspace-header"><div><div class="eyebrow"><span class="live-dot"></span> COMPANION CREATOR</div><h1>Create someone kindred</h1><p>Choose a fictional adult personality and a style that feels meaningful.</p></div></div>
 <div class="creator-layout"><section class="create-panel"><div class="creator-cover"><img id="creatorPortrait" src="${avatars[0]}" alt=""><div class="preview-shade"></div><div class="creator-cover-copy"><span>YOUR COMPANION</span><h2 id="creatorNamePreview">Avery</h2><p id="creatorDescriptorPreview">A kindred spirit</p></div></div>
 <div class="creator-preview-options"><div class="section-title">Choose an appearance</div><div class="avatar-options">${avatars.map((a,i)=>`<button data-avatar="${a}" class="${i===0?'active':''}"><img src="${a}" alt="Portrait option"></button>`).join('')}</div></div>
 <div class="creator-form"><label>Name<input id="characterName" class="text-input" value="Avery"></label><label>A few words about them<input id="descriptor" class="text-input" placeholder="Warm, curious, thoughtful"></label><label>Backstory<textarea id="backstory" class="text-input" rows="3" placeholder="How did they spend their life?"></textarea></label></div></section>
 <aside class="settings-panel"><h3 class="section-title">Personality</h3><p class="section-subtitle">Choose the qualities you enjoy most</p><div class="trait-grid" id="traitGrid">${['Thoughtful','Playful','Creative','Warm','Witty','Adventurous','Calm','Independent'].map(t=>`<button class="trait ${['Thoughtful','Warm'].includes(t)?'active':''}">${t}</button>`).join('')}</div>
 <div class="control-group"><div class="control-head"><b>Connection pace</b><span>Gentle</span></div><input class="range" data-range="romance" type="range" value="38"></div>
 <div class="control-group"><div class="control-head"><b>Conversation style</b><span>Light</span></div><input class="range" data-range="flirt" type="range" value="35"></div>
 <button class="primary-button" id="saveCompanion" style="width:100%">♡ Save companion</button><button class="safety-link" id="creatorSafety">♡ Safety & boundaries <span>↗</span></button></aside></div>`;
}

function galleryTemplate(){
 return `<div class="workspace-header"><div><div class="eyebrow"><span class="live-dot"></span> PRIVATE GALLERY</div><h1>Moments worth keeping</h1><p>Your saved looks and personal favorites.</p></div><button class="primary-button" id="galleryCreate">＋ Create a look</button></div>
 <div class="gallery-panel"><div class="gallery-toolbar"><div class="gallery-filters"><button class="category-chip active" data-filter="all">All moments</button><button class="category-chip" data-filter="saved">Favorites</button></div><span>${gallery.length} saved</span></div><div class="gallery-grid" id="galleryGrid"></div></div>`;
}

$('#studioView').innerHTML=studioTemplate();
$('#createView').innerHTML=creatorTemplate();
$('#galleryView').innerHTML=galleryTemplate();

function bindDynamicControls(){
 $$('.range').forEach(r=>r.addEventListener('input',()=>{const v=+r.value;const labels={body:['Subtle','Natural','Expressive'],pose:['Poised','Relaxed','Expressive'],light:['Cool daylight','Soft evening','Golden hour'],romance:['Slow burn','Gentle','Deep'],flirt:['Reserved','Light','Playful']}[r.dataset.range]||['Low','Balanced','High'];const out=r.parentElement.querySelector('.control-head span');if(out)out.textContent=labels[v<34?0:v>66?2:1];r.style.background=`linear-gradient(90deg,#d49ab9 ${v}%,#3b3841 ${v}%)`}));
 $$('.outfit-categories .category-chip').forEach(b=>b.onclick=()=>{$$('.outfit-categories .category-chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');toast(`${b.textContent} wardrobe selected`)});
 const gen=$('#generateLook');if(gen)gen.onclick=()=>{gen.disabled=true;gen.textContent='✧ Creating your look…';toast('Your look is being prepared');setTimeout(()=>{gen.disabled=false;gen.textContent='✧ Generate a variation';const cap=$('.preview-caption');const tag=$('.preview-tag');if(cap)cap.textContent=$('#stylePrompt')?.value.trim()||'Your new look · just created';if(tag)tag.textContent='✦ VARIATION READY';toast('A fresh style variation is ready')},900)};
 if($('#compareButton'))$('#compareButton').onclick=()=>{const im=$('#editorImage');im.style.filter=im.style.filter?'':'grayscale(.45) contrast(.9)';toast(im.style.filter?'Before & after preview':'Back to your color preview')};
 if($('#downloadButton'))$('#downloadButton').onclick=()=>saveLook();
 if($('#traitGrid'))$('#traitGrid').onclick=e=>{if(e.target.classList.contains('trait'))e.target.classList.toggle('active')};
 if($('#characterName'))$('#characterName').oninput=()=>{$('#creatorNamePreview').textContent=$('#characterName').value||'Your companion'};
 if($('#descriptor'))$('#descriptor').oninput=()=>{$('#creatorDescriptorPreview').textContent=$('#descriptor').value||'A kindred spirit'};
 $$('[data-avatar]').forEach(b=>b.onclick=()=>{$$('[data-avatar]').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#creatorPortrait').src=b.dataset.avatar});
 if($('#saveCompanion'))$('#saveCompanion').onclick=()=>{const name=$('#characterName').value.trim()||'Avery';const c={name,descriptor:$('#descriptor').value.trim()||'A kindred spirit',image:$('#creatorPortrait').src,mood:'Ready to get to know you',traits:$$('#traitGrid .trait.active').map(x=>x.textContent)};const i=saved.findIndex(x=>x.name.toLowerCase()===name.toLowerCase());i>=0?saved[i]=c:saved.push(c);activeName=name;persist();updateCharacter();toast(`${name} is now in your companions`);switchView('chat')};
 if($('#creatorSafety'))$('#creatorSafety').onclick=showSafety;
 if($('#galleryCreate'))$('#galleryCreate').onclick=()=>switchView('studio');
 $$('.gallery-filters .category-chip').forEach(b=>b.onclick=()=>{$$('.gallery-filters .category-chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderGallery(b.dataset.filter)});
}

function saveLook(){const im=$('#editorImage');if(!im)return;gallery.unshift({title:$('.preview-caption')?.textContent||'A new style',image:im.src,type:'looks',date:Date.now(),saved:false});gallery=gallery.slice(0,20);persist();toast('Saved to your private gallery')}
function renderGallery(filter='all'){const grid=$('#galleryGrid');if(!grid)return;let items=gallery;if(filter==='saved')items=gallery.filter(x=>x.saved);if(!items.length){grid.innerHTML=`<div class="empty-note" style="grid-column:1/-1">Your gallery is waiting for its first moment.<br><br><button class="primary-button" onclick="switchView('studio')">Open the style studio</button></div>`;return}grid.innerHTML=items.map((item,i)=>`<article class="gallery-item"><img src="${item.image}" alt="${escapeHTML(item.title)}"><span>${escapeHTML(item.title)}</span><button data-save="${i}" title="Save to favorites">${item.saved?'♥':'♡'}</button></article>`).join('');$$('[data-save]').forEach(b=>b.onclick=()=>{const index=gallery.indexOf(items[+b.dataset.save]);gallery[index].saved=!gallery[index].saved;persist();renderGallery(filter)})}

function openModal(html){$('#modalContent').innerHTML=html;$('#modalBackdrop').classList.add('open');$('#modalBackdrop').setAttribute('aria-hidden','false')}
function closeModal(){ $('#modalBackdrop').classList.remove('open');$('#modalBackdrop').setAttribute('aria-hidden','true') }
function showSafety(){const adult=localStorage.getItem('muse-adult-pref')==='on';const age=localStorage.getItem('muse-age-confirmed')==='yes';openModal(`<div class="modal-kicker">PRIVATE & CONSENT-FORWARD</div><h2>Your boundaries & safety</h2><p class="modal-copy">Choose what feels comfortable. All companion characters are fictional adults (18+).</p><div class="setting-row"><div><strong>18+ adult roleplay</strong><small>Optional, off by default</small></div><button class="toggle ${adult?'':'off'}" data-toggle id="adultToggle"><span></span></button></div><label class="age-check"><input type="checkbox" id="ageConfirm" ${age?'checked':''}> I confirm I am 18 or older</label><div class="modal-actions"><button class="soft-button" id="closeSafety">Close</button><button class="primary-button" id="confirmSafety">Save preference</button></div>`)}

$$('.nav-item').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$('#companionList').addEventListener('click',e=>{const b=e.target.closest('[data-companion]');if(!b)return;activeName=b.dataset.companion;updateCharacter();switchView('chat');toast(`Now chatting with ${activeName}`)});
$('#addCompanion').onclick=()=>switchView('create');
$('#newChat').onclick=()=>{const m=$('#messages');m.innerHTML=`<div class="day-divider"><span>New moment · just now</span></div><div class="message-row companion-message"><img class="message-avatar" src="${activeCompanion().image}" alt=""><div><div class="bubble">A fresh start. What would you like to talk about? <span class="message-time">Now</span></div></div></div>`;toast('Started a fresh conversation')};
$('#chatForm').onsubmit=e=>{e.preventDefault();const input=$('#chatInput');const text=input.value.trim();if(!text)return;const c=activeCompanion();const msgs=$('#messages');msgs.insertAdjacentHTML('beforeend',`<div class="message-row user-message"><div class="bubble">${escapeHTML(text)}</div><span class="message-time">Now <span class="read-check">✓✓</span></span></div><div class="message-row companion-message typing"><img class="message-avatar" src="${c.image}" alt=""><div><div class="bubble ellipsis">•••</div></div></div>`);input.value='';msgs.scrollTop=msgs.scrollHeight;setTimeout(()=>{const typing=$('.typing');if(typing)typing.remove();msgs.insertAdjacentHTML('beforeend',`<div class="message-row companion-message"><img class="message-avatar" src="${c.image}" alt=""><div><div class="bubble">I’m glad you told me. I’m listening — what made you think of that? <span class="message-time">Now</span></div></div></div>`);msgs.scrollTop=msgs.scrollHeight},850)};
$$('.suggestion').forEach(b=>b.onclick=()=>{$('#chatInput').value=b.textContent.replace('↗','').replace('✧','').trim();$('#chatInput').focus()});
$('#changeMood').onclick=()=>openModal(`<h2>Set the mood</h2><p class="modal-copy">Choose how ${escapeHTML(activeName)} feels for this conversation.</p><div class="mood-options"><button data-mood="Soft and thoughtful">Soft & thoughtful</button><button data-mood="Playful and curious">Playful & curious</button><button data-mood="Calm and present">Calm & present</button></div>`);
$('#branchButton').onclick=()=>toast('Conversation branch created');
$('#viewProfile').onclick=()=>{const c=activeCompanion();openModal(`<div class="profile-modal"><img src="${c.image}" alt=""><h2>${escapeHTML(c.name)}</h2><p>${escapeHTML(c.descriptor)}</p><div class="profile-chips">${c.traits.map(t=>`<span>${escapeHTML(t)}</span>`).join('')}</div><button class="primary-button" id="safetyFromProfile">Safety & boundaries</button></div>`)};
$('#modalClose').onclick=closeModal;
$('#modalBackdrop').onclick=e=>{if(e.target===e.currentTarget)closeModal()};
$('#modalContent').addEventListener('click',e=>{
 if(e.target.id==='closeSafety')closeModal();
 if(e.target.id==='confirmSafety'){
  const on=$('#adultToggle')&&!$('#adultToggle').classList.contains('off');
  const age=$('#ageConfirm')?.checked;
  if(on&&!age){toast('Please confirm you are 18 or older');return}
  localStorage.setItem('muse-adult-pref',on?'on':'off');
  localStorage.setItem('muse-age-confirmed',age?'yes':'no');toast('Your preference has been saved');closeModal();
 }
 if(e.target.id==='safetyFromProfile'){closeModal();showSafety()}
 if(e.target.closest('[data-toggle]'))e.target.closest('[data-toggle]').classList.toggle('off');
 if(e.target.dataset.mood){activeCompanion().mood=e.target.dataset.mood;if($('#moodLabel'))$('#moodLabel').textContent=e.target.dataset.mood;closeModal();toast('Mood changed')}
});
$('#photoUpload').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;if(file.size>10*1024*1024){toast('Choose an image smaller than 10 MB');return}const url=URL.createObjectURL(file);switchView('studio');const im=$('#editorImage');if(im){im.src=url;const cap=$('.preview-caption');if(cap)cap.textContent=file.name;toast('Photo added to your private preview')}});
$('#attachButton').onclick=()=>{switchView('studio');$('#photoUpload').click()};
$('#imageButton').onclick=()=>switchView('studio');
$('#safetyButton').onclick=showSafety;
$('#memoryEdit').onclick=()=>openModal(`<h2>Edit recent memory</h2><textarea id="memoryEditArea" class="text-input" rows="5">You said rainy days feel like the world is giving us permission to slow down.</textarea><div class="modal-actions"><button class="primary-button" id="saveMemory">Save memory</button></div>`);
$('#modalContent').addEventListener('click',e=>{if(e.target.id==='saveMemory'){closeModal();toast('Memory saved privately')}});

bindDynamicControls();
updateCharacter();renderGallery();
