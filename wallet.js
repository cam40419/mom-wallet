// Wallet interactions and browser-local redemption history.
const KEY = "the-mom-wallet-2026-v1";
let used = {},
  active = 0;
try {
  used = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
} catch {}
const $ = (id) => document.getElementById(id),
  deck = $("deck"),
  viewer = $("viewer"),
  galleryDialog = $("gallery"),
  collectionGrid = $("collection"),
  dlg = $("confirmation");

function localDay() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function prettyDate(d) {
  return new Date(d + "T12:00:00").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
async function record(c, date, msg) {
  $("confirm").disabled = true;
  try {
    if (window.family) await window.family.setGift(c.id, date);
    else {
      if (date) used[c.id] = date;
      else delete used[c.id];
      save();
    }
    refresh();
    dlg.close();
    toast(msg);
  } catch {
    $("modal-copy").textContent =
      "Could not save. Check your connection and try again.";
  } finally {
    $("confirm").disabled = false;
  }
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(used));
  } catch {}
}
function draw() {
  const art = (c) =>
    `<span class="picture" style="--paper:${c.color};color:${c.ink}">${illustration(c.id)}</span>`;
  collectionGrid.innerHTML = COUPONS.map(
    (c) => `<button>${art(c)}<span>${c.name}</span><small></small></button>`,
  ).join("");
  deck.innerHTML = COUPONS.map(
    (c) =>
      `<article style="background:${c.color};color:${c.ink}">${art(c)}<span class="stamp"></span><h2>${c.name}</h2><p>${c.desc}</p><button></button></article>`,
  ).join("");
  COUPONS.forEach((c, i) => {
    collectionGrid.children[i].onclick = () => {
      galleryDialog.close();
      go(i, false);
    };
    deck.children[i].querySelector("button").onclick = () => redeem(c);
  });
  $("close").onclick = () => galleryDialog.close();
  galleryDialog.onclick = (e) => {
    if (e.target === galleryDialog) galleryDialog.close();
  };
  refresh();
}
function refresh() {
  $("previous").disabled = active === 0;
  $("next").disabled = active === COUPONS.length - 1;
  $("position").textContent = active + 1 + " / " + COUPONS.length;
  COUPONS.forEach((c, i) => {
    const card = deck.children[i],
      redeemed = !c.unlimited && !!used[c.id];
    card.classList.toggle("done", redeemed);
    card.querySelector(".stamp").textContent = redeemed
      ? "Redeemed" + (used[c.id] === true ? "" : " · " + prettyDate(used[c.id]))
      : "";
    if (i === active) $("memoryAction").hidden = !used[c.id];
    card.inert = i !== active;
    collectionGrid.children[i].querySelector("small").textContent = redeemed
      ? "Redeemed"
      : "";
    card.querySelector("button").textContent = c.unlimited
      ? "Claim a hug"
      : redeemed
        ? "Undo redemption"
        : "Redeem gift";
  });
}

function go(i, smooth = true) {
  active = Math.max(0, Math.min(COUPONS.length - 1, i));
  const el = deck.children[active];
  deck.scrollTo({
    left: el.offsetLeft - deck.children[0].offsetLeft,
    behavior:
      smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "smooth"
        : "instant",
  });
  refresh();
}
let scheduled = false;
deck.addEventListener(
  "scroll",
  () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      let best = 0,
        min = Infinity;
      const origin = deck.children[0].offsetLeft;
      [...deck.children].forEach((el, i) => {
        const d = Math.abs(el.offsetLeft - origin - deck.scrollLeft);
        if (d < min) {
          min = d;
          best = i;
        }
      });
      if (best !== active) {
        active = best;
        refresh();
      }
    });
  },
  { passive: true },
);
$("previous").onclick = () => go(active - 1);
$("next").onclick = () => go(active + 1);
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    go(active + (e.key === "ArrowLeft" ? -1 : 1));
  }
});
window.addEventListener("resize", () => go(active, false));
let timer;
function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => $("toast").classList.remove("show"), 2800);
}
function redeem(c) {
  if (c.unlimited) {
    $("modal-title").textContent = "A hug is always available.";
    $("modal-copy").textContent = "Come collect it anytime.";
    $("confirm").textContent = "Love you!";
    $("confirm").onclick = () => {
      record(c, localDay(), "Unlimited hugs, always. ♥");
    };
    $("cancel").hidden = true;
  } else if (used[c.id]) {
    $("modal-title").textContent = "Make this coupon available again?";
    $("modal-copy").textContent = "This will put the gift back in your wallet.";
    $("confirm").textContent = "Undo redemption";
    $("confirm").onclick = () => {
      record(c, null, "Coupon restored.");
    };
    $("cancel").hidden = false;
  } else {
    $("modal-title").textContent = "Redeem " + c.name + "?";
    $("modal-copy").textContent = "Show me this gift or text me to make plans.";
    $("confirm").textContent = "Mark as redeemed";
    $("confirm").onclick = () => {
      record(c, localDay(), "Gift redeemed!");
    };
    $("cancel").hidden = false;
  }
  dlg.showModal();
}
$("cancel").onclick = () => dlg.close();

$("share").onclick = async () => {
  const url = location.href.split("#")[0],
    text = "Merry Christmas, Mom! Here’s your digital coupon wallet.";
  if (navigator.share) {
    try {
      await navigator.share({ title: "The Mom Wallet", text, url });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast("Wallet link copied!");
  } catch {
    prompt("Copy the link to share:", url);
  }
};
if (typeof dlg.showModal === "function") {
  draw();
  viewer.hidden = false;
  $("browse").onclick = () => galleryDialog.showModal();
  $("fallback").hidden = true;
  $("share").hidden = false;
}
