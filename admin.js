(() => {
  const C = window.CLINIC;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KEY = "bookings";
  const ST = { new: "Новая", ok: "Подтверждена", done: "Пришёл", cancel: "Отмена" };

  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

  // Примеры заявок, чтобы панель не была пустой на показе
  function sample() {
    const s = C.services.map((x) => x.name);
    const rows = [
      ["Айпери Токтосунова", "0700 123 456", s[1], plus(0), "10:00", "ok"],
      ["Нурлан Абдыкадыров", "0555 987 321", s[2], plus(0), "11:30", "new"],
      ["Гулзат Мамытова", "0772 456 789", s[0], plus(0), "15:00", "done"],
      ["Бекзат Осмонов", "0501 222 333", s[3], plus(1), "09:30", "new"],
      ["Айпери Токтосунова", "0700 123 456", s[2], plus(-7), "12:00", "done"],
      ["Мээрим Сыдыкова", "0990 111 444", s[4] || s[0], plus(2), "14:00", "ok"],
      ["Эмир Жумабаев", "0703 555 666", s[0], plus(-1), "16:30", "cancel"]
    ];
    return rows.map((r, i) => ({ id: "demo" + i, created: new Date(Date.now() - i * 36e5).toISOString(), name: r[0], phone: r[1], service: r[2], date: r[3], time: r[4], status: r[5] }));
  }

  function load() {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || "[]") || [];
      if (!localStorage.getItem("bookingsSeeded")) {
        localStorage.setItem("bookingsSeeded", "1");
        const all = sample().concat(list);
        localStorage.setItem(KEY, JSON.stringify(all));
        return all;
      }
      return list;
    } catch (e) { return sample(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* без сохранения */ } }

  let data = load(), view = "list", sortKey = "date", sortDir = 1;

  // ── Уведомления о новых заявках ──
  // «Увиденные» заявки помним; всё, чего ещё не видели, показываем всплывашкой + звук + системное уведомление.
  const SEEN = "bookingsSeen";
  const getSeen = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN) || "null") || data.filter((b) => b.id.startsWith("demo")).map((b) => b.id)); } catch (e) { return new Set(); } };
  let seen = getSeen();
  const saveSeen = () => { try { localStorage.setItem(SEEN, JSON.stringify([...seen])); } catch (e) { /* ок */ } };
  saveSeen();
  const fresh = () => data.filter((b) => !seen.has(b.id));

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [880, 1320].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        const t = ctx.currentTime + i * 0.18;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.start(t); o.stop(t + 0.17);
      });
    } catch (e) { /* без звука */ }
  }
  function sysNotify(b) {
    try {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      new Notification("Новая заявка — " + C.name, { body: `${b.name}, ${b.service}\n${fmtDay(b.date)} в ${b.time} · ${b.phone}`, tag: b.id });
    } catch (e) { /* ок */ }
  }
  function toasts() {
    const list = fresh();
    document.title = (list.length ? `(${list.length}) ` : "") + "Панель — " + C.name;
    const b = list[list.length - 1];
    $("[data-toasts]").innerHTML = !b ? "" : `
      <div class="toast" role="status">
        <b>🔔 ${list.length > 1 ? `Новых заявок: ${list.length}` : "Новая заявка"}</b>
        <span>${esc(b.name)} · ${esc(b.service)}</span>
        <span>${esc(fmtDay(b.date))} в ${esc(b.time)} · <a href="tel:${esc(b.phone.replace(/[^\d+]/g, ""))}">${esc(b.phone)}</a></span>
        ${list.length > 1 ? `<span>и ещё ${list.length - 1} — отмечены оранжевым в таблице</span>` : ""}
        <button type="button" data-seen="all">Понятно</button>
      </div>`;
  }
  function bellState() {
    const btn = $("[data-bell]");
    if (!("Notification" in window)) { btn.hidden = true; return; }
    const p = Notification.permission;
    btn.innerHTML = `<span aria-hidden="true">${p === "denied" ? "🔕" : "🔔"}</span><span class="bell-t">${p === "granted" ? "Включены" : p === "denied" ? "Запрещены" : "Уведомления"}</span>`;
    btn.title = btn.ariaLabel = p === "granted" ? "Уведомления о новых заявках включены" : p === "denied" ? "Разрешите уведомления в настройках браузера" : "Включить уведомления о новых заявках";
    btn.disabled = p !== "default";
  }

  const fmtDay = (d) => {
    const today = iso(new Date()), tm = plus(1);
    if (d === today) return "Сегодня";
    if (d === tm) return "Завтра";
    const [y, m, dd] = d.split("-").map(Number);
    return new Date(y, m - 1, dd).toLocaleDateString("ru-RU", { day: "numeric", month: "short", weekday: "short" });
  };
  const waLink = (b) => {
    let p = b.phone.replace(/\D/g, "");
    if (p.startsWith("0")) p = "996" + p.slice(1);
    const text = `Здравствуйте, ${b.name}! Это «${C.name}». Подтверждаем запись: ${b.service}, ${fmtDay(b.date).toLowerCase()} в ${b.time}. Ждём вас!`;
    return "https://wa.me/" + p + "?text=" + encodeURIComponent(text);
  };

  function filtered() {
    const q = $("[data-search]").value.trim().toLowerCase();
    const f = $("[data-filter]").value;
    return data.filter((b) =>
      (!q || b.name.toLowerCase().includes(q) || b.phone.replace(/\D/g, "").includes(q.replace(/\D/g, "") || "\u0000")) &&
      (!f || b.status === f) &&
      (view !== "today" || b.date === iso(new Date())));
  }

  function stats() {
    const today = iso(new Date());
    const n = (fn) => data.filter(fn).length;
    $("[data-stats]").innerHTML = [
      ["new", n((b) => b.status === "new"), "новых заявок"],
      ["ok", n((b) => b.date === today && b.status !== "cancel"), "записей сегодня"],
      ["done", n((b) => b.status === "done"), "пациентов пришли"],
      ["", new Set(data.map((b) => b.phone.replace(/\D/g, ""))).size, "пациентов в базе"]
    ].map(([c, v, t]) => `<div class="stat ${c}"><b>${v}</b><span>${t}</span></div>`).join("");
  }

  function table(rows) {
    rows = [...rows].sort((a, b) => {
      const A = sortKey === "date" ? a.date + a.time : String(a[sortKey]).toLowerCase();
      const B = sortKey === "date" ? b.date + b.time : String(b[sortKey]).toLowerCase();
      return A < B ? -sortDir : A > B ? sortDir : 0;
    });
    if (!rows.length) return `<div class="empty">Заявок нет. Запишитесь на сайте — заявка появится здесь.</div>`;
    return `<table class="table"><thead><tr>
      <th data-sort="name">Пациент</th><th data-sort="service">Услуга</th><th data-sort="date">Когда</th><th>Статус</th><th></th>
      </tr></thead><tbody>${rows.map((b) => `
      <tr class="${b.status === "new" ? "is-new" : ""}">
        <td class="who"><b>${esc(b.name)}</b><a href="tel:${esc(b.phone.replace(/[^\d+]/g, ""))}">${esc(b.phone)}</a></td>
        <td>${esc(b.service)}</td>
        <td class="when">${esc(fmtDay(b.date))}<small>${esc(b.time)}</small></td>
        <td><div class="st" data-id="${esc(b.id)}">${Object.entries(ST).map(([k, v]) =>
          `<button type="button" data-s="${k}" class="${b.status === k ? "on" : ""}" aria-pressed="${b.status === k}">${v}</button>`).join("")}</div></td>
        <td><a class="wa" href="${waLink(b)}" target="_blank" rel="noopener">WhatsApp</a></td>
      </tr>`).join("")}</tbody></table>`;
  }

  function patients(rows) {
    const map = new Map();
    rows.forEach((b) => { const k = b.phone.replace(/\D/g, ""); if (!map.has(k)) map.set(k, []); map.get(k).push(b); });
    if (!map.size) return `<div class="empty">Пациентов пока нет.</div>`;
    return `<div class="patients">${[...map.values()].map((list) => {
      list.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
      const p = list[0];
      return `<article class="patient"><h3>${esc(p.name)}</h3><a class="ph" href="tel:${esc(p.phone.replace(/[^\d+]/g, ""))}">${esc(p.phone)} · визитов: ${list.length}</a>
        <ul>${list.map((b) => `<li><span>${esc(fmtDay(b.date))}, ${esc(b.time)} — ${esc(b.service)}</span><span class="dot ${b.status}">${ST[b.status]}</span></li>`).join("")}</ul></article>`;
    }).join("")}</div>`;
  }

  function render() {
    document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = C.name));
    stats(); toasts();
    const rows = filtered();
    $("[data-out]").innerHTML = view === "patients" ? patients(rows) : table(rows);
  }

  $("[data-out]").addEventListener("click", (e) => {
    const s = e.target.closest("[data-s]");
    if (s) {
      const b = data.find((x) => x.id === s.parentElement.dataset.id);
      if (b) { b.status = s.dataset.s; seen.add(b.id); saveSeen(); save(); render(); }
      return;
    }
    const th = e.target.closest("[data-sort]");
    if (th) { sortDir = sortKey === th.dataset.sort ? -sortDir : 1; sortKey = th.dataset.sort; render(); }
  });
  $("[data-tabs]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]"); if (!b) return;
    view = b.dataset.view;
    document.querySelectorAll("[data-view]").forEach((x) => x.classList.toggle("on", x === b));
    render();
  });
  $("[data-search]").addEventListener("input", render);
  $("[data-filter]").addEventListener("change", render);
  $("[data-reset]").addEventListener("click", () => { data = sample(); save(); seen = new Set(data.map((b) => b.id)); saveSeen(); render(); });
  $("[data-toasts]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-seen]"); if (!b) return;
    data.forEach((x) => seen.add(x.id)); saveSeen(); render();
  });
  $("[data-bell]").addEventListener("click", async () => {
    try { await Notification.requestPermission(); } catch (e) { /* ок */ }
    bellState();
  });
  // Заявка пришла с сайта, пока панель открыта (другая вкладка этого браузера)
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    const before = new Set(data.map((b) => b.id));
    data = load();
    const added = data.filter((b) => !before.has(b.id) && !seen.has(b.id));
    if (added.length) { beep(); added.forEach(sysNotify); }
    render();
  });

  render(); bellState();
  if (fresh().length) beep();
})();
