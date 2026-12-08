const starterContacts = [
  { id: 'sara', name: 'سارة', letter: 'س', color: '#b784c7', status: 'متصلة الآن', messages: [{ text: 'أهلًا! كيف حالك؟', sent: false, time: '١٠:٣٠' }] },
  { id: 'ahmed', name: 'أحمد', letter: 'أ', color: '#4d9d8a', status: 'آخر ظهور اليوم', messages: [{ text: 'نشوفك بكرة إن شاء الله', sent: false, time: '٩:١٥' }] },
  { id: 'family', name: 'العائلة', letter: 'ع', color: '#d58a55', status: '٣ أعضاء', messages: [{ text: 'صباح الخير جميعًا ☀️', sent: false, time: '٨:٤٢' }] },
  { id: 'noor', name: 'نور', letter: 'ن', color: '#668cc2', status: 'آخر ظهور أمس', messages: [] },
  { id: 'youssef', name: 'يوسف', letter: 'ي', color: '#a27b54', status: 'متصل الآن', messages: [] }
];

const storageKey = 'wattsabi-demo-state-v1';
let contacts;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  contacts = Array.isArray(saved) ? saved : starterContacts;
} catch {
  contacts = starterContacts;
}
let selectedId = null;

const list = document.querySelector('#contactList');
const search = document.querySelector('#search');
const emptyState = document.querySelector('#emptyState');
const activeChat = document.querySelector('#activeChat');
const messagesEl = document.querySelector('#messages');
const form = document.querySelector('#messageForm');
const input = document.querySelector('#messageInput');

function save() {
  localStorage.setItem(storageKey, JSON.stringify(contacts));
}
function selectedContact() {
  return contacts.find(contact => contact.id === selectedId);
}
function lastMessage(contact) {
  return contact.messages.at(-1)?.text || 'ابدأ محادثة جديدة';
}
function renderContacts() {
  const term = search.value.trim().toLocaleLowerCase('ar');
  const shown = contacts.filter(contact => contact.name.toLocaleLowerCase('ar').includes(term));
  list.replaceChildren();
  if (!shown.length) {
    const message = document.createElement('p');
    message.className = 'no-results';
    message.textContent = 'لا توجد نتائج.';
    list.append(message);
    return;
  }
  shown.forEach(contact => {
    const button = document.createElement('button');
    button.className = `contact${contact.id === selectedId ? ' selected' : ''}`;
    button.type = 'button';
    button.setAttribute('aria-label', `افتح محادثة ${contact.name}`);
    const avatar = document.createElement('span');
    avatar.className = 'avatar'; avatar.style.backgroundColor = contact.color; avatar.textContent = contact.letter;
    const details = document.createElement('span'); details.className = 'contact-details';
    const name = document.createElement('strong'); name.textContent = contact.name;
    const preview = document.createElement('small'); preview.textContent = lastMessage(contact);
    details.append(name, preview);
    const time = document.createElement('small'); time.className = 'contact-time'; time.textContent = contact.messages.at(-1)?.time || '';
    button.append(avatar, details, time);
    button.addEventListener('click', () => openChat(contact.id));
    list.append(button);
  });
}
function renderMessages() {
  const contact = selectedContact();
  if (!contact) return;
  messagesEl.replaceChildren();
  contact.messages.forEach(message => {
    const row = document.createElement('div'); row.className = `message-row ${message.sent ? 'sent' : 'received'}`;
    const bubble = document.createElement('div'); bubble.className = 'bubble';
    const text = document.createElement('span'); text.textContent = message.text;
    const time = document.createElement('small'); time.textContent = `${message.time}${message.sent ? '  ✓✓' : ''}`;
    bubble.append(text, time); row.append(bubble); messagesEl.append(row);
  });
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
function openChat(id) {
  selectedId = id;
  const contact = selectedContact();
  if (!contact) return;
  emptyState.hidden = true;
  activeChat.hidden = false;
  document.querySelector('#chatAvatar').textContent = contact.letter;
  document.querySelector('#chatAvatar').style.backgroundColor = contact.color;
  document.querySelector('#chatName').textContent = contact.name;
  document.querySelector('#chatStatus').textContent = contact.status;
  renderContacts(); renderMessages(); input.focus();
}
function currentTime() {
  return new Intl.DateTimeFormat('ar', { hour: '2-digit', minute: '2-digit' }).format(new Date());
}
search.addEventListener('input', renderContacts);
form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  const contact = selectedContact();
  if (!text || !contact) return;
  contact.messages.push({ text, sent: true, time: currentTime() });
  save(); input.value = ''; renderMessages(); renderContacts(); input.focus();
});
document.querySelector('#newChat').addEventListener('click', () => {
  const name = prompt('اكتب اسم الشخص:');
  if (!name?.trim()) return;
  const cleanName = name.trim();
  const id = `contact-${Date.now()}`;
  contacts.unshift({ id, name: cleanName, letter: [...cleanName][0], color: '#218c7a', status: 'محادثة جديدة', messages: [] });
  save(); renderContacts(); openChat(id);
});
document.querySelector('#clearChat').addEventListener('click', () => {
  const contact = selectedContact();
  if (!contact || !confirm(`هل تريد مسح محادثة ${contact.name}؟`)) return;
  contact.messages = []; save(); renderMessages(); renderContacts();
});
renderContacts();
