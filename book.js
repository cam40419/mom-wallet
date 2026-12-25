(() => {
  const album = $("album"),
    editor = $("editor"),
    pages = $("pages"),
    gift = $("gift");
  let entries = [],
    editing = null,
    images = [],
    page = 0;
  const dateOK = (d) =>
    typeof d === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  const eligible = () => COUPONS.filter((c) => used[c.id]);
  const node = (tag, text) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const error =
    "Couldn't sync. Check your connection and reopen the scrapbook before retrying.";
  async function database(items) {
    if (items) await window.family.commit(items[0], editing?.updated);
    entries = (await window.family.readEntries()).sort(
      (a, b) => b.date.localeCompare(a.date) || b.updated - a.updated,
    );
  }
  function paging() {
    page = Math.max(
      0,
      Math.min(
        entries.length - 1,
        Math.round(pages.scrollLeft / (pages.clientWidth || 1)),
      ),
    );
    $("pageNumber").textContent = page + 1 + " / " + entries.length;
    $("backPage").disabled = page === 0;
    $("forwardPage").disabled = page >= entries.length - 1;
  }
  pages.onscroll = paging;
  $("backPage").onclick = () => (pages.scrollLeft -= pages.clientWidth);
  $("forwardPage").onclick = () => (pages.scrollLeft += pages.clientWidth);
  function render(id) {
    $("albumLogin").hidden = true;
    $("account").hidden = false;
    pages.replaceChildren();
    $("paging").hidden = entries.length < 2;
    $("newMemory").hidden = !eligible().length;
    $("intro").hidden = entries.length > 0;
    for (const m of entries) {
      const c = COUPONS.find((c) => c.id === m.gift),
        s = node("section"),
        title = node("h3"),
        photos = node("div");
      title.style.color = c.ink;
      title.innerHTML = illustration(c.id);
      title.append(c.name);
      photos.className = "photos";
      for (const src of m.photos) {
        const b = node("button"),
          img = node("img");
        img.src = src;
        img.alt = "Open " + c.name + " photo";
        b.append(img);
        b.onclick = () => {
          const box = $("lightbox");
          box.querySelector("img").src = src;
          box.querySelector("a").href = src;
          box.showModal();
        };
        photos.append(b);
      }
      const note = node("p", m.caption),
        edit = node("button", "Edit memory");
      note.className = "note";
      edit.onclick = () => compose(m.gift, m);
      s.append(title, node("time", prettyDate(m.date)), photos, note, edit);
      pages.append(s);
    }
    pages.scrollLeft =
      Math.max(
        0,
        entries.findIndex((m) => m.id === id),
      ) * pages.clientWidth;
    paging();
  }
  async function openAlbum(id) {
    $("albumError").textContent = "";
    $("albumLogin").hidden = !!window.family;
    $("account").hidden = !window.family;
    pages.replaceChildren();
    $("intro").hidden = false;
    $("paging").hidden = $("newMemory").hidden = true;

    if (!window.family) return;
    try {
      await database();
      render(id);
    } catch {
      $("albumError").textContent = error;
    }
  }
  function previews() {
    $("previews").replaceChildren();
    images.forEach((src, i) => {
      const b = node("button", "Remove"),
        img = node("img");
      b.type = "button";
      img.src = src;
      img.alt = "Photo " + (i + 1);
      b.prepend(img);
      b.onclick = () => {
        images.splice(i, 1);
        previews();
      };
      $("previews").append(b);
    });
  }
  function setDate() {
    const d = used[gift.value];
    $("when").value = dateOK(d) ? d : localDay();
  }
  gift.onchange = setDate;
  function compose(key, m = null) {
    editing = m;
    images = m ? [...m.photos] : [];
    previews();
    $("editTitle").textContent = m ? "Edit memory" : "Add a memory";
    $("editError").textContent = "";
    $("removeMemory").hidden = !m;
    gift.replaceChildren(
      ...COUPONS.filter((c) => used[c.id] || c.id === key).map(
        (c) => new Option(c.name, c.id),
      ),
    );
    if (key) gift.value = key;
    setDate();
    if (m) $("when").value = m.date;
    $("caption").value = m?.caption || "";
    editor.showModal();
  }
  $("albumLogin").onclick = () => $("login").showModal();

  const walletTitle = document.title;
  let savedCard = 0;
  function showAlbum() {
    if (!album.hidden) return;
    savedCard = active;
    if (location.hash !== "#scrapbook")
      history.pushState({ fromWallet: true }, "", "#scrapbook");
    $("wallet").hidden = true;
    album.hidden = false;
    document.title = "Scrapbook | " + walletTitle;
    window.scrollTo(0, 0);
    album.querySelector("h1").focus({ preventScroll: true });
  }
  function route() {
    if (location.hash === "#scrapbook") {
      showAlbum();
      openAlbum();
    } else if (!album.hidden) {
      album.hidden = true;
      $("wallet").hidden = false;
      document.title = walletTitle;
      go(savedCard, false);
      $("scrapbook").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  $("returnWallet").onclick = () => {
    if (history.state?.fromWallet) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      route();
    }
  };
  $("scrapbook").onclick = () => {
    showAlbum();
    openAlbum();
  };
  window.addEventListener("popstate", route);
  route();
  $("newMemory").onclick = () => compose();
  $("memoryAction").onclick = () =>
    window.family ? compose(COUPONS[active].id) : $("login").showModal();
  async function photo(file) {
    const bitmap = await createImageBitmap(file),
      canvas = node("canvas");
    const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    for (let q = 0.86; q > 0.1; q -= 0.1) {
      const src = canvas.toDataURL("image/jpeg", q);
      if (src.length < 800000) return src;
    }
    throw Error("Large photo");
  }
  $("uploads").onchange = async (e) => {
    const dest = images,
      files = [...e.target.files];
    e.target.value = "";
    $("editError").textContent = "";
    $("storeMemory").disabled = e.target.disabled = true;
    if (dest.length + files.length > 10) {
      $("editError").textContent = "Up to 10 photos per memory.";
      $("storeMemory").disabled = e.target.disabled = false;
      return;
    }
    try {
      for (const file of files) dest.push(await photo(file));
    } catch {
      $("editError").textContent =
        "One photo couldn’t be opened. Try a JPEG or PNG.";
    } finally {
      previews();
      $("storeMemory").disabled = e.target.disabled = false;
    }
  };
  $("memoryForm").onsubmit = async (e) => {
    e.preventDefault();
    const caption = $("caption").value.trim();
    if (!images.length && !caption) {
      $("editError").textContent = "Add a photo or write a caption.";
      return;
    }
    const m = {
      id: editing?.id || crypto.randomUUID(),
      updated: Date.now(),
      gift: gift.value,
      date: $("when").value,
      caption,
      photos: images,
    };
    $("storeMemory").disabled = true;
    try {
      await database([m]);
      editor.close();
      showAlbum();
      render(m.id);
    } catch {
      $("editError").textContent = error;
    } finally {
      $("storeMemory").disabled = false;
    }
  };
  $("removeMemory").onclick = async () => {
    if (!confirm("Delete this memory and its photos for both of you?")) return;
    try {
      await database([{ id: editing.id, deleted: true }]);
      editor.close();
      render();
    } catch {
      $("editError").textContent = error;
    }
  };
  $("backup").onclick = async () => {
    try {
      await database();
      const a = node("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({ entries, used })], {
          type: "application/json",
        }),
      );
      a.download = "scrapbook-" + localDay() + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch {
      $("albumError").textContent = error;
    }
  };
})();
