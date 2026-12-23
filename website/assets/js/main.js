(function () {
  "use strict";

  // Menu na małych ekranach
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector(".nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });

  // Filtr galerii
  var filters = document.querySelector(".filters");
  if (filters) {
    filters.hidden = false;
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      filters.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      document.querySelectorAll(".gallery .shot").forEach(function (s) {
        s.hidden = b.dataset.cat !== "all" && s.dataset.cat !== b.dataset.cat;
      });
    });
  }

  // Kopiowanie poleceń (działa także przy otwarciu strony z dysku)
  function copyText(pre) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(pre.textContent);
    var range = document.createRange();
    range.selectNodeContents(pre);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    var ok = document.execCommand("copy");
    if (ok) sel.removeAllRanges();
    return ok ? Promise.resolve() : Promise.reject();
  }
  document.querySelectorAll(".prompt button").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () {
      copyText(b.closest(".prompt").querySelector("pre")).then(
        function () { b.textContent = "Skopiowano"; },
        function () { b.textContent = "Zaznaczono, użyj Ctrl+C"; }
      ).then(function () { setTimeout(function () { b.textContent = "Kopiuj"; }, 2500); });
    });
  });

  // Formularz kontaktowy
  var form = document.querySelector(".contact-form");
  if (form) setupContact(form);

  function setupContact(form) {
    var mail = document.querySelector('.title-block a[href^="mailto:"]');
    var status = document.getElementById("form-status");
    var send = form.querySelector("button[type=submit]");
    var local = location.protocol === "file:";
    var started = Date.now();

    function message(kind, text, withMail) {
      status.className = "form-msg " + kind;
      status.textContent = text;
      if (withMail) status.append(" Możesz też napisać bezpośrednio na ", mail.cloneNode(true), ".");
      status.hidden = false;
    }
    function localInfo() {
      message("info", "Ta strona jest otwarta z dysku, a wysyłanie formularza wymaga serwera z PHP.", true);
    }

    // Kategoria z adresu, np. kontakt.html?temat=skrypt
    var topic = new URLSearchParams(location.search).get("temat");
    form.querySelectorAll("[name=kategoria]").forEach(function (r) {
      if (r.value === (topic === "premiera" ? "pytanie" : topic)) r.checked = true;
    });
    if (topic === "premiera" && !form.elements.wiadomosc.value) {
      form.elements.wiadomosc.value = "Proszę o wiadomość, gdy LottoCAD2 będzie można pobrać.";
    }
    if (local) localInfo();

    form.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (send.disabled) return;
      if (local) { localInfo(); status.focus(); return; }
      var data = new FormData(form);
      data.append("czas", String(Math.floor((Date.now() - started) / 1000)));
      send.disabled = true;
      send.textContent = "Wysyłanie…";
      status.hidden = true;
      fetch(form.getAttribute("action"), { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.ok) form.reset();
          message(res.ok ? "ok" : "err", res.komunikat, !res.ok && !res.pole);
          var field = res.pole && form.elements[res.pole];
          if (field && field.focus) { field.setAttribute("aria-invalid", "true"); field.focus(); }
          else status.focus();
        })
        .catch(function () {
          message("err", "Nie udało się połączyć z serwerem. Treść została w formularzu, spróbuj ponownie za chwilę.", true);
          status.focus();
        })
        .then(function () { send.disabled = false; send.textContent = "Wyślij wiadomość"; });
    });
  }

  // Powiększanie zrzutów; bez obsługi <dialog> link otwiera sam obraz
  var links = document.querySelectorAll(".shot > a");
  if (!links.length || typeof HTMLDialogElement !== "function") return;
  var box = document.createElement("dialog");
  box.className = "lightbox";
  box.setAttribute("aria-label", "Powiększony zrzut ekranu");
  box.innerHTML = '<div class="lb-bar"><div><button class="btn" data-go="-1" type="button">Poprzedni</button>' +
    '<button class="btn" data-go="1" type="button">Następny</button></div>' +
    '<button class="btn" data-close type="button">Zamknij</button></div>' +
    '<div class="lb-stage"><img alt=""></div><p aria-live="polite"></p>';
  document.body.appendChild(box);
  var img = box.querySelector("img"), text = box.querySelector("p"), list = [], pos = 0;

  function show(i) {
    pos = (i + list.length) % list.length;
    var a = list[pos], cap = a.parentNode.querySelector("figcaption"), thumb = a.querySelector("img");
    box.classList.remove("zoomed");
    img.src = a.getAttribute("href");
    img.alt = thumb.alt;
    var strong = cap && cap.querySelector("strong");
    text.textContent = strong ? strong.textContent + ". " + cap.textContent.replace(strong.textContent, "").trim()
      : cap ? cap.textContent : thumb.alt;
  }
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      list = Array.prototype.filter.call(links, function (x) { return !x.parentNode.hidden; });
      show(list.indexOf(a));
      box.querySelectorAll("[data-go]").forEach(function (b) { b.hidden = list.length < 2; });
      box.showModal();
      box.querySelector("[data-close]").focus();
    });
  });
  box.addEventListener("click", function (e) {
    var t = e.target;
    if (t === img) box.classList.toggle("zoomed");
    else if (t.dataset.go) show(pos + Number(t.dataset.go));
    else if (t.hasAttribute("data-close") || t === box || t.className === "lb-stage") box.close();
  });
  box.addEventListener("keydown", function (e) {
    if (box.classList.contains("zoomed")) return;
    if (e.key === "ArrowRight") show(pos + 1);
    if (e.key === "ArrowLeft") show(pos - 1);
  });
})();
