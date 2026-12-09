const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

const companions=[
 {name:'Mira',descriptor:'Curious soul · Book lover · 24',role:'Companion',age:'24',image:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&h=700&q=90',mood:'In a soft, thoughtful mood',traits:['Thoughtful','Playful','Creative','Caring'],pace:'Gentle',conversation:'Light',backstory:'A thoughtful book lover who enjoys quiet discoveries and meaningful conversation.',customNotes:''},
 {name:'Theo',descriptor:'Easygoing · Music lover · 26',role:'Companion',age:'26',image:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&h=700&q=90',mood:'Unhurried and curious',traits:['Warm','Witty','Grounded','Humorous'],pace:'Balanced',conversation:'Playful',backstory:'An easygoing musician who uses humor to make people feel at ease.',customNotes:''},
 {name:'Lena',descriptor:'Dreamer · Photographer · 25',role:'Companion',age:'25',image:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&h=700&q=90',mood:'Feeling a little imaginative',traits:['Creative','Gentle','Spontaneous','Flirty'],pace:'Gentle',conversation:'Expressive',backstory:'A dreamy photographer inspired by late light, travel, and spontaneous plans.',customNotes:''}
];
let saved=[];try{saved=JSON.parse(localStorage.getItem('muse-companions')||'[]')}catch(e){saved=[]}
let gallery=[];try{gallery=JSON.parse(localStorage.getItem('muse-gallery')||'[]')}catch(e){gallery=[]}
let activeName='Mira';
let chatHistory=[];
const defaultEditorImage='https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&h=900&q=90';
let editorOriginal=defaultEditorImage;
let editorUndo=[];
let editorFilter='';

function persist(){
 try{localStorage.setItem('muse-companions',JSON.stringify(saved));}catch(e){toast('This image is too large to save locally. Try a smaller JPG or PNG.')}
 try{localStorage.setItem('muse-gallery',JSON.stringify(gallery));}catch(e){toast('The gallery could not be saved locally.')}
}
function escapeHTML(v=''){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":"&#39;'",'"':'&quot;'}[c]))}
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200)}

function activeCompanion(){return [...companions,...saved].find(c=>c.name===activeName)||companions[0]}

function updateCharacter(){
 const c=activeCompanion();activeName=c.name;
 ['#chatName','#profileName'].forEach(s=>{if($(s))$(s).textContent=c.name});
 ['#chatAvatar','#messageAvatar','#messageAvatar2'].forEach(s=>{if($(s)){ $(s).src=c.image;$(s).alt=c.name }});
 if($('#profilePortrait')){$('#profilePortrait').src=c.image;$('#profilePortrait').alt=`${c.name} portrait`}
 if($('#chatInput'))$('#chatInput').placeholder=`Write something to ${c.name}...`;
 if($('#moodLabel'))$('#moodLabel').textContent=c.mood||'Feeling open and present';
  const portraitDesc=$('#portraitDescriptor');if(portraitDesc)portraitDesc.textContent=c.descriptor;
  const profileChips=$('#profileChips');if(profileChips)profileChips.innerHTML=(c.traits||[]).slice(0,5).map(t=>`<span>${escapeHTML(t)}</span>`).join('');
  const viewProfile=$('#viewProfile');if(viewProfile)viewProfile.innerHTML=`View ${escapeHTML(c.name)}'s profile <span>↗</span>`;
 const list=$('#companionList');
 if(list){
  list.innerHTML=[...companions,...saved].map((x,i)=>`<button class="companion-mini ${x.name===activeName?'active':''}" data-companion="${escapeHTML(x.name)}"><img src="${escapeHTML(x.image)}" alt="${escapeHTML(x.name)}"><span><strong>${escapeHTML(x.name)}</strong><small>${x.name===activeName?'Active now':'Say hello'}</small></span></button>`).join('');
 }
}

function companionDescriptor(name,role,age,descriptor){return descriptor||[role,age?`${age}`:null].filter(Boolean).join(' · ')||'A kindred spirit'}
function setCreatorPreview(){
 const name=$('#characterName')?.value.trim()||'Your companion';
 const role=$('#characterRole')?.value.trim();const age=$('#characterAge')?.value.trim();const descriptor=$('#descriptor')?.value.trim();
 $('#creatorNamePreview').textContent=name;
 $('#creatorDescriptorPreview').textContent=descriptor||[role,age?`${age}`:null].filter(Boolean).join(' · ')||'A kindred spirit';
}
function readLocalImage(file){
 return new Promise((resolve,reject)=>{
  const temporary=URL.createObjectURL(file);const image=new Image();
  image.onload=()=>{const max=1400,scale=Math.min(1,max/Math.max(image.naturalWidth,image.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);URL.revokeObjectURL(temporary);let quality=.84,data=canvas.toDataURL('image/jpeg',quality);while(data.length>1400000&&quality>.5){quality-=.08;data=canvas.toDataURL('image/jpeg',quality)}resolve(data)};
  image.onerror=()=>{URL.revokeObjectURL(temporary);reject(new Error('This image could not be opened.'))};image.src=temporary;
 });
}
async function validatedImage(file){
 if(!file)return null;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)){toast('Choose a JPG, PNG, or WebP image');return null}
 if(file.size>10*1024*1024){toast('Choose an image smaller than 10 MB');return null}
 try{return await readLocalImage(file)}catch(e){toast(e.message||'Could not read that image');return null}
}
function snapshotEditor(){return {src:$('#editorImage')?.src||editorOriginal,filter:editorFilter,caption:$('.preview-caption')?.textContent||'Soft evening portrait'}}
function setEditorImage(src,caption){const im=$('#editorImage');if(!im)return;im.src=src;im.style.filter='';editorFilter='';if($('.preview-caption'))$('.preview-caption').textContent=caption||'Your local preview';if($('.preview-tag'))$('.preview-tag').textContent='✦ LOCAL PREVIEW'}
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
  return `<div class="workspace-header"><div><div class="eyebrow"><span class="live-dot"></span> STYLE STUDIO</div><h1>Make a look feel like you</h1><p>Upload a photo, refine the scene, and keep the result private.</p></div><button class="primary-button" id="galleryCreate">＋ New look</button></div>
  <div class="workspace-grid"><section class="editor-panel">
   <div class="editor-section-head"><div><h3 class="section-title">Image & preview</h3><p class="section-subtitle">JPG, PNG, or WebP · Up to 10 MB</p></div><button class="soft-button" id="studioClear" title="Clear the uploaded preview">Clear preview</button></div>
   <div class="upload-drop" id="studioDrop" role="button" tabindex="0" aria-label="Upload an image"><span class="upload-icon">＋</span><strong>Drop an image here</strong><small>or choose a file from your device</small><button type="button" class="soft-button" id="studioUpload">Choose photo</button></div>
   <div class="editor-preview" id="editorPreview"><img id="editorImage" src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&h=900&q=90" alt="Style preview"><span class="preview-tag">✦ ORIGINAL STYLE</span><span class="preview-caption">Soft evening portrait</span><div class="preview-actions"><button id="compareButton" title="Compare the edited preview with the original">◐ Before</button><button id="undoEdit" title="Undo the most recent preview change">↶ Undo</button><button id="downloadButton" title="Save this look to your gallery">↓ Save</button></div></div>
  </section>
  <aside class="settings-panel"><div class="settings-section"><h3 class="section-title">Appearance</h3><p class="section-subtitle">Adjust the visual mood</p>
   <div class="control-group"><div class="control-head"><b>Expression</b><span>Natural</span></div><input class="range" data-range="body" type="range" value="50" aria-label="Expression"><small>From subtle to highly expressive</small></div>
   <div class="control-group"><div class="control-head"><b>Pose</b><span>Poised</span></div><input class="range" data-range="pose" type="range" value="28" aria-label="Pose"><small>Controls the overall body stance</small></div>
   <div class="control-group"><div class="control-head"><b>Lighting</b><span>Soft evening</span></div><input class="range" data-range="light" type="range" value="62" aria-label="Lighting"><small>Shift from cool daylight to warm evening light</small></div>
   </div><div class="settings-section"><h3 class="section-title">Direction</h3><p class="section-subtitle">Choose a clear look</p><div class="outfit-categories"><button class="category-chip active">Everyday</button><button class="category-chip">Evening</button><button class="category-chip">Date</button><button class="category-chip">Cozy</button></div>
   <label class="field-label" for="stylePrompt">Describe the desired change</label><input id="stylePrompt" class="text-input" placeholder="For example: softer light, relaxed pose, linen outfit" title="Describe what should change in the preview">
   <button class="primary-button" id="generateLook" style="width:100%">✧ Generate variation</button><button class="reset-button" id="resetEditor" title="Restore the original image and all controls">↺ Reset all</button></div></aside></div>`;
}

function creatorTemplate(){
  const avatars=['https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&h=700&q=90','https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&h=700&q=90','https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&h=700&q=90','https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=700&h=700&q=90'];
  return `<div class="workspace-header"><div><div class="eyebrow"><span class="live-dot"></span> COMPANION CREATOR</div><h1>Create someone kindred</h1><p>Build a fictional adult companion, one detail at a time.</p></div></div>
  <div class="creator-layout"><section class="create-panel"><div class="creator-cover"><img id="creatorPortrait" src="${avatars[0]}" alt="Companion portrait preview"><div class="preview-shade"></div><div class="creator-cover-copy"><span>YOUR COMPANION</span><h2 id="creatorNamePreview">Avery</h2><p id="creatorDescriptorPreview">A kindred spirit</p></div></div>
  <div class="creator-preview-options"><div class="section-title">Choose an appearance</div><div class="avatar-options">${avatars.map((a,i)=>`<button type="button" data-avatar="${a}" class="${i===0?'active':''}" aria-label="Choose portrait ${i+1}"><img src="${a}" alt="Portrait option"></button>`).join('')}</div><button type="button" class="soft-button" id="creatorPhotoButton">Upload a photo</button><small class="field-help">JPG, PNG, or WebP · Up to 10 MB. Stored in this browser.</small></div>
  <div class="creator-form"><label for="characterName">Name<input id="characterName" class="text-input" value="Avery" maxlength="32" autocomplete="off"></label><div class="two-fields"><label for="characterAge">Age <span class="optional">(optional)</span><input id="characterAge" class="text-input" type="number" min="18" max="100" placeholder="18+"></label><label for="characterRole">Role <span class="optional">(optional)</span><input id="characterRole" class="text-input" maxlength="40" placeholder="Artist, explorer…"></label></div><label for="descriptor">A few words about them <span class="optional">(optional)</span><input id="descriptor" class="text-input" placeholder="Warm, curious, thoughtful" maxlength="80"></label><label for="backstory">Backstory <span class="optional">(optional)</span><textarea id="backstory" class="text-input" rows="3" maxlength="500" placeholder="Interests, meaningful experiences, and what they value"></textarea></label><label for="customNotes">Own Ideas <span class="optional">(personalize their chat)</span><textarea id="customNotes" class="text-input" rows="4" maxlength="600" placeholder="How should they respond? Any topics, habits, or boundaries to keep in mind?"></textarea><small class="field-help">These notes guide the local chat simulation and would be included in an AI prompt.</small></label></div></section>
  <aside class="settings-panel"><h3 class="section-title">Personality</h3><p class="section-subtitle">Mix and match qualities</p><div class="trait-grid" id="traitGrid">${['Thoughtful','Playful','Creative','Warm','Witty','Adventurous','Calm','Independent','Caring','Curious','Gentle','Direct','Romantic','Humorous','Optimistic','Grounded'].map(t=>`<button type="button" class="trait ${['Thoughtful','Warm'].includes(t)?'active':''}" aria-pressed="${['Thoughtful','Warm'].includes(t)}">${t}</button>`).join('')}</div>
  <div class="control-group"><div class="control-head"><b>Connection pace</b><span>Gentle</span></div><input class="range" data-range="romance" type="range" min="0" max="100" value="38" aria-label="Connection pace"><small>Take time to build trust, or connect more quickly.</small></div>
  <div class="control-group"><div class="control-head"><b>Conversation style</b><span>Light</span></div><input class="range" data-range="flirt" type="range" min="0" max="100" value="35" aria-label="Conversation style"><small>Choose a reserved, easygoing, or playful tone.</small></div>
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
 $$('.range').forEach(r=>r.addEventListener('input',()=>{const v=+r.value;const labels={body:['Subtle','Natural','Expressive'],pose:['Poised','Relaxed','Expressive'],light:['Cool daylight','Soft evening','Golden hour'],romance:['Slow burn','Gentle','Quick connection'],flirt:['Reserved','Light','Playful']}[r.dataset.range]||['Low','Balanced','High'];const out=r.parentElement.querySelector('.control-head span');if(out)out.textContent=labels[v<34?0:v>66?2:1];r.style.background=`linear-gradient(90deg,#d49ab9 ${v}%,#3b3841 ${v}%)`}));
 $$('.outfit-categories .category-chip').forEach(b=>b.onclick=()=>{$$('.outfit-categories .category-chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');toast(`${b.textContent} direction selected (local demo)`) });
 const gen=$('#generateLook');if(gen)gen.onclick=()=>{editorUndo.push(snapshotEditor());editorUndo=editorUndo.slice(-8);gen.disabled=true;gen.textContent='✧ Preparing preview…';toast('Local style preview simulation');setTimeout(()=>{gen.disabled=false;gen.textContent='✧ Generate variation';const cap=$('.preview-caption');const tag=$('.preview-tag');const prompt=$('#stylePrompt')?.value.trim();const category=$('.outfit-categories .active')?.textContent||'Everyday';if(cap)cap.textContent=prompt||`${category} variation · local mock`;if(tag)tag.textContent='✦ MOCK VARIATION';editorFilter='saturate(.88) contrast(1.03)';if($('#editorImage'))$('#editorImage').style.filter=editorFilter;toast('Mock variation ready — no image service is connected')},650)};
 if($('#compareButton'))$('#compareButton').onclick=()=>{const im=$('#editorImage');if(!im)return;im.style.filter=im.style.filter?'':(editorFilter||'grayscale(.45) contrast(.9)');toast(im.style.filter?'Showing comparison preview':'Back to current preview')};
 if($('#undoEdit'))$('#undoEdit').onclick=()=>{const last=editorUndo.pop();if(!last){toast('Nothing to undo yet');return}const im=$('#editorImage');if(im){im.src=last.src;im.style.filter=last.filter;editorFilter=last.filter}if($('.preview-caption'))$('.preview-caption').textContent=last.caption;toast('Last preview change undone')};
 if($('#resetEditor'))$('#resetEditor').onclick=()=>{editorUndo=[];editorOriginal=defaultEditorImage;setEditorImage(defaultEditorImage,'Soft evening portrait');$$('.range', $('#studioView')).forEach(r=>{r.value=r.dataset.range==='pose'?28:r.dataset.range==='light'?62:50;r.dispatchEvent(new Event('input'))});if($('#stylePrompt'))$('#stylePrompt').value='';$$('.outfit-categories .category-chip').forEach((b,i)=>b.classList.toggle('active',i===0));if($('.preview-tag'))$('.preview-tag').textContent='✦ ORIGINAL STYLE';toast('Editor reset to its starting preview')};
 if($('#studioClear'))$('#studioClear').onclick=()=>{editorUndo=[];editorOriginal=defaultEditorImage;setEditorImage(defaultEditorImage,'Soft evening portrait');if($('.preview-tag'))$('.preview-tag').textContent='✦ ORIGINAL STYLE';toast('Uploaded preview cleared')};
 if($('#downloadButton'))$('#downloadButton').onclick=()=>saveLook();
 const studioInput=$('#photoUpload');const uploadStudio=async file=>{const data=await validatedImage(file);if(!data)return;editorUndo.push(snapshotEditor());editorUndo=editorUndo.slice(-8);editorOriginal=data;setEditorImage(data,file.name);if($('.preview-tag'))$('.preview-tag').textContent='✦ YOUR LOCAL PHOTO';toast('Photo loaded locally in this browser')};
 if($('#studioUpload'))$('#studioUpload').onclick=()=>studioInput?.click();
 const drop=$('#studioDrop');if(drop){drop.onclick=e=>{if(e.target.closest('button')){studioInput?.click();return}studioInput?.click()};drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();studioInput?.click()}};drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag-over')};drop.ondragleave=()=>drop.classList.remove('drag-over');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag-over');uploadStudio(e.dataTransfer.files[0])}}
 if(studioInput)studioInput.onchange=()=>{uploadStudio(studioInput.files[0]);studioInput.value=''};
 if($('#traitGrid'))$('#traitGrid').onclick=e=>{if(e.target.classList.contains('trait')){e.target.classList.toggle('active');e.target.setAttribute('aria-pressed',e.target.classList.contains('active'))}};
 ['#characterName','#descriptor','#characterAge','#characterRole'].forEach(sel=>{if($(sel))$(sel).oninput=setCreatorPreview});
 $$('[data-avatar]').forEach(b=>b.onclick=()=>{$$('[data-avatar]').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#creatorPortrait').src=b.dataset.avatar});
 const creatorInput=$('#creatorPhotoUpload');if($('#creatorPhotoButton'))$('#creatorPhotoButton').onclick=()=>creatorInput?.click();
 if(creatorInput)creatorInput.onchange=async()=>{const data=await validatedImage(creatorInput.files[0]);creatorInput.value='';if(!data)return;$$('[data-avatar]').forEach(x=>x.classList.remove('active'));$('#creatorPortrait').src=data;$('#creatorPortrait').dataset.custom='true';toast('Custom portrait added locally')};
 if($('#saveCompanion'))$('#saveCompanion').onclick=()=>{
  const name=$('#characterName').value.trim()||'Avery';const age=$('#characterAge').value.trim();if(age&&(Number(age)<18||Number(age)>100||!Number.isInteger(Number(age)))){toast('Companion age must be a whole number from 18 to 100');$('#characterAge').focus();return}
  const role=$('#characterRole').value.trim();const traits=$$('#traitGrid .trait.active').map(x=>x.textContent.trim());
  const c={name,age,role,descriptor:companionDescriptor(name,role,age,$('#descriptor').value.trim()),image:$('#creatorPortrait').src,mood:'Ready to get to know you',traits,pace:$('[data-range="romance"]')?.parentElement.querySelector('.control-head span')?.textContent||'Gentle',conversation:$('[data-range="flirt"]')?.parentElement.querySelector('.control-head span')?.textContent||'Light',backstory:$('#backstory').value.trim(),customNotes:$('#customNotes').value.trim()};
  const i=saved.findIndex(x=>x.name.toLowerCase()===name.toLowerCase());i>=0?saved[i]=c:saved.push(c);activeName=name;persist();updateCharacter();toast(`${name} is now in your companions`);switchView('chat')};
 if($('#creatorSafety'))$('#creatorSafety').onclick=showSafety;
 if($('#galleryCreate'))$('#galleryCreate').onclick=()=>switchView('studio');
 $$('.gallery-filters .category-chip').forEach(b=>b.onclick=()=>{$$('.gallery-filters .category-chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderGallery(b.dataset.filter)});
}

function saveLook(){const im=$('#editorImage');if(!im)return;gallery.unshift({title:$('.preview-caption')?.textContent||'A new style',image:im.src,type:'looks',date:Date.now(),saved:false});gallery=gallery.slice(0,20);persist();toast('Saved to your private gallery')}
function renderGallery(filter='all'){const grid=$('#galleryGrid');if(!grid)return;let items=gallery;if(filter==='saved')items=gallery.filter(x=>x.saved);if(!items.length){grid.innerHTML=`<div class="empty-note" style="grid-column:1/-1">Your gallery is waiting for its first moment.<br><br><button class="primary-button" onclick="switchView('studio')">Open the style studio</button></div>`;return}grid.innerHTML=items.map((item,i)=>`<article class="gallery-item"><img src="${item.image}" alt="${escapeHTML(item.title)}"><span>${escapeHTML(item.title)}</span><button data-save="${i}" title="Save to favorites">${item.saved?'♥':'♡'}</button></article>`).join('');$$('[data-save]').forEach(b=>b.onclick=()=>{const index=gallery.indexOf(items[+b.dataset.save]);gallery[index].saved=!gallery[index].saved;persist();renderGallery(filter)})}

function openModal(html){$('#modalContent').innerHTML=html;$('#modalBackdrop').classList.add('open');$('#modalBackdrop').setAttribute('aria-hidden','false')}
function closeModal(){ $('#modalBackdrop').classList.remove('open');$('#modalBackdrop').setAttribute('aria-hidden','true') }
function showSafety(){const adult=localStorage.getItem('muse-adult-pref')==='on';const age=localStorage.getItem('muse-age-confirmed')==='yes';openModal(`<div class="modal-kicker">PRIVATE & CONSENT-FORWARD</div><h2>Your boundaries & safety</h2><p class="modal-copy">Choose what feels comfortable. All companion characters are fictional adults (18+).</p><div class="setting-row"><div><strong>18+ adult roleplay</strong><small>Optional, off by default</small></div><button class="toggle ${adult?'':'off'}" data-toggle id="adultToggle"><span></span></button></div><label class="age-check"><input type="checkbox" id="ageConfirm" ${age?'checked':''}> I confirm I am 18 or older</label><div class="modal-actions"><button class="soft-button" id="closeSafety">Close</button><button class="primary-button" id="confirmSafety">Save preference</button></div>`)}

function generateLocalReply(c,text){
 const t=text.toLowerCase();const traits=(c.traits||[]).map(x=>x.toLowerCase());
 let reply='';
 if(/\b(hi|hello|hey)\b/.test(t)) reply=c.conversation==='Playful'||c.conversation==='Expressive'?`Hey — I’m glad you’re here. What kind of moment are you in right now?`:`Hey. I’m here with you. Would you like to ease into today or start with something specific?`;
 else if(/(how are you|how.*day|doing)/.test(t)) reply=traits.includes('playful')?`I’m doing well, especially now that you stopped by. I’d love to know how your day actually felt.`:`I’m feeling calm and present. There’s no rush — tell me a little about how your day has been.`;
 else if(/(sad|lonely|tired|stressed|anxious|hard|bad)/.test(t)) reply=traits.includes('caring')||traits.includes('gentle')?`That sounds heavy. You don’t have to carry it neatly or explain everything. What would feel supportive for you in this moment?`:`I’m listening. We can stay with the feeling for a moment or find one small thing that might make the next minute easier.`;
 else if(/(book|music|art|photo|photograph|camera|movie|game|travel)/.test(t)) reply=traits.includes('creative')||traits.includes('adventurous')?`That has my curiosity. What drew you to it first — the feeling, the story, or a detail you kept noticing?`:`I’d enjoy hearing more. What was the part that stayed with you after it was over?`;
 else if(/\?$/.test(text.trim())) reply=c.conversation==='Reserved'?`A thoughtful question. I’d answer that with care: what matters most to you about it?`:`I like where your question is going. There isn’t one perfect answer — what does your first instinct say?`;
 else reply=traits.includes('witty')||traits.includes('humorous')?`I’m with you. That sounds worth a small detour — give me one detail, and I’ll meet you there.`:c.conversation==='Playful'||c.conversation==='Expressive'?`That sounds meaningful. Tell me the part you’d most want someone else to understand.`:`I’m listening. Take your time — I’d like to understand the detail that matters most to you.`;

 const backstory=(c.backstory||'').trim();
 if(backstory){
  const topics=['book','music','art','photo','photograph','camera','travel','cook','garden','dance','writing','poetry','film','movie','game','hike','nature'];
  const matched=topics.find(topic=>t.includes(topic)&&backstory.toLowerCase().includes(topic));
  if(matched){
   const detail=backstory.replace(/\s+/g,' ').replace(/^(A |An |The )/i,'').slice(0,110);
   reply += ` That reminds me of my own ${detail.toLowerCase()}.`;
  }
 }

 const notes=(c.customNotes||'').trim().replace(/\s+/g,' ');
 if(notes){
  const n=notes.toLowerCase();
  if(/\b(brief|short|concise)\b/.test(n)&&reply.length>150) reply=reply.split(/(?<=[.!?])\s/).slice(0,2).join(' ');
  if(/\b(no questions|don’t ask questions|dont ask questions)\b/.test(n)) reply=reply.replace(/\s[^.!?]*\?[^.]*(?=\.?$)/,'');
  if(/\b(playful|funny|witty|humorous)\b/.test(n)&&!traits.includes('witty')&&!traits.includes('humorous')) reply=reply.replace(/I’m listening\./,'I’m listening — with a little grin.');
  if(/\b(calm|gentle|kind|soft)\b/.test(n)&&c.pace!=='Gentle') reply+=` Let’s keep this gentle.`;
 }

 if(c.pace==='Slow burn'||c.pace==='Gentle') reply+=` We can take this at an easy pace.`;
 return reply;
}

$$('.nav-item').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$('#companionList').addEventListener('click',e=>{const b=e.target.closest('[data-companion]');if(!b)return;activeName=b.dataset.companion;updateCharacter();switchView('chat');toast(`Now chatting with ${activeName}`)});
$('#addCompanion').onclick=()=>switchView('create');
$('#newChat').onclick=()=>{const m=$('#messages');m.innerHTML=`<div class="day-divider"><span>New moment · just now</span></div><div class="message-row companion-message"><img class="message-avatar" src="${activeCompanion().image}" alt=""><div><div class="bubble">A fresh start. What would you like to talk about? <span class="message-time">Now</span></div></div></div>`;toast('Started a fresh conversation')};
$('#chatForm').onsubmit=e=>{e.preventDefault();const input=$('#chatInput');const text=input.value.trim();if(!text)return;const c=activeCompanion();const msgs=$('#messages');msgs.insertAdjacentHTML('beforeend',`<div class="message-row user-message"><div class="bubble">${escapeHTML(text)}</div><span class="message-time">Now <span class="read-check">✓✓</span></span></div><div class="message-row companion-message typing"><img class="message-avatar" src="${escapeHTML(c.image)}" alt=""><div><div class="bubble ellipsis">•••</div></div></div>`);chatHistory.push({role:'user',content:text});input.value='';msgs.scrollTop=msgs.scrollHeight;setTimeout(()=>{const typing=$('.typing');if(typing)typing.remove();const reply=generateLocalReply(c,text);chatHistory.push({role:'assistant',content:reply});msgs.insertAdjacentHTML('beforeend',`<div class="message-row companion-message"><img class="message-avatar" src="${escapeHTML(c.image)}" alt=""><div><div class="bubble">${escapeHTML(reply)} <span class="message-time">Now</span></div></div></div>`);msgs.scrollTop=msgs.scrollHeight},850)};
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
$('#attachButton').onclick=()=>{switchView('studio');setTimeout(()=>$('#photoUpload')?.click(),100)};
$('#imageButton').onclick=()=>switchView('studio');
$('#safetyButton').onclick=showSafety;
$('#memoryEdit').onclick=()=>openModal(`<h2>Edit recent memory</h2><textarea id="memoryEditArea" class="text-input" rows="5">You said rainy days feel like the world is giving us permission to slow down.</textarea><div class="modal-actions"><button class="primary-button" id="saveMemory">Save memory</button></div>`);
$('#modalContent').addEventListener('click',e=>{if(e.target.id==='saveMemory'){closeModal();toast('Memory saved privately')}});

bindDynamicControls();
updateCharacter();renderGallery();
