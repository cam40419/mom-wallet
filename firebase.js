import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDocFromServer,
  onSnapshot,
  runTransaction,
  setDoc,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyBcquMIlRf_Prv2UUYPXcCu73L9E81ZMck",
  authDomain: "mom-wallet-b3a44.firebaseapp.com",
  projectId: "mom-wallet-b3a44",
  storageBucket: "mom-wallet-b3a44.firebasestorage.app",
  messagingSenderId: "988949430424",
  appId: "1:988949430424:web:4716af8397c4bd6ad8d0ed",
});
const auth = getAuth(app),
  db = getFirestore(app);
const gifts = collection(db, "walletGifts"),
  memories = collection(db, "walletMemories");
let stop = () => {},
  generation = 0;
async function readEntries() {
  const list = await getDocs(memories);
  return Promise.all(
    list.docs.map(async (d) => {
      const photos = await getDocs(collection(d.ref, "photos"));
      return {
        ...d.data(),
        id: d.id,
        photos: photos.docs.map((p) => p.data().src),
      };
    }),
  );
}
async function commit(m, version) {
  const ref = doc(memories, m.id);
  await runTransaction(db, async (tx) => {
    const old = (await tx.get(ref)).data();
    if (old?.updated !== version) throw new Error("Changed by another editor");
    const n = m.deleted ? 0 : m.photos.length;
    if (n > 10) throw new Error("Photo limit");
    for (let i = 0; i < Math.max(n, old?.count || 0); i++) {
      const p = doc(ref, "photos", String(i));
      if (i < n) tx.set(p, { src: m.photos[i] });
      else tx.delete(p);
    }
    if (m.deleted) tx.delete(ref);
    else
      tx.set(ref, {
        gift: m.gift,
        date: m.date,
        caption: m.caption,
        updated: m.updated,
        count: n,
      });
  });
}
const $ = (id) => document.getElementById(id);
$("loginForm").onsubmit = async (e) => {
  e.preventDefault();
  $("submitLogin").disabled = true;
  $("loginError").textContent = "Signing in…";
  try {
    await signInWithEmailAndPassword(
      auth,
      $("email").value.trim(),
      $("password").value,
    );
    $("password").value = "";
  } catch {
    $("submitLogin").disabled = false;
    $("loginError").textContent =
      "Couldn’t sign in. Check your email, password and connection.";
  }
};

const panel = $("private");
function lock() {
  panel.hidden = true;
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  $("login").hidden = false;
  window.family = null;
}
async function logout() {
  lock();
  ++generation;
  stop();
  try {
    await signOut(auth);
    location.reload();
  } catch {
    $("loginError").textContent = "Sign out failed. Please retry.";
    $("switchUser").hidden = false;
  }
}
$("switchUser").onclick = logout;
function loadScript(name) {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = "./" + name + ".js?v=8";
    el.onload = resolve;
    el.onerror = reject;
    document.head.append(el);
  });
}
window.addEventListener("pagehide", () => {
  panel.hidden = true;
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
onAuthStateChanged(auth, async (user) => {
  const token = ++generation;
  stop();
  lock();
  if (panel.childElementCount) {
    location.reload();
    return;
  }
  $("submitLogin").disabled = !!user;
  if (!user) {
    $("loginError").textContent = "";
    return;
  }
  $("loginError").textContent = "Checking access?";
  function failed() {
    if (token !== generation) return;
    ++generation;
    stop();
    lock();
    $("loginError").textContent =
      "This account cannot open this wallet. Check your connection or switch accounts.";
    $("switchUser").hidden = false;
  }
  try {
    const member = await getDocFromServer(doc(db, "walletMembers", user.uid));
    if (!member.exists()) throw Error("Missing membership");
    await getDocFromServer(doc(gifts, "taco"));
    if (token !== generation) return;

    panel.append($("views").content.cloneNode(true));
    $("logout").onclick = $("walletLogout").onclick = logout;
    for (const script of ["coupons", "art", "wallet"]) {
      await loadScript(script);
      if (token !== generation) return;
    }
    const local = Object.entries(used).filter(
      ([id, date]) => date && COUPONS.some((c) => c.id === id),
    );
    if (local.length) {
      const existing = await getDocs(gifts);
      const missing = local.filter(
        ([id]) => !existing.docs.some((d) => d.id === id),
      );
      if (
        missing.length &&
        confirm("Add locally redeemed gifts to your shared wallet?")
      ) {
        await runTransaction(db, async (tx) => {
          const refs = missing.map(([id]) => doc(gifts, id));
          const docs = await Promise.all(refs.map((ref) => tx.get(ref)));
          docs.forEach((d, i) => {
            if (!d.exists()) tx.set(refs[i], { date: missing[i][1] });
          });
        });
      }
    }
    if (token !== generation) return;
    const unwatch = onSnapshot(
      member.ref,
      (snapshot) => {
        if (!snapshot.exists()) failed();
      },
      failed,
    );
    const unsubscribe = onSnapshot(
      gifts,
      (snap) => {
        if (token !== generation) return;
        used = Object.fromEntries(
          snap.docs
            .filter((d) => d.data().date)
            .map((d) => [d.id, d.data().date]),
        );
        const firstSync = !window.family;
        window.family = {
          readEntries,
          commit,
          setGift: (key, date) => setDoc(doc(gifts, key), { date }),
        };
        refresh();
        if (firstSync) {
          loadScript("book")
            .then(() => {
              if (token !== generation) return;
              $("login").hidden = true;
              panel.hidden = false;
              if (!$("album").hidden) $("album").querySelector("h1").focus();
            })
            .catch(failed);
        }
      },
      failed,
    );
    stop = () => {
      unwatch();
      unsubscribe();
    };
  } catch {
    failed();
  }
});
