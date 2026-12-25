// Wallet interactions and browser-local redemption history.
const KEY = "the-mom-wallet-2026-v1";
let used = {},
  active = 0;
try {
  used = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
} catch {}
const $ = (id) => document.getElementById(id),
  deck = $("deck"),
  dots = $("dots"),
  dlg = $("confirmation");
const format = (n) => String(n).padStart(2, "0");
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(used));
  } catch {}
}
function draw() {
  deck.innerHTML = COUPONS.map(
    (c, i) => `<article style="--color:${c.color}">
 <div class="top"><span>${format(i + 1)} / ${format(COUPONS.length)}</span><span class="status"></span></div>
 <div class="art" aria-hidden="true">${c.icon}</div>
 <h2>${c.name}</h2><p>${c.desc}</p>
 <div class="stub"><button>${c.unlimited ? "Claim a hug" : "Redeem gift"}</button></div></article>`,
  ).join("");
  dots.innerHTML = COUPONS.map(
    (c, i) => `<button aria-label="View ${c.name}" data-index="${i}"></button>`,
  ).join("");
  refresh();
}
function refresh() {
  $("previous").disabled = active === 0;
  $("next").disabled = active === COUPONS.length - 1;
  COUPONS.forEach((c, i) => {
    const card = deck.children[i],
      redeemed = !c.unlimited && !!used[c.id];
    card.inert = i !== active;
    card.querySelector(".status").textContent = c.unlimited
      ? "∞ Unlimited"
      : redeemed
        ? "✓ Redeemed"
        : "One use";
    const button = card.querySelector("button");
    button.textContent = c.unlimited
      ? "Claim a hug"
      : redeemed
        ? "Undo redemption"
        : "Redeem gift";
    button.onclick = () => redeem(c);
    dots.children[i].setAttribute("aria-current", String(i === active));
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
dots.addEventListener("click", (e) => {
  const b = e.target.closest("[data-index]");
  if (b) go(+b.dataset.index);
});
deck.addEventListener("click", (e) => {
  const el = e.target.closest("[data-index]");
  if (el && +el.dataset.index !== active) go(+el.dataset.index);
});
$("previous").onclick = () => go(active - 1);
$("next").onclick = () => go(active + 1);
deck.addEventListener("keydown", (e) => {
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
      dlg.close();
      toast("Unlimited hugs, always. ♥");
    };
    $("cancel").hidden = true;
  } else if (used[c.id]) {
    $("modal-title").textContent = "Make this coupon available again?";
    $("modal-copy").textContent = "This will put the gift back in your wallet.";
    $("confirm").textContent = "Undo redemption";
    $("confirm").onclick = () => {
      delete used[c.id];
      save();
      refresh();
      dlg.close();
      toast("Coupon restored.");
    };
    $("cancel").hidden = false;
  } else {
    $("modal-title").textContent = "Redeem " + c.name + "?";
    $("modal-copy").textContent = "Show me this gift or text me to make plans.";
    $("confirm").textContent = "Mark as redeemed";
    $("confirm").onclick = () => {
      used[c.id] = true;
      save();
      refresh();
      dlg.close();
      toast("Gift redeemed!");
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
draw();
