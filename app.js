(() => {
  const BASE = window.CLINIC;
  // Личное демо по ссылке: ?n=Название&p=телефон&a=адрес&w=whatsapp(996...)&ig=instagram
  const Q = new URLSearchParams(location.search);
  // короткий вариант: ?d=base64url(JSON {n,p,a,w})
  try {
    const d = Q.get("d");
    if (d) {
      const bytes = Uint8Array.from(atob(d.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
      const o = JSON.parse(new TextDecoder().decode(bytes));
      ["n", "p", "a", "w", "lang"].forEach((k) => { if (o[k]) Q.set(k, String(o[k])); });
    }
  } catch (e) { /* битая ссылка — показываем обычное демо */ }
  const PERSONAL = Q.get("n");
  if (PERSONAL) {
    BASE.name = PERSONAL.slice(0, 60);
    if (Q.get("p")) BASE.phone = Q.get("p").slice(0, 30);
    if (Q.get("a")) { BASE.address = Q.get("a").slice(0, 120); if (BASE.kg) BASE.kg.address = BASE.address; }
    if (Q.get("a")) BASE.mapQuery = /бишкек|(^|[\s,])ош([\s,]|$)/i.test(BASE.address) ? BASE.address : "Бишкек, " + BASE.address;
    if (/^\d{10,15}$/.test(Q.get("w") || "")) BASE.whatsapp = Q.get("w");
    if (BASE.kg && Q.get("lang") === "ru") localStorage.setItem("lang", "ru");
  }
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Тексты интерфейса. Кыргызский перевод — проверить носителем языка.
  const UI = {
    ru: {
      navServices: "Услуги", navDoctors: "Врачи", navContacts: "Контакты", book: "Записаться", bookHero: "Записаться на приём",
      services: "Услуги и цены", doctors: "Наши врачи", bookTitle: "Запись на приём",
      bookSub: "Четыре коротких вопроса — меньше минуты.",
      fService: "Услуга", fDay: "День", fTime: "Время", fName: "Ваше имя", fNamePh: "Например, Айпери", send: "Отправить в WhatsApp",
      reviews: "Отзывы", find: "Как нас найти", demo: "демо-сайт, данные условные", madeBy: "сделано в портфолио",
      free: "Бесплатно", from: "от ", years: (n) => `Опыт ${n} лет`, today: "Сегодня", pickDay: "Сначала выберите день",
      noSlots: "На этот день мест нет — выберите другой", needSlot: "Выберите день и время.",
      demoNote: "Это демо: в настоящем сайте сейчас откроется WhatsApp клиники с готовым сообщением.",
      fPhone: "Телефон", saved: "Заявка принята! Она уже в панели клиники — ", savedLink: "открыть панель",
      adminLink: "панель клиники (демо)",
      q1: "Какая услуга нужна?", q2: "Когда вам удобно?", q3: "Как вас зовут?", q4: "Ваш номер телефона?",
      next: "Дальше", back: "← Назад", confirm: "Записаться", stepOf: (i, n) => `Шаг ${i} из ${n}`,
      needService: "Выберите услугу.", needName: "Напишите, как к вам обращаться.", needPhone: "Проверьте номер: нужно 9–12 цифр.",
      doneTitle: (n) => `Спасибо, ${n}!`, doneText: "Заявка принята. Клиника свяжется с вами и подтвердит время.", again: "Записать ещё",
      wd: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], locale: "ru-RU",
      msg: (c, s, d, t, n) => `Здравствуйте! Хочу записаться в «${c}».\nУслуга: ${s}\nДень: ${d}\nВремя: ${t}\nИмя: ${n}`
    },
    kg: {
      navServices: "Кызматтар", navDoctors: "Дарыгерлер", navContacts: "Байланыш", book: "Жазылуу", bookHero: "Кабыл алууга жазылуу",
      services: "Кызматтар жана баалар", doctors: "Биздин дарыгерлер", bookTitle: "Кабыл алууга жазылуу",
      bookSub: "Төрт кыска суроо — бир мүнөткө жетпейт.",
      fService: "Кызмат", fDay: "Күн", fTime: "Убакыт", fName: "Атыңыз", fNamePh: "Мисалы, Айпери", send: "WhatsApp'ка жөнөтүү",
      reviews: "Пикирлер", find: "Бизди кантип табасыз", demo: "демо-сайт, маалыматтар шарттуу", madeBy: "портфолиодо жасалган",
      free: "Акысыз", from: "", years: (n) => `Тажрыйбасы ${n} жыл`, today: "Бүгүн", pickDay: "Алгач күндү тандаңыз",
      noSlots: "Бул күнгө орун жок — башка күндү тандаңыз", needSlot: "Күндү жана убакытты тандаңыз.",
      demoNote: "Бул демо: чыныгы сайтта азыр клиниканын WhatsApp'ы даяр билдирүү менен ачылат.",
      fPhone: "Телефон", saved: "Арыз кабыл алынды! Ал клиниканын панелинде — ", savedLink: "панелди ачуу",
      adminLink: "клиниканын панели (демо)",
      q1: "Кандай кызмат керек?", q2: "Сизге качан ыңгайлуу?", q3: "Атыңыз ким?", q4: "Телефон номериңиз?",
      next: "Андан ары", back: "← Артка", confirm: "Жазылуу", stepOf: (i, n) => `${n} кадамдын ${i}-кадамы`,
      needService: "Кызматты тандаңыз.", needName: "Атыңызды жазыңыз.", needPhone: "Номерди текшериңиз: 9–12 сан керек.",
      doneTitle: (n) => `Рахмат, ${n}!`, doneText: "Арыз кабыл алынды. Клиника сиз менен байланышып, убакытты ырастайт.", again: "Дагы жазылуу",
      wd: ["Жш", "Дш", "Шш", "Шр", "Бш", "Жм", "Иш"], locale: "ky-KG",
      msg: (c, s, d, t, n) => `Саламатсызбы! «${c}» клиникасына жазылгым келет.\nКызмат: ${s}\nКүн: ${d}\nУбакыт: ${t}\nАты: ${n}`
    }
  };

  // Данные клиники на выбранном языке: поверх базовых (русских) кладём перевод из CLINIC.kg
  function content(lang) {
    if (lang !== "kg" || !BASE.kg) return BASE;
    const K = BASE.kg, C = { ...BASE, ...K };
    C.services = BASE.services.map((s, i) => ({ ...s, ...(K.services || [])[i] }));
    C.doctors = BASE.doctors.map((d, i) => ({ ...d, ...(K.doctors || [])[i] }));
    C.facts = K.facts || BASE.facts;
    C.reviews = BASE.reviews.map((r, i) => ({ ...r, ...(K.reviews || [])[i] }));
    return C;
  }

  let lang = localStorage.getItem("lang") || (BASE.kg ? "kg" : "ru");
  let day = null, time = null, days = [], service = null, step = 0;
  const STEPS = 4;

  function render() {
    const T = UI[lang], C = content(lang);
    const kgOn = !!BASE.kg;
    $(".lang").hidden = !kgOn;
    $$("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    document.documentElement.lang = lang === "kg" ? "ky" : "ru";
    document.title = C.name + " — " + C.tagline;
    $$("[data-t]").forEach((el) => (el.textContent = T[el.dataset.t]));
    $$("[data-t-ph]").forEach((el) => (el.placeholder = T[el.dataset.tPh]));
    $$("[data-c]").forEach((el) => (el.textContent = C[el.dataset.c]));
    $$("[data-name]").forEach((el) => (el.textContent = C.name));
    const ph = $("[data-phone]"); ph.textContent = C.phone; ph.href = "tel:" + C.phone.replace(/[^\d+]/g, "");
    const money = (s) => s.price === 0 ? T.free : (s.from ? T.from : "") + s.price.toLocaleString("ru-RU") + " " + C.currency + (s.from && lang === "kg" ? "дон баштап" : "");
    $("[data-facts]").innerHTML = C.facts.map((f) => `<div class="fact"><b>${esc(f.num)}</b><span>${esc(f.text)}</span></div>`).join("");
    $("[data-services]").innerHTML = C.services.map((s) => `
      <article class="service"><div><h3>${esc(s.name)}</h3><p>${esc(s.note)}</p></div><div class="price">${money(s)}</div></article>`).join("");
    const initials = (n) => n.split(/\s+/).map((w) => w[0]).join("").slice(0, 2);
    $("[data-doctors]").innerHTML = C.doctors.map((d, i) => `
      <article class="doctor"><div class="avatar a${i % 3}" aria-hidden="true">${esc(initials(d.name))}</div>
      <h3>${esc(d.name)}</h3><p>${esc(d.role)}</p><span class="years">${T.years(d.years)}</span></article>`).join("");
    $("[data-reviews]").innerHTML = C.reviews.map((r) => `
      <figure class="review"><blockquote>«${esc(r.text)}»</blockquote><figcaption>${esc(r.name)}</figcaption></figure>`).join("");
    $("[data-opts]").innerHTML = C.services.map((s) => `
      <button type="button" class="opt${s.id === service ? " on" : ""}" role="radio" aria-checked="${s.id === service}" data-sid="${s.id}">
        <span>${esc(s.name)}</span><b>${money(s)}</b></button>`).join("");
    renderDays(); renderTimes(); showStep();
    $("[data-book-note]").textContent = "";
    if (PERSONAL) $(".foot [data-t='demo']").textContent = lang === "kg"
      ? `«${PERSONAL}» үчүн демо-мисал · баалар жана текст шарттуу`
      : `демо-пример сайта для «${PERSONAL}» · цены и тексты условные`;
  }

  function renderDays() {
    const T = UI[lang];
    days = [];
    for (let i = 0; days.length < 7 && i < 14; i++) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
      if (!BASE.daysOff.includes(d.getDay())) days.push(d);
    }
    $("[data-days]").innerHTML = days.map((d, i) => {
      const isToday = d.toDateString() === new Date().toDateString();
      const on = day && d.getTime() === day.getTime() ? " on" : "";
      return `<button type="button" class="chip${on}" data-i="${i}"><small>${isToday ? T.today : T.wd[d.getDay()]}</small>${d.getDate()}</button>`;
    }).join("");
  }

  function renderTimes() {
    const T = UI[lang], box = $("[data-times]");
    if (!day) { box.innerHTML = `<p class="hint">${T.pickDay}</p>`; return; }
    const limit = new Date(Date.now() + 60 * 60000), out = [];
    for (let m = BASE.open * 60; m + BASE.slotMinutes <= BASE.close * 60; m += BASE.slotMinutes) {
      const t = new Date(day); t.setMinutes(m);
      if (t > limit) out.push(String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"));
    }
    box.innerHTML = out.length ? out.map((t) => `<button type="button" class="chip${t === time ? " on" : ""}" data-t-slot="${t}">${t}</button>`).join("")
      : `<p class="hint">${T.noSlots}</p>`;
  }

  // ── Шаги формы ──
  const form = $("[data-book]");
  const dayText = () => day.toLocaleDateString(UI[lang].locale, { weekday: "long", day: "numeric", month: "long" });
  function showStep(focus) {
    const T = UI[lang], C = content(lang);
    form.querySelectorAll("[data-step]").forEach((el) => (el.hidden = +el.dataset.step !== step));
    form.querySelectorAll(".progress i").forEach((el, i) => el.classList.toggle("on", i <= step));
    $("[data-step-count]").textContent = T.stepOf(step + 1, STEPS);
    $("[data-back]").style.visibility = step ? "visible" : "hidden";
    $("[data-next]").textContent = step === STEPS - 1 ? T.confirm : T.next;
    if (step === STEPS - 1 && service && day && time) {
      const s = C.services.find((x) => x.id === service);
      $("[data-summary]").textContent = `${s.name} · ${dayText()}, ${time}`;
    }
    if (focus) {
      const inp = form.querySelector(`[data-step="${step}"] input`);
      if (inp) inp.focus({ preventScroll: true });
    }
  }
  function go(n) { step = Math.max(0, Math.min(STEPS - 1, n)); $("[data-book-note]").textContent = ""; showStep(true); }
  const phoneOk = (p) => { const d = p.replace(/\D/g, ""); return d.length >= 9 && d.length <= 12; };
  function stepError() {
    const T = UI[lang];
    if (step === 0 && !service) return T.needService;
    if (step === 1 && (!day || !time)) return T.needSlot;
    if (step === 2 && form.elements.name.value.trim().length < 2) return T.needName;
    if (step === 3 && !phoneOk(form.elements.phone.value)) return T.needPhone;
    return "";
  }

  $("[data-opts]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sid]"); if (!b) return;
    service = b.dataset.sid;
    $$("[data-opts] .opt").forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    setTimeout(() => go(1), 180);
  });
  $("[data-days]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    day = days[+b.dataset.i]; time = null; renderDays(); renderTimes();
  });
  $("[data-times]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-t-slot]"); if (!b) return;
    time = b.dataset.tSlot; renderTimes();
    setTimeout(() => go(2), 180);
  });
  $("[data-back]").addEventListener("click", () => go(step - 1));
  $("[data-again]").addEventListener("click", () => {
    $("[data-done]").hidden = true; form.classList.remove("is-done");
    service = null; day = null; time = null; form.reset(); step = 0; render();
  });
  $(".lang").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]"); if (!b) return;
    lang = b.dataset.lang; localStorage.setItem("lang", lang); render();
  });
  $("[data-map]").src = "https://www.google.com/maps?q=" + encodeURIComponent(BASE.mapQuery) + "&output=embed";

  $("[data-book]").addEventListener("submit", (e) => {
    e.preventDefault();
    const T = UI[lang], C = content(lang), note = $("[data-book-note]");
    const err = stepError();
    if (err) { note.textContent = err; return; }
    if (step < STEPS - 1) { go(step + 1); return; }
    const s = C.services.find((x) => x.id === service);
    const d = dayText();
    const name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim();
    const msg = T.msg(C.name, s.name, d, time, name) + "\nТел: " + phone;
    // Заявка сохраняется для панели клиники (admin.html). В демо — в этом браузере.
    const iso = day.getFullYear() + "-" + String(day.getMonth() + 1).padStart(2, "0") + "-" + String(day.getDate()).padStart(2, "0");
    try {
      const list = JSON.parse(localStorage.getItem("bookings") || "[]");
      list.push({ id: Date.now().toString(36), created: new Date().toISOString(), name, phone, service: BASE.services.find((x) => x.id === s.id).name, date: iso, time, status: "new" });
      localStorage.setItem("bookings", JSON.stringify(list));
    } catch (err) { /* хранилище недоступно — просто без панели */ }
    note.textContent = "";
    $("[data-done-title]").textContent = T.doneTitle(name);
    form.classList.add("is-done"); $("[data-done]").hidden = false;
    if (BASE.whatsapp) window.open("https://wa.me/" + BASE.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });

  render();
})();
