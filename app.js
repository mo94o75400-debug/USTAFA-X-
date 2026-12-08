const DB_KEY='mustafa-x-db-v1';
const ONE_WEEK=7*24*60*60*1000;
const starter={photo:'',selected:null,theme:{accent:'#18dcb5',wallpaper:'stars',font:'system'},contacts:[{id:'mustafa',name:'Mustafa',letter:'م',status:'مالك التطبيق',messages:[{text:'أهلاً بك! أنا مصطفى. يسعدني التواصل معك.',sent:false,expiresAt:Date.now()+ONE_WEEK,time:'الآن'}]}],requests:[],messages:[]};
let db;try{db=JSON.parse(localStorage.getItem(DB_KEY))||starter}catch{db=starter}
if(!db.theme)db.theme={accent:'#18dcb5',wallpaper:'stars',font:'system'};

const qs=(s)=>document.querySelector(s);
const welcome=qs('#welcome'),app=qs('#app'),empty=qs('#emptyState'),chat=qs('#activeChat'),list=qs('#contactList'),search=qs('#search'),messages=qs('#messages');

function save(){localStorage.setItem(DB_KEY,JSON.stringify(db));}
function cleanExpired(){db.contacts.forEach(c=>c.messages=c.messages.filter(m=>m.expiresAt>Date.now()));save();}
function applyTheme(){document.documentElement.style.setProperty('--accent',db.theme.accent);document.body.dataset.wallpaper=db.theme.wallpaper;document.body.dataset.font=db.theme.font;if(db.photo)qs('#ownerPhoto').src=db.photo;}
function currentTime(){return new Intl.DateTimeFormat('ar',{hour:'2-digit',minute:'2-digit'}).format(new Date());}

function renderContacts(){
 const term=search.value.trim().toLowerCase();list.replaceChildren();
 db.contacts.filter(c=>c.name.toLowerCase().includes(term)).forEach(c=>{
  const b=document.createElement('button');b.className='contact'+(db.selected===c.id?' selected':'');b.type='button';
  b.innerHTML=`<span class="avatar" style="--avatar-color:${c.id==='mustafa'?db.theme.accent:'#7354a8'}">${c.letter}</span><span class="contact-details"><strong>${escapeHtml(c.name)}</strong><small>${escapeHtml(c.messages.at(-1)?.text||'ابدأ المحادثة')}</small></span>`;
  b.onclick=()=>openChat(c.id);list.append(b);
 });
}
function escapeHtml(value){const d=document.createElement('div');d.textContent=value;return d.innerHTML;}
function openChat(id){db.selected=id;const c=db.contacts.find(x=>x.id===id);if(!c)return;empty.hidden=true;chat.hidden=false;qs('#chatAvatar').textContent=c.letter;qs('#chatName').textContent=c.name;qs('#chatStatus').textContent=c.status;renderContacts();renderMessages();}
function renderMessages(){const c=db.contacts.find(x=>x.id===db.selected);if(!c)return;cleanExpired();messages.replaceChildren();c.messages.forEach(m=>{const row=document.createElement('div');row.className='message-row '+(m.sent?'sent':'received');const b=document.createElement('div');b.className='bubble';b.innerHTML=`<span>${escapeHtml(m.text)}</span><small>${m.time} · ٧ أيام</small>`;row.append(b);messages.append(row)});messages.scrollTop=messages.scrollHeight}

qs('#startButton').onclick=()=>{welcome.hidden=true;app.hidden=false;applyTheme();renderContacts();};
qs('#photoInput').onchange=(e)=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{db.photo=reader.result;save();applyTheme();};reader.readAsDataURL(file);};
search.oninput=renderContacts;
qs('#messageForm').onsubmit=(e)=>{e.preventDefault();const input=qs('#messageInput'),text=input.value.trim(),c=db.contacts.find(x=>x.id===db.selected);if(!text||!c)return;c.messages.push({text,sent:true,expiresAt:Date.now()+ONE_WEEK,time:currentTime()});save();input.value='';renderMessages();renderContacts();};
qs('#backButton').onclick=()=>{chat.hidden=true;empty.hidden=false;db.selected=null;save();renderContacts();};

qs('#requestAccess').onclick=()=>{
 const name=prompt('اسمك الكامل:');const phone=prompt('رقم هاتفك (اختياري وبموافقتك):');if(!name?.trim())return;
 const request={id:'req-'+Date.now(),name:name.trim(),phone:(phone||'لم يحدد').trim(),time:currentTime(),approved:false};db.requests.unshift(request);save();alert('تم إرسال طلبك إلى لوحة إدارة مصطفى. لن تظهر محادثتك حتى الموافقة عليه.');renderRequests();
};

function renderRequests(){const box=qs('#requestList');box.replaceChildren();if(!db.requests.length){box.innerHTML='<p class="empty-request">لا توجد طلبات حاليًا.</p>';return}db.requests.forEach(r=>{const item=document.createElement('div');item.className='request-item';item.innerHTML=`<div><strong>${escapeHtml(r.name)}</strong><small>${escapeHtml(r.phone)} · ${r.time}</small></div>`;const action=document.createElement('button');action.textContent=r.approved?'مقبول':'قبول';action.disabled=r.approved;action.onclick=()=>{r.approved=true;db.contacts.push({id:r.id,name:r.name,letter:[...r.name][0],status:'طلب مقبول',messages:[]});save();renderRequests();renderContacts();};item.append(action);box.append(item)});}
qs('#adminButton').onclick=()=>{renderRequests();qs('#adminDialog').showModal();};
qs('#themeButton').onclick=()=>{qs('#accentInput').value=db.theme.accent;qs('#wallpaperInput').value=db.theme.wallpaper;qs('#fontInput').value=db.theme.font;qs('#themeDialog').showModal();};
qs('#themeDialog').addEventListener('close',()=>{if(qs('#themeDialog').returnValue==='save'){db.theme={accent:qs('#accentInput').value,wallpaper:qs('#wallpaperInput').value,font:qs('#fontInput').value};save();applyTheme();renderContacts();}});

applyTheme();cleanExpired();renderContacts();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
