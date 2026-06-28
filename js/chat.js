function getChatResponses(query, lang) {
  const q = query.toLowerCase();
  const isSQ = lang === 'sq';

  if (q.includes('cmim') || q.includes('price') || q.includes('kushton') || q.includes('cost') || q.includes('sa lek') || q.includes('how much') || q.includes('leke') || q.includes('lek')) {
    return isSQ
      ? 'Cadra kushton 1,000 lekë (≈10€) në ditë. Gazebo Premium kushton 3,000 lekë (≈30€) në ditë. Pagesa bëhet në vend kur mbërrin.'
      : 'Umbrella costs 1,000 lek (≈10€) per day. Premium Gazebo costs 3,000 lek (≈30€) per day. Payment is made on arrival.';
  }

  if (q.includes('rezerv') || q.includes('book') || q.includes('vend') || q.includes('spot') || q.includes('si te') || q.includes('how to') || q.includes('porosit')) {
    return isSQ
      ? 'Për të rezervuar, shko te seksioni "Rezervo" në krye të faqes. Zgjidh datën, llojin (cadër ose gazebo), kliko mbi një vend të lirë, plotëso emrin dhe telefonin, pastaj kliko "Konfirmo rezervimin".'
      : 'To book, go to the "Book" section at the top. Choose a date, type (umbrella or gazebo), click a free spot, fill in your name and phone, then click "Confirm booking".';
  }

  if (q.includes('vendndodh') || q.includes('location') || q.includes('ku ndodheni') || q.includes('where are') || q.includes('adres') || q.includes('address') || q.includes('si vij') || q.includes('how to get')) {
    return isSQ
      ? 'Ndodhemi tek Shkëmbi i Kavajës, Durrës, Shqipëri. Hapur çdo ditë nga 09:00 deri në 24:00 gjatë sezonit veror.'
      : 'We are located at Shkëmbi i Kavajës, Durrës, Albania. Open daily from 09:00 to 24:00 during the summer season.';
  }

  if (q.includes('kontakt') || q.includes('contact') || q.includes('telefon') || q.includes('phone') || q.includes('email') || q.includes('numër') || q.includes('number') || q.includes('whatsapp')) {
    return isSQ
      ? 'Na kontaktoni në +355 69 425 8630 ose info@beachtent.al. Gjithashtu na gjeni në Instagram @sassobeach.'
      : 'Contact us at +355 69 425 8630 or info@beachtent.al. Also find us on Instagram @sassobeach.';
  }

  if (q.includes('cad') || q.includes('umbrella') || q.includes('ombrell') || q.includes('çad') || q.includes('gazebo')) {
    return isSQ
      ? 'Kemi 30 cadra (1,000 lekë/ditë) dhe 2 gazebo premium (3,000 lekë/ditë). Cadrat janë me dy shezlonge dhe peshqir. Gazebot kanë perde liri, krevat të madh dhe privatësi të plotë.'
      : 'We have 30 umbrellas (1,000 lek/day) and 2 premium gazebos (3,000 lek/day). Umbrellas come with two loungers and towels. Gazebos have linen curtains, a large daybed and full privacy.';
  }

  if (q.includes('perse') || q.includes('fal') || q.includes('thanks') || q.includes('mir') || q.includes('tung') || q.includes('përshënd') || q.includes('hello') || q.includes('hi') || q.includes('pershendetje')) {
    return isSQ
      ? 'Përshëndetje! Si mund të të ndihmoj? Mund të pyesësh për çmimet, rezervimin, lokacionin ose kontaktin.'
      : 'Hello! How can I help you? You can ask about prices, booking, location or contact.';
  }

  return isSQ
    ? 'Më vjen keq, nuk e kuptova pyetjen. Provo të pyesësh për: "çmimet", "rezervim", "lokacioni", "kontakt" ose "cadra".'
    : 'Sorry, I didn\'t understand. Try asking about: "prices", "booking", "location", "contact" or "umbrella".';
}

function initChat() {
  const container = document.createElement('div');
  container.id = 'chatWidget';
  container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;font-family:Inter,sans-serif;';

  container.innerHTML = `
    <div id="chatBtn" style="width:56px;height:56px;border-radius:50%;background:#0ea5e9;color:#fff;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:1.5rem;box-shadow:0 4px 16px rgba(14,165,233,0.3);transition:transform 0.2s;margin-left:auto;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
      💬
    </div>
    <div id="chatPanel" style="display:none;position:absolute;bottom:68px;right:0;width:360px;max-width:calc(100vw - 48px);background:#fff;border-radius:20px;box-shadow:0 12px 48px rgba(0,0,0,0.12);overflow:hidden;border:1px solid #e2e8f0;">
      <div style="background:#0ea5e9;color:#fff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">
        <span style="font-weight:600;font-size:0.95rem;" data-i18n="chat_title">Asistent AI</span>
        <button onclick="toggleChat()" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer;">×</button>
      </div>
      <div id="chatMessages" style="height:320px;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:8px;"></div>
      <div style="border-top:1px solid #e2e8f0;padding:12px 16px;display:flex;gap:8px;">
        <input id="chatInput" type="text" placeholder="Shkruaj pyetjen tënde..." data-i18n-placeholder="chat_placeholder" style="flex:1;padding:10px 14px;border:1.5px solid #e2e8f0;border-radius:40px;font-size:0.85rem;outline:none;font-family:inherit;">
        <button onclick="sendChat()" style="width:40px;height:40px;border-radius:50%;background:#0ea5e9;color:#fff;border:none;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;">➤</button>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  document.getElementById('chatBtn').addEventListener('click', toggleChat);
  document.getElementById('chatInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') sendChat();
  });

  setTimeout(() => {
    addChatMessage(t('chat_welcome'), 'bot');
  }, 500);
}

function toggleChat() {
  const panel = document.getElementById('chatPanel');
  const btn = document.getElementById('chatBtn');
  const isOpen = panel.style.display !== 'none';
  panel.style.display = isOpen ? 'none' : 'block';
  btn.textContent = isOpen ? '💬' : '✕';
  if (!isOpen) {
    setTimeout(() => {
      applyTranslations();
      const input = document.getElementById('chatInput');
      if (input) input.placeholder = t('chat_placeholder');
    }, 50);
  }
}

function addChatMessage(text, sender) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.style.cssText = `max-width:80%;padding:10px 16px;border-radius:16px;font-size:0.85rem;line-height:1.5;word-wrap:break-word;align-self:${sender === 'bot' ? 'flex-start' : 'flex-end'};background:${sender === 'bot' ? '#f1f5f9' : '#0ea5e9'};color:${sender === 'bot' ? '#1e293b' : '#fff'};`;
  div.textContent = text;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function sendChat() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  addChatMessage(text, 'user');
  input.value = '';

  const lang = typeof currentLang !== 'undefined' ? currentLang : 'sq';
  const response = getChatResponses(text, lang);

  setTimeout(() => {
    addChatMessage(response, 'bot');
  }, 400 + Math.random() * 600);
}
