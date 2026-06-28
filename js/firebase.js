const SERVER_URL = 'http://localhost:3000';

let firebaseReady = false;
let firebaseDb = null;
let eventSource = null;
let initCallbacks = [];
let pendingBookings = [];

function initFirebase(cb) {
  if (cb) initCallbacks.push(cb);
  if (firebaseReady) { if (cb) cb(true); return; }
  fetch(SERVER_URL + '/api/bookings', { method: 'HEAD' })
    .then(r => {
      if (r.ok) {
        firebaseReady = true;
        console.log('Server: gati!');
        flushPending();
        initCallbacks.forEach(c => c(true));
        initCallbacks = [];
      }
    })
    .catch(() => {
      console.log('Server: nuk u gjet. Përdoret localStorage.');
      initCallbacks.forEach(c => c(false));
      initCallbacks = [];
    });
}

function flushPending() {
  if (!firebaseReady || pendingBookings.length === 0) return;
  const copy = [...pendingBookings];
  pendingBookings = [];
  copy.forEach(b => {
    fetch(SERVER_URL + '/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(b)
    }).catch(() => pendingBookings.push(b));
  });
}

function saveBookingToFirebase(booking) {
  if (!firebaseReady) {
    pendingBookings.push(booking);
    return Promise.resolve();
  }
  return fetch(SERVER_URL + '/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(booking)
  }).catch(() => { pendingBookings.push(booking); });
}

function removeBookingFromFirebase(id) {
  if (!firebaseReady) return Promise.resolve();
  return fetch(SERVER_URL + '/api/bookings/' + id, { method: 'DELETE' })
    .catch(() => {});
}

function listenBookings(callback) {
  if (!firebaseReady) {
    callback(getLocalBookings());
    return;
  }
  if (eventSource) eventSource.close();
  eventSource = new EventSource(SERVER_URL + '/api/events');
  eventSource.onmessage = e => {
    try {
      const serverList = JSON.parse(e.data);
      // Keep local bookings that haven't reached the server yet
      const local = getLocalBookings();
      const merged = [...serverList];
      local.forEach(lb => {
        if (!merged.find(b => b.id === lb.id)) merged.push(lb);
      });
      localStorage.setItem('bt_bookings', JSON.stringify(merged));
      callback(merged);
    } catch(err) {}
  };
  eventSource.onerror = () => {
    setInterval(() => callback(getLocalBookings()), 5000);
  };
}

function getLocalBookings() {
  try { return JSON.parse(localStorage.getItem('bt_bookings')) || []; } catch(e) { return []; }
}

function isFirebaseConfigured() {
  return firebaseReady;
}
