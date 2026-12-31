"use strict";
/* Everything on the page is filled in from content.json. You should not need to edit this file. */

const $ = (id) => document.getElementById(id);

/** Create an element: el("p", { class: "x" }, "text", childElement) */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value === true) node.setAttribute(key, "");
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  node.append(...children.filter((c) => c != null && c !== ""));
  return node;
}
const icon = (name, style = "solid") => el("i", { class: `fa-${style} fa-${name}`, "aria-hidden": "true" });

/* Browsers can block saved settings (private mode), so never let that break the page */
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* not saved */ } },
};

setupMenu();
setupNotes();
$("year").textContent = new Date().getFullYear();

fetch("content.json", { cache: "no-cache" })
  .then((r) => {
    if (!r.ok) throw new Error(`content.json could not be loaded (${r.status})`);
    return r.json();
  })
  .then(render)
  .catch(showLoadError);

function showLoadError(error) {
  console.error(error);
  const box = $("load-error");
  if (location.protocol === "file:") {
    box.textContent = "This page was opened directly as a file, so the browser blocked content.json. Open it with VS Code Live Server, or run serve.py (see README.md).";
  } else if (error instanceof SyntaxError) {
    box.textContent = `content.json has a typing mistake, often a missing comma or quote. Details: ${error.message}`;
  } else {
    box.textContent = "Sorry, some of this page could not be loaded. Please refresh and try again.";
  }
  box.hidden = false;
}

function render(data) {
  renderSite(data.site);
  renderAbout(data.about);
  setupMusic(data.tracks || [], setupAmbient(data.site.ambientAudio));
  renderSocial(data.social || [], data.latestVideo);
  renderGallery(data.albums || [], data.photos || []);
  renderContact(data.contact, data.site.name);
  // Content changes the page height, so go to the linked section again (e.g. /#music)
  if (location.hash.length > 1) $(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

/* ---------- Menu ---------- */
function setupMenu() {
  const button = document.querySelector(".menu-button");
  const nav = $("site-nav");
  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    button.setAttribute("aria-expanded", open);
  };
  button.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); button.focus(); }
  });

  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      nav.querySelectorAll("a").forEach((a) => {
        const active = a.hash === `#${entry.target.id}`;
        a.classList.toggle("active", active);
        if (active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => watcher.observe(s));
}

/* ---------- Floating notes ---------- */
function setupNotes() {
  const symbols = ["सा", "रे", "ग", "म", "प", "ध", "नि", "♪", "♫"];
  document.querySelectorAll(".notes").forEach((layer) => {
    for (let i = 0; i < 14; i++) {
      const note = el("span", {}, symbols[i % symbols.length]);
      note.style.left = `${(i * 37 + 5) % 94}%`;
      note.style.top = `${(i * 23 + 8) % 88}%`;
      note.style.fontSize = `${1.4 + (i % 4) * 0.55}rem`;
      note.style.animationDuration = `${15 + (i % 5) * 3}s`;
      note.style.animationDelay = `${-i * 2.3}s`;
      layer.append(note);
    }
  });
}

/* ---------- Home and footer ---------- */
function renderSite(site) {
  document.querySelectorAll("[data-name]").forEach((n) => { n.textContent = site.name; });
  document.querySelectorAll("[data-logo]").forEach((n) => { if (site.logo) n.src = site.logo; });
  document.querySelector(".hero-logo").alt = `${site.name} logo`;
  $("name-hindi").textContent = site.nameHindi || "";
  $("tagline").textContent = site.tagline;
  $("intro").replaceChildren(...(site.intro || []).map((line) => el("p", {}, line)));
  $("footer-line").textContent = site.footerLine || "";
}

/* ---------- Tabs (About and Gallery) ---------- */
function buildTabs(tabList, panelBox, tabs) {
  const buttons = [];
  const panels = [];
  const select = (index, focus) => {
    buttons.forEach((b, i) => {
      b.setAttribute("aria-selected", i === index);
      b.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) buttons[index].focus();
  };
  tabs.forEach(({ id, title, content }, i) => {
    buttons.push(el("button", {
      type: "button", role: "tab", id: `tab-${id}`, "aria-controls": `panel-${id}`,
      onclick: () => select(i),
      onkeydown: (e) => {
        const last = tabs.length - 1;
        const target = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
        if (target === undefined) return;
        e.preventDefault();
        select(target, true);
      },
    }, title));
    panels.push(el("div", { role: "tabpanel", id: `panel-${id}`, "aria-labelledby": `tab-${id}` }, content));
  });
  tabList.replaceChildren(...buttons);
  panelBox.replaceChildren(...panels);
  if (tabs.length) select(0);
}

/* ---------- About ---------- */
function renderAbout(about) {
  const timeline = el("ol", { class: "timeline" }, ...about.timeline.map((t) =>
    el("li", {}, el("time", {}, t.year), el("h3", {}, t.title), el("p", {}, t.text))));

  const learnings = el("div", { class: "learn-grid" }, ...about.learnings.map((l) =>
    el("div", { class: "card" }, icon(l.icon || "music"), el("h3", {}, l.title), el("p", {}, l.text))));

  const awards = el("ul", { class: "awards" }, ...about.achievements.map((a) =>
    el("li", {}, el("span", { class: "badge" }, icon("award")), el("div", {}, el("h3", {}, a.title), el("p", {}, a.text)))));

  const g = about.guru;
  const guru = el("div", { class: "guru" },
    g.photo ? el("img", { src: g.photo, alt: `Portrait of ${g.name}`, loading: "lazy" }) : null,
    el("div", {},
      el("h3", {}, g.name),
      ...g.text.map((p) => el("p", {}, p)),
      g.quote ? el("blockquote", {}, g.quote) : null));

  buildTabs($("about-tabs"), $("about-panels"), [
    { id: "journey-story", title: "My Musical Journey", content: timeline },
    { id: "learnings", title: "Learnings", content: learnings },
    { id: "achievements", title: "Achievements", content: awards },
    { id: "guru", title: "About Guru Ji", content: guru },
  ]);
}

/* ---------- Background tanpura: always off until the visitor taps the button ---------- */
function setupAmbient(src) {
  const nothing = { duck() {}, restore() {} };
  if (!src) return nothing;
  const button = $("ambient");
  const audio = new Audio();
  audio.preload = "none";
  audio.loop = true;
  audio.volume = 0.25;
  audio.src = src;
  let on = false;
  let ducked = false;

  const show = (label) => {
    button.setAttribute("aria-pressed", on);
    button.setAttribute("aria-label", on ? "Turn background tanpura off" : "Turn background tanpura on");
    button.firstElementChild.className = `fa-solid fa-volume-${on ? "high" : "xmark"}`;
    $("ambient-label").textContent = label;
  };
  const start = () => audio.play().catch((error) => {
    if (error.name === "AbortError") return; // paused again before it began
    on = false;
    show("Not available");
  });

  button.addEventListener("click", () => {
    on = !on;
    store.set("ambient", on ? "on" : "off");
    show("");
    if (!on) audio.pause();
    else if (!ducked) start();
  });
  // A returning visitor who liked it gets a reminder label, never automatic sound
  show(store.get("ambient") === "on" ? "Play tanpura" : "");
  button.hidden = false;

  return {
    duck() { ducked = true; audio.pause(); },
    restore() { ducked = false; if (on) start(); },
  };
}

/* ---------- Music ---------- */
function setupMusic(tracks, ambient) {
  const audio = new Audio();
  audio.preload = "none";
  const seek = $("seek");
  const cards = new Map();
  let filter = "All";
  let visible = tracks;
  let queue = tracks;
  let current = null;
  let seeking = false;

  const clock = (s) => Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00";
  // The raag name is skipped when the title already says it ("Raag Yaman")
  const subtitle = (t) => [t.type, t.raag && !t.title.includes(t.raag) && `Raag ${t.raag}`, t.prahar].filter(Boolean).join(" · ");

  function play(track) {
    if (track !== current) {
      current = track;
      audio.src = track.audio;
      seek.value = 0;
      $("time-now").textContent = $("time-total").textContent = "0:00";
      $("player-title").textContent = track.title;
      $("player-sub").textContent = subtitle(track);
      $("player").hidden = false;
      document.body.classList.add("has-player");
    }
    $("player-error").textContent = "";
    audio.play().catch((error) => { if (error.name !== "AbortError") fail(); });
  }
  function fail() {
    $("player-error").textContent = `This recording could not be played. Check that the file exists: ${current.audio}`;
    refresh();
  }
  const toggle = (track) => (track === current && !audio.paused ? audio.pause() : play(track));
  function step(direction) {
    const list = queue.includes(current) ? queue : tracks;
    play(list[(list.indexOf(current) + direction + list.length) % list.length]);
  }

  function refresh() {
    const playing = !audio.paused && !audio.error;
    $("toggle").firstElementChild.className = `fa-solid fa-${playing ? "pause" : "play"}`;
    $("toggle").setAttribute("aria-label", playing ? "Pause" : "Play");
    for (const [track, { card, button }] of cards) {
      const active = track === current;
      card.classList.toggle("current", active);
      button.firstElementChild.className = `fa-solid fa-${active && playing ? "pause" : "play"}`;
      button.setAttribute("aria-label", `${active && playing ? "Pause" : "Play"} ${track.title}`);
    }
  }

  for (const track of tracks) {
    const button = el("button", {
      type: "button", class: "track-play",
      onclick: () => { queue = visible; toggle(track); },
    }, icon("play"));
    const date = track.date ? new Date(`${track.date}T00:00:00`) : null;
    const dateText = date && !isNaN(date) ? date.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" }) : track.date;
    const card = el("article", { class: "track card" },
      track.cover ? el("img", { class: "track-cover", src: track.cover, alt: "", loading: "lazy" }) : null,
      button,
      el("div", {},
        el("h3", {}, track.title),
        el("p", { class: "track-meta" }, subtitle(track)),
        track.note ? el("p", { class: "track-note" }, track.note) : null,
        el("div", { class: "track-foot" },
          el("span", {}, dateText || ""),
          track.download ? el("a", { href: track.audio, download: true, "aria-label": `Download ${track.title}` }, icon("download"), " Download") : null)));
    cards.set(track, { card, button });
    $("tracks").append(card);
  }

  function applyFilter() {
    const words = $("track-search").value.trim().toLowerCase();
    visible = tracks.filter((t) => (filter === "All" || t.type === filter)
      && [t.title, t.raag, t.type, t.prahar, t.note].join(" ").toLowerCase().includes(words));
    for (const [track, { card }] of cards) card.hidden = !visible.includes(track);
    $("no-tracks").textContent = visible.length ? "" : tracks.length ? "No recordings match. Try another word or choose All." : "Recordings are coming soon.";
  }
  document.querySelectorAll(".chip").forEach((chip) => chip.addEventListener("click", () => {
    filter = chip.dataset.filter;
    document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === chip));
    applyFilter();
  }));
  $("track-search").addEventListener("input", applyFilter);

  $("toggle").addEventListener("click", () => toggle(current));
  $("prev").addEventListener("click", () => step(-1));
  $("next").addEventListener("click", () => step(1));
  seek.addEventListener("input", () => { seeking = true; $("time-now").textContent = clock(seek.value / 100 * audio.duration); });
  seek.addEventListener("change", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = seek.value / 100 * audio.duration;
    seeking = false;
  });
  const savedVolume = parseFloat(store.get("volume"));
  audio.volume = $("volume").value = savedVolume >= 0 && savedVolume <= 1 ? savedVolume : 0.9;
  $("volume").addEventListener("input", (e) => { audio.volume = e.target.value; store.set("volume", e.target.value); });

  audio.addEventListener("play", () => { ambient.duck(); refresh(); });
  audio.addEventListener("pause", () => { if (!audio.ended) ambient.restore(); refresh(); });
  audio.addEventListener("error", () => { ambient.restore(); fail(); });
  audio.addEventListener("loadedmetadata", () => { $("time-total").textContent = clock(audio.duration); });
  audio.addEventListener("timeupdate", () => {
    if (seeking || !audio.duration) return;
    seek.value = audio.currentTime / audio.duration * 100;
    seek.setAttribute("aria-valuetext", `${clock(audio.currentTime)} of ${clock(audio.duration)}`);
    $("time-now").textContent = clock(audio.currentTime);
  });
  audio.addEventListener("ended", () => {
    const list = queue.includes(current) ? queue : tracks;
    if (list.indexOf(current) < list.length - 1) step(1);
    else ambient.restore(); // stops after the last track
  });

  applyFilter();
  refresh();
}

/* ---------- Social ---------- */
const NETWORKS = {
  instagram: ["Instagram", "instagram", "brands"],
  youtube: ["YouTube", "youtube", "brands"],
  facebook: ["Facebook", "facebook", "brands"],
  spotify: ["Spotify", "spotify", "brands"],
  whatsapp: ["WhatsApp", "whatsapp", "brands"],
  x: ["X", "x-twitter", "brands"],
  linkedin: ["LinkedIn", "linkedin", "brands"],
  soundcloud: ["SoundCloud", "soundcloud", "brands"],
  email: ["Email", "envelope", "solid"],
};
function renderSocial(links, videoUrl) {
  const make = (link, withText) => {
    const [name, iconName, style] = NETWORKS[link.type] || [link.label || link.type, "link", "solid"];
    return el("a", {
      href: link.url, target: "_blank", rel: "noopener",
      class: withText ? "card" : null, "aria-label": `${link.label || name} (opens in a new tab)`,
    }, icon(iconName, style), withText ? link.label || name : "");
  };
  const used = links.filter((l) => l.url);
  $("social-grid").replaceChildren(...used.map((l) => make(l, true)));
  $("mini-social").replaceChildren(...used.map((l) => make(l, false)));

  const id = (videoUrl || "").match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/)?.[1];
  if (id) {
    $("video").replaceChildren(el("iframe", {
      src: `https://www.youtube-nocookie.com/embed/${id}`, title: "Latest video", loading: "lazy",
      allow: "encrypted-media; picture-in-picture; fullscreen", allowfullscreen: true,
      referrerpolicy: "strict-origin-when-cross-origin",
    }));
    $("video").hidden = false;
  }
}

/* ---------- Gallery ---------- */
function renderGallery(albums, photos) {
  const box = $("lightbox");
  const figure = box.querySelector("figure");
  let list = [];
  let index = 0;

  const show = (i) => {
    index = (i + list.length) % list.length;
    $("lb-image").src = list[index].path;
    $("lb-image").alt = list[index].caption || "Photo";
    $("lb-caption").textContent = `${list[index].caption || ""} (${index + 1} of ${list.length})`;
  };
  const open = (album, i) => { list = album; show(i); box.showModal(); };

  box.querySelector(".lb-close").addEventListener("click", () => box.close());
  box.querySelector(".lb-prev").addEventListener("click", () => show(index - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(index + 1));
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
  figure.addEventListener("click", (e) => { if (e.target === figure) box.close(); });
  let startX = null;
  figure.addEventListener("touchstart", (e) => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  figure.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const moved = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(moved) > 50) show(index + (moved < 0 ? 1 : -1));
  });

  buildTabs($("gallery-tabs"), $("gallery-panels"), albums.map((album) => {
    const mine = photos.filter((p) => p.album === album.id);
    return {
      id: `album-${album.id}`,
      title: album.title,
      content: mine.length
        ? el("div", { class: "masonry" }, ...mine.map((p, i) =>
          el("button", { type: "button", class: "photo", "aria-label": `Open photo: ${p.caption || i + 1}`, onclick: () => open(mine, i) },
            el("img", { src: p.path, alt: p.caption || "", loading: "lazy" }),
            p.caption ? el("span", {}, p.caption) : null)))
        : el("p", { class: "empty" }, "Photos are coming soon."),
    };
  }));
}

/* ---------- Contact ---------- */
function renderContact(contact, ownerName) {
  $("contact-message").textContent = contact.message || "";
  const number = String(contact.whatsapp || "").replace(/\D/g, "");
  const row = (iconEl, content) => el("li", {}, iconEl, content);
  $("contact-list").replaceChildren(...[
    contact.email && row(icon("envelope"), el("a", { href: `mailto:${contact.email}` }, contact.email)),
    number && row(icon("whatsapp", "brands"), el("a", {
      href: `https://wa.me/${number}?text=${encodeURIComponent(contact.whatsappText || "")}`, target: "_blank", rel: "noopener",
    }, "Chat on WhatsApp")),
    contact.city && row(icon("location-dot"), el("span", {}, contact.city)),
  ].filter(Boolean));

  const form = $("contact-form");
  const status = $("form-status");
  const button = form.querySelector("button");
  const thanks = "Dhanyavaad! Your message has been sent.";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fields = new FormData(form);
    if (fields.get("_gotcha")) { status.textContent = thanks; form.reset(); return; } // spam robot

    if (!contact.formspree) {
      const body = `${fields.get("message")}\n\n${fields.get("name")}\n${fields.get("email")}`;
      location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Website message for ${ownerName}`)}&body=${encodeURIComponent(body)}`;
      status.textContent = `Your email app should open with the message ready to send. If it does not, write to ${contact.email}.`;
      return;
    }
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const reply = await fetch(contact.formspree, { method: "POST", body: fields, headers: { Accept: "application/json" } });
      if (!reply.ok) throw new Error(`Form service replied ${reply.status}`);
      form.reset();
      status.textContent = thanks;
    } catch (error) {
      console.error(error);
      status.textContent = `Sorry, the message was not sent. Please try again or write to ${contact.email}.`;
    } finally {
      button.disabled = false;
    }
  });
}
