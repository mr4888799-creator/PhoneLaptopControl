let socket = null;

// ---- Connection ----
document.getElementById('connectBtn').addEventListener('click', () => {
  const addr = document.getElementById('ipInput').value.trim();
  if (!addr) return;
  connect(addr);
});

function connect(addr) {
  socket = new WebSocket(`ws://${addr}`);
  const statusEl = document.getElementById('connStatus');

  socket.onopen = () => {
    statusEl.textContent = 'Online';
    statusEl.className = 'status online';
  };
  socket.onclose = () => {
    statusEl.textContent = 'Offline';
    statusEl.className = 'status offline';
  };
  socket.onerror = () => {
    statusEl.textContent = 'Error';
    statusEl.className = 'status offline';
  };
  socket.onmessage = (event) => handleMessage(JSON.parse(event.data));
}

function send(obj) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(obj));
  } else {
    alert('Pehle phone se connect karein.');
  }
}

// ---- Incoming events from phone ----
function handleMessage(msg) {
  switch (msg.type) {
    case 'notification':
      addItem('notifList', `<b>${msg.app}</b>: ${msg.title}<div class="meta">${msg.text}</div>`);
      break;
    case 'incoming_sms':
      addItem('smsList', `<b>From ${msg.from}</b><div class="meta">${msg.body}</div>`);
      break;
    case 'sms_sent':
      addItem('smsList', `<b>To ${msg.to}</b><div class="meta">Sent ✓</div>`);
      break;
    case 'call_log':
      renderCallLog(msg.entries);
      break;
    case 'voice_result':
      addItem('voiceResult', `Recognized: <b>${msg.text}</b>`);
      break;
    case 'error':
      console.error('Phone error:', msg.message);
      break;
  }
}

function addItem(listId, html) {
  const div = document.createElement('div');
  div.className = 'item';
  div.innerHTML = html;
  const list = document.getElementById(listId);
  list.prepend(div);
}

function renderCallLog(entries) {
  const list = document.getElementById('callLogList');
  list.innerHTML = '';
  const typeNames = { 1: 'Incoming', 2: 'Outgoing', 3: 'Missed' };
  entries.forEach(e => {
    const div = document.createElement('div');
    div.className = 'item';
    const date = new Date(e.date).toLocaleString();
    div.innerHTML = `<b>${e.number}</b> — ${typeNames[e.type] || 'Unknown'}<div class="meta">${date} · ${e.duration}s</div>`;
    list.appendChild(div);
  });
}

// ---- Tabs ----
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

// ---- SMS ----
document.getElementById('smsSendBtn').addEventListener('click', () => {
  const to = document.getElementById('smsTo').value.trim();
  const body = document.getElementById('smsBody').value.trim();
  if (!to || !body) return;
  send({ type: 'send_sms', to, body });
  document.getElementById('smsBody').value = '';
});

// ---- Calls ----
document.getElementById('dialBtn').addEventListener('click', () => {
  const number = document.getElementById('dialNumber').value.trim();
  if (!number) return;
  send({ type: 'dial', number });
});
document.getElementById('callLogBtn').addEventListener('click', () => send({ type: 'get_call_log' }));
document.getElementById('answerBtn').addEventListener('click', () => send({ type: 'answer_call' }));
document.getElementById('rejectBtn').addEventListener('click', () => send({ type: 'reject_call' }));

// ---- Settings ----
document.querySelectorAll('[data-setting]').forEach(btn => {
  btn.addEventListener('click', () => send({ type: 'open_setting', setting: btn.dataset.setting }));
});

// ---- Search ----
document.getElementById('searchBtn').addEventListener('click', () => {
  const query = document.getElementById('searchQuery').value.trim();
  if (!query) return;
  send({ type: 'search', query });
});

// ---- Voice ----
document.getElementById('speakBtn').addEventListener('click', () => {
  const text = document.getElementById('speakText').value.trim();
  if (!text) return;
  send({ type: 'speak', text });
});
document.getElementById('listenBtn').addEventListener('click', () => send({ type: 'listen' }));
