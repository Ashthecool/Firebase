import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, orderBy, query, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ── PASTE YOUR FIREBASE CONFIG HERE ──────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyA-uQ601br-BL29TLrw5lNHTieAMeuHj1s",
  authDomain: "quote-138d1.firebaseapp.com",
  databaseURL: "https://quote-138d1-default-rtdb.firebaseio.com",
  projectId: "quote-138d1",
  storageBucket: "quote-138d1.firebasestorage.app",
  messagingSenderId: "134287742651",
  appId: "1:134287742651:web:f3f49c6c02c0fa02187b9e",
  measurementId: "G-7VW5X8WVL2"
};
// ─────────────────────────────────────────────────────────────────────────

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);
const col = collection(db, "quotes");

const grid   = document.getElementById("quotesGrid");
const status = document.getElementById("status");
const btn    = document.getElementById("submitBtn");

function escHtml(s) {
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

export async function addQuote() {
  const quote  = document.getElementById("quoteInput").value.trim();
  const source = document.getElementById("sourceInput").value.trim();
  if (!quote) { status.textContent = "Please enter a quote."; return; }

  btn.disabled = true;
  status.textContent = "Saving…";
  try {
    await addDoc(col, { quote, source, createdAt: serverTimestamp() });
    document.getElementById("quoteInput").value  = "";
    document.getElementById("sourceInput").value = "";
    status.textContent = "Saved!";
    setTimeout(() => status.textContent = "", 2000);
  } catch (e) {
    status.textContent = "Error: " + e.message;
  }
  btn.disabled = false;
}

window.addQuote = addQuote;

const q = query(col, orderBy("createdAt", "desc"));
onSnapshot(q, snap => {
  if (snap.empty) {
    grid.innerHTML = '<p class="empty">No quotes yet. Add one above.</p>';
    return;
  }
  grid.innerHTML = snap.docs.map(doc => {
    const d    = doc.data();
    const ts   = d.createdAt?.toDate();
    const time = ts ? ts.toLocaleString() : "just now";
    return `
      <div class="quote-card">
        <p class="quote-text">${escHtml(d.quote)}</p>
        ${d.source ? `<p class="quote-source">— ${escHtml(d.source)}</p>` : ""}
        <p class="quote-time">${time}</p>
      </div>`;
  }).join("");
});
