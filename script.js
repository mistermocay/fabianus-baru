(() => {
  const c = window.WEDDING_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const set = (id, value) => { if ($(id) && value !== undefined && value !== null) $(id).textContent = value; };

  set("coverGroom", c.groomShort); set("coverBride", c.brideShort);
  set("groomName", c.groomFull); set("brideName", c.brideFull);
  set("groomParents", `Bapak ${c.groomFather}`);
  set("brideParents", `Bapak ${c.brideFather}`);

  const ceremony = c.ceremony || {}, reception = c.reception || {};
  set("ceremonyTime", ceremony.time); set("ceremonyVenue", ceremony.venue); set("ceremonyAddress", ceremony.address);
  set("receptionTime", reception.time); set("receptionVenue", reception.venue); set("receptionAddress", reception.address);
  if ($("ceremonyMaps")) $("ceremonyMaps").href = ceremony.mapsUrl || "#";
  if ($("receptionMaps")) $("receptionMaps").href = reception.mapsUrl || "#";

  const params = new URLSearchParams(location.search);
  const guest = params.get("to");
  if (guest) set("guestName", guest.replace(/\+/g, " "));

  const stamp = d => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calendarUrl = (title, start, end, venue, address) => {
    const details = `Undangan ${title} Fabi & Oca. ${venue}. ${address}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${stamp(start)}/${stamp(end)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(`${venue}, ${address}`)}`;
  };
  if ($("calendarLink")) $("calendarLink").href = calendarUrl("Holy Matrimony Fabi & Oca", c.ceremonyStart, c.ceremonyEnd, ceremony.venue, ceremony.address);
  if ($("receptionCalendarLink")) $("receptionCalendarLink").href = calendarUrl("Resepsi Pernikahan Fabi & Oca", c.receptionStart, c.receptionEnd, reception.venue, reception.address);

  const weddingDate = new Date(`${c.weddingDateISO || "2026-12-30"}T00:00:00+07:00`);
  const countdown = () => {
    let diff = weddingDate.getTime() - Date.now();
    if (diff < 0) diff = 0;
    const d = Math.floor(diff / 86400000), h = Math.floor(diff % 86400000 / 3600000);
    const m = Math.floor(diff % 3600000 / 60000), s = Math.floor(diff % 60000 / 1000);
    set("days", String(d).padStart(3, "0")); set("hours", String(h).padStart(2, "0"));
    set("minutes", String(m).padStart(2, "0")); set("seconds", String(s).padStart(2, "0"));
  };
  countdown(); setInterval(countdown, 1000);

  const invitationMain = $("invitationMain");
  const invitationGate = $("invitationGate");
  const openInvitationButton = $("openInvitation");
  invitationMain.inert = true;

  const music = $("bgMusic");
  const musicButton = $("musicButton");
  const showMusicError = () => {
    musicButton.setAttribute("aria-label", "Musik gagal diputar, klik untuk mencoba lagi");
    musicButton.title = "Musik gagal diputar. Klik untuk mencoba lagi.";
  };
  const showMusicPlaying = () => {
    musicButton.classList.add("playing");
    musicButton.setAttribute("aria-label", "Hentikan musik");
    musicButton.title = "Hentikan musik";
  };
  const playMusicFromStart = async () => {
    music.currentTime = 0;
    await music.play();
    showMusicPlaying();
  };

  openInvitationButton.addEventListener("click", () => {
    openInvitationButton.disabled = true;
    document.body.classList.add("opening-invitation");
    invitationGate.classList.add("is-opening");
    const finishOpening = event => {
      if (event.target !== invitationGate || event.propertyName !== "transform") return;
      invitationGate.removeEventListener("transitionend", finishOpening);
      document.body.classList.add("opened");
      document.body.classList.remove("opening-invitation");
      invitationMain.inert = false;
      invitationGate.hidden = true;
    };
    invitationGate.addEventListener("transitionend", finishOpening);
    if (music?.paused && music.querySelector("source")?.getAttribute("src")) playMusicFromStart().catch(showMusicError);
  });

  $("musicButton").addEventListener("click", async () => {
    if (music.paused) { playMusicFromStart().catch(showMusicError); }
    else {
      music.pause();
      $("musicButton").classList.remove("playing");
      $("musicButton").setAttribute("aria-label", "Putar musik");
      $("musicButton").title = "Putar musik";
    }
  });

  document.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const number = button.dataset.copy || "";
      try { await navigator.clipboard.writeText(number); button.textContent = "Nomor rekening tersalin"; }
      catch { button.textContent = `Salin manual: ${number}`; }
    });
  });

  const revealObserver = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visible"); revealObserver.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  const galleryImages = [...document.querySelectorAll("main > section:not(.cover) img:not(.gallery-lightbox-image)")];
  const galleryLightbox = $("galleryLightbox");
  const galleryLightboxImage = $("galleryLightboxImage");
  const galleryLightboxCounter = $("galleryLightboxCounter");
  let galleryIndex = 0;

  const showGalleryImage = (index) => {
    galleryIndex = (index + galleryImages.length) % galleryImages.length;
    const image = galleryImages[galleryIndex];
    galleryLightboxImage.src = image.currentSrc || image.src;
    galleryLightboxImage.alt = image.alt;
    galleryLightboxCounter.textContent = `${galleryIndex + 1} / ${galleryImages.length}`;
  };

  galleryImages.forEach((image, index) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `Buka ${image.alt}`);
    const openImage = () => {
      showGalleryImage(index);
      galleryLightbox.showModal();
    };
    image.addEventListener("click", openImage);
    image.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openImage();
      }
    });
  });

  galleryLightbox.querySelector(".gallery-lightbox-close").addEventListener("click", () => galleryLightbox.close());
  galleryLightbox.querySelector(".gallery-lightbox-prev").addEventListener("click", () => showGalleryImage(galleryIndex - 1));
  galleryLightbox.querySelector(".gallery-lightbox-next").addEventListener("click", () => showGalleryImage(galleryIndex + 1));
  galleryLightbox.addEventListener("click", event => {
    if (event.target === galleryLightbox) galleryLightbox.close();
  });
  galleryLightbox.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") showGalleryImage(galleryIndex - 1);
    if (event.key === "ArrowRight") showGalleryImage(galleryIndex + 1);
  });

  const form = $("rsvpForm"), status = $("formStatus"), wishes = $("wishesList");
  const rsvpLoading = $("rsvpLoading"), submitButton = form.querySelector('button[type="submit"]');
  const renderWishes = (items) => {
    wishes.innerHTML = "";
    if (!items || !items.length) return;
    items.slice().reverse().forEach(item => {
      if (!item.message) return;
      const card = document.createElement("article"); card.className = "wish-card";
      const name = document.createElement("strong"); name.textContent = item.name || "Tamu";
      const msg = document.createElement("p"); msg.textContent = item.message;
      card.append(name, msg); wishes.append(card);
    });
  };
  async function loadWishes() {
    if (!c.appsScriptUrl) return;
    try {
      const res = await fetch(`${c.appsScriptUrl}?action=wishes`, { cache: "no-store" });
      const data = await res.json(); if (data.ok) renderWishes(data.wishes || []);
    } catch {}
  }
  loadWishes(); if (c.appsScriptUrl) setInterval(loadWishes, 20000);

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!c.appsScriptUrl) { status.textContent = "Konfirmasi belum dapat dikirim saat ini."; return; }
    const data = Object.fromEntries(new FormData(form).entries());
    status.textContent = "Mengirim konfirmasi...";
    submitButton.disabled = true;
    rsvpLoading.showModal();
    try {
      const response = await fetch(c.appsScriptUrl, { method: "POST", body: JSON.stringify({ ...data, createdAt: new Date().toISOString() }) });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error || "Gagal mengirim");
      status.textContent = "Terima kasih! Konfirmasi dan ucapan Anda berhasil dikirim.";
      form.reset(); await loadWishes();
    } catch {
      status.textContent = "Belum berhasil mengirim. Periksa koneksi atau konfigurasi Apps Script.";
    } finally {
      rsvpLoading.close();
      submitButton.disabled = false;
    }
  });

})();