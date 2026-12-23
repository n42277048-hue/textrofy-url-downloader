/* ==========================================================================
   Textrofy URL to Downloader — Clean Real Engine + Ads Manager (v2.3)
   Creator: Jeetu Maurya | Support: textrofysupport@gmail.com
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.TEXTROFY_CONFIG || {
    API_BASE_URL: "https://textrofy-url-api.onrender.com",
    DOWNLOAD_COUNTDOWN_SECONDS: 5,
    EXTERNAL_SCRIPTS: [],
    DIRECT_LINK: { enabled: false, url: "" },
    SPONSOR_CARD: { enabled: false },
    AD_SLOTS: {},
  };

  // ---------- 1. Light / Dark Theme ----------
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("textrofy_dl_theme") || "light";
  root.setAttribute("data-theme", savedTheme);

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  function updateThemeIcon() {
    if (!themeToggleBtn) return;
    themeToggleBtn.innerHTML = root.getAttribute("data-theme") === "dark" ? "☀️" : "🌙";
  }
  updateThemeIcon();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("textrofy_dl_theme", next);
      updateThemeIcon();
      showToast(next === "dark" ? "Dark Mode On" : "Light Mode On");
    });
  }

  // ---------- 2. Toast & Clipboard ----------
  let toastTimer = null;
  window.showToast = function (msg) {
    let toast = document.getElementById("globalToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "globalToast";
      toast.className = "toast-msg";
      document.body.appendChild(toast);
    }
    toast.textContent = String(msg).slice(0, 58);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  window.copyToClipboard = async function (text, label = "Copied!") {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(label);
    }
  };

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[m]));
  }

  // ---------- 3. Dock & Tab Navigation ----------
  const dockButtons = document.querySelectorAll("[data-tab-target]");
  const tabPanels = document.querySelectorAll(".tab-panel");

  window.switchTab = function (targetId) {
    if (!tabPanels.length) return;
    tabPanels.forEach((p) => p.classList.toggle("active", p.id === targetId));
    dockButtons.forEach((b) => {
      if (b.dataset.tabTarget) b.classList.toggle("active", b.dataset.tabTarget === targetId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  dockButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const t = btn.dataset.tabTarget;
      if (t && document.getElementById(t)) {
        e.preventDefault();
        switchTab(t);
      }
    });
  });

  // ---------- 4. Inject Ads & Sponsor From ads-config.js ----------
  function renderAdSlot(elId, htmlString) {
    const el = document.getElementById(elId);
    if (!el || !htmlString || !htmlString.trim()) return;
    el.innerHTML = htmlString;
    el.querySelectorAll("script").forEach((oldScript) => {
      const s = document.createElement("script");
      if (oldScript.src) s.src = oldScript.src;
      else s.textContent = oldScript.textContent;
      Array.from(oldScript.attributes).forEach((attr) => {
        if (attr.name !== "src") s.setAttribute(attr.name, attr.value);
      });
      oldScript.parentNode.replaceChild(s, oldScript);
    });
  }

  function initMonetization() {
    if (Array.isArray(CFG.EXTERNAL_SCRIPTS)) {
      CFG.EXTERNAL_SCRIPTS.forEach((src) => {
        if (src && src.trim()) {
          const s = document.createElement("script");
          s.src = src.trim();
          s.async = true;
          document.body.appendChild(s);
        }
      });
    }

    const slots = CFG.AD_SLOTS || {};
    renderAdSlot("adTopBanner", slots.topBanner);
    renderAdSlot("adAboveTool", slots.aboveToolBanner);
    renderAdSlot("adBelowPreview", slots.belowPreviewNative);
    renderAdSlot("adFooterBanner", slots.footerBanner);
    renderAdSlot("adDownloadModal", slots.downloadModalAd);

    const sp = CFG.SPONSOR_CARD;
    const spSlot = document.getElementById("sponsorCardSlot");
    if (sp && sp.enabled && spSlot) {
      spSlot.innerHTML = `
        <div class="card-3d" style="margin:16px 0;border-color:var(--gold-border);">
          <span class="status-pill-top">${escapeHtml(sp.badge || "Sponsored")}</span>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:1.05rem;font-weight:800;">${escapeHtml(sp.title)}</h3>
              <p style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(sp.description)}</p>
            </div>
            <a href="${escapeHtml(sp.targetUrl)}" target="_blank" rel="noopener sponsored" class="btn-3d btn-3d-gold btn-3d-sm">${escapeHtml(sp.buttonText || "Visit →")}</a>
          </div>
        </div>`;
    }
  }
  initMonetization();

  // ---------- 5. Silent Backend Pre-Warm ----------
  fetch(`${CFG.API_BASE_URL}/health`, { method: "GET" }).catch(() => {});

  // ---------- 6. Mode Switcher ----------
  let currentMode = "auto";
  const modeButtons = document.querySelectorAll("[data-dl-mode]");

  window.selectToolMode = function (mode) {
    currentMode = mode;
    modeButtons.forEach((b) => b.classList.toggle("active", b.dataset.dlMode === mode));
    const input = document.getElementById("urlInput");
    if (input && input.value.trim()) {
      inspectUrlNow();
    } else if (input) {
      input.focus();
      showToast(`Mode: ${mode.toUpperCase()}`);
    }
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectToolMode(btn.dataset.dlMode));
  });

  // ---------- 7. URL Input, Auto-Paste & Platform Detector ----------
  const urlInput = document.getElementById("urlInput");
  const btnClearUrl = document.getElementById("btnClearUrl");
  const btnPasteUrl = document.getElementById("btnPasteUrl");
  const btnFetchUrl = document.getElementById("btnFetchUrl");
  const platformBadge = document.getElementById("platformBadge");

  function detectPlatformLabel(val) {
    const u = (val || "").toLowerCase();
    if (!u.startsWith("http")) return "";
    if (u.includes("youtube.com") || u.includes("youtu.be")) return "🎬 YouTube Link Detected";
    if (u.includes("instagram.com")) return "📸 Instagram Link Detected";
    if (u.includes("facebook.com") || u.includes("fb.watch")) return "📘 Facebook Link Detected";
    if (u.includes("twitter.com") || u.includes("x.com")) return "𝕏 Twitter/X Link Detected";
    if (u.includes("vimeo.com")) return "🎞️ Vimeo Link Detected";
    if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) return "🎬 Direct Video File Detected";
    if (/\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u)) return "🎵 Direct Audio File Detected";
    if (/\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(u)) return "🖼️ Direct Image File Detected";
    if (/\.pdf(\?|$)/i.test(u)) return "📄 Direct PDF Document Detected";
    return "🌐 Web URL Detected";
  }

  function syncInputUI() {
    if (!urlInput) return;
    const val = urlInput.value.trim();
    if (btnClearUrl) btnClearUrl.style.display = val ? "grid" : "none";
    const label = detectPlatformLabel(val);
    if (platformBadge) {
      platformBadge.style.display = label ? "inline-block" : "none";
      platformBadge.textContent = label;
    }
  }

  if (urlInput) {
    urlInput.addEventListener("input", syncInputUI);
    urlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        inspectUrlNow();
      }
    });
  }

  if (btnClearUrl) {
    btnClearUrl.addEventListener("click", () => {
      urlInput.value = "";
      syncInputUI();
      clearInlineError();
      if (previewCard) previewCard.style.display = "none";
      urlInput.focus();
    });
  }

  if (btnPasteUrl) {
    btnPasteUrl.addEventListener("click", async () => {
      try {
        const clip = await navigator.clipboard.readText();
        if (clip && clip.trim()) {
          urlInput.value = clip.trim();
          syncInputUI();
          showToast("Pasted! Fetching...");
          inspectUrlNow();
        } else {
          showToast("Clipboard is empty!");
        }
      } catch {
        urlInput.focus();
        showToast("Tap box & press Paste!");
      }
    });
  }

  // ---------- 8. Inspect URL & Live Preview ----------
  const loaderBox = document.getElementById("loaderBox");
  const loaderText = document.getElementById("loaderText");
  const previewCard = document.getElementById("previewCard");
  const previewMediaBox = document.getElementById("previewMediaBox");
  const previewKindBadge = document.getElementById("previewKindBadge");
  const previewTitle = document.getElementById("previewTitle");
  const previewMeta = document.getElementById("previewMeta");
  const formatGrid = document.getElementById("formatGrid");
  const btnDownloadThumb = document.getElementById("btnDownloadThumb");
  const trimSection = document.getElementById("trimSection");
  const trimStart = document.getElementById("trimStart");
  const trimEnd = document.getElementById("trimEnd");
  const qrSection = document.getElementById("qrSection");
  const qrImg = document.getElementById("qrImg");
  const gallerySection = document.getElementById("gallerySection");
  const imageGalleryGrid = document.getElementById("imageGalleryGrid");

  let lastInspectedTitle = "textrofy-file";

  function showInlineError(msg) {
    if (!loaderBox) return;
    let errBox = document.getElementById("inlineErrBox");
    if (!errBox) {
      errBox = document.createElement("div");
      errBox.id = "inlineErrBox";
      errBox.style.cssText = "margin-top:12px;padding:12px 14px;border-radius:14px;background:#FEF2F2;border:1.5px solid #FECACA;color:#991B1B;font-size:0.84rem;font-weight:700;";
      loaderBox.parentNode.appendChild(errBox);
    }
    errBox.textContent = "⚠️ " + msg;
    errBox.style.display = "block";
  }

  function clearInlineError() {
    const errBox = document.getElementById("inlineErrBox");
    if (errBox) errBox.style.display = "none";
  }

  window.inspectUrlNow = async function () {
    if (!urlInput) return;
    const rawUrl = urlInput.value.trim();
    if (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://")) {
      showToast("Enter a valid http:// or https:// URL!");
      return;
    }

    clearInlineError();
    if (previewCard) previewCard.style.display = "none";
    if (loaderBox) loaderBox.style.display = "block";
    if (loaderText) loaderText.textContent = "Fetching preview & formats...";

    const slowTimer = setTimeout(() => {
      if (loaderBox && loaderBox.style.display === "block" && loaderText) {
        loaderText.textContent = "Waking up download engine (almost ready)...";
      }
    }, 4500);

    try {
      const apiUrl = `${CFG.API_BASE_URL}/api/inspect?url=${encodeURIComponent(rawUrl)}&mode=${encodeURIComponent(currentMode)}`;
      const res = await fetch(apiUrl);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Could not analyze this URL.");
      }

      renderPreviewResult(data, rawUrl);
      saveHistory(rawUrl, data.title || "Media File", data.kind);
    } catch (err) {
      const msg = err.message || "Error connecting to server.";
      showInlineError(msg);
      showToast("Unable to fetch URL");
    } finally {
      clearTimeout(slowTimer);
      if (loaderBox) loaderBox.style.display = "none";
    }
  };

  if (btnFetchUrl) btnFetchUrl.addEventListener("click", inspectUrlNow);

  function renderPreviewResult(data, origUrl) {
    if (!previewCard) return;
    lastInspectedTitle = data.title || "textrofy-download";
    previewTitle.textContent = lastInspectedTitle;

    const kindMap = {
      platform_video: "🎬 Video & Audio Ready",
      direct_video: "🎬 Direct Video File",
      direct_audio: "🎵 Direct Audio File",
      direct_image: "🖼️ Image Preview",
      direct_pdf: "📄 PDF Document",
      webpage: "🌐 Webpage Analyzer (PDF & Images)",
    };
    previewKindBadge.textContent = kindMap[data.kind] || "Media Ready";

    const metaParts = [];
    if (data.author) metaParts.push(data.author);
    if (data.duration) metaParts.push(`⏱ ${data.duration}`);
    if (data.size && data.size !== "Unknown") metaParts.push(`📦 ${data.size}`);
    if (data.description) metaParts.push(data.description);
    previewMeta.textContent = metaParts.join(" • ") || "Select any quality below to download.";

    previewMediaBox.innerHTML = "";
    if (data.kind === "direct_video" || (data.kind === "platform_video" && data.preview_url)) {
      previewMediaBox.innerHTML = `<video controls playsinline preload="metadata" poster="${escapeHtml(data.thumbnail || "")}" src="${escapeHtml(data.preview_url)}"></video>`;
    } else if (data.kind === "direct_audio") {
      previewMediaBox.innerHTML = `<div style="padding:18px;background:#18181B;color:#FFD426;text-align:center;"><div style="font-size:2rem;margin-bottom:8px;">🎵</div><audio controls src="${escapeHtml(data.preview_url)}"></audio></div>`;
    } else if (data.thumbnail) {
      previewMediaBox.innerHTML = `<img src="${escapeHtml(data.thumbnail)}" alt="Preview" referrerpolicy="no-referrer" />`;
    } else if (data.kind === "direct_pdf") {
      previewMediaBox.innerHTML = `<div style="padding:28px;background:#1E3A8A;color:#fff;text-align:center;"><div style="font-size:2.4rem;">📄</div><strong>PDF Ready</strong></div>`;
    } else {
      previewMediaBox.innerHTML = `<div style="padding:28px;background:#18181B;color:#FFD426;text-align:center;"><div style="font-size:2.2rem;">🔗</div><strong>Preview Ready</strong></div>`;
    }

    // Show Thumbnail button ONLY when user specifically wants Image mode
    if (btnDownloadThumb) {
      if (data.thumbnail && (currentMode === "image" || data.kind === "direct_image")) {
        btnDownloadThumb.style.display = "inline-flex";
        btnDownloadThumb.onclick = () => {
          const dlUrl = `${CFG.API_BASE_URL}/api/download?url=${encodeURIComponent(data.thumbnail)}&action=direct&title=${encodeURIComponent(lastInspectedTitle + "-thumb")}`;
          openDownloadModal(dlUrl, `${lastInspectedTitle} (Image)`);
        };
      } else {
        btnDownloadThumb.style.display = "none";
      }
    }

    if (trimSection) {
      trimSection.style.display = data.kind === "platform_video" ? "block" : "none";
    }

    formatGrid.innerHTML = "";
    (data.formats || []).forEach((fmt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "format-btn";
      btn.innerHTML = `<span>${escapeHtml(fmt.label)}</span><span>⬇</span>`;
      btn.onclick = () => {
        const targetUrl = fmt.custom_url || origUrl;
        const params = new URLSearchParams({
          url: targetUrl,
          action: fmt.action || "video",
          title: lastInspectedTitle,
        });
        if (fmt.height) params.set("height", fmt.height);
        if (fmt.bitrate) params.set("bitrate", fmt.bitrate);
        if (fmt.mute !== undefined) params.set("mute", fmt.mute);
        if (trimStart && trimStart.value.trim() && trimEnd && trimEnd.value.trim() && fmt.action === "video") {
          params.set("trim_start", trimStart.value.trim());
          params.set("trim_end", trimEnd.value.trim());
        }
        const finalDlUrl = `${CFG.API_BASE_URL}/api/download?${params.toString()}`;
        openDownloadModal(finalDlUrl, `${lastInspectedTitle} (${fmt.label})`);

        if (qrSection && qrImg) {
          qrSection.style.display = "block";
          qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(finalDlUrl)}`;
        }
      };
      formatGrid.appendChild(btn);
    });

    if (gallerySection && imageGalleryGrid) {
      if (Array.isArray(data.images) && data.images.length) {
        gallerySection.style.display = "block";
        imageGalleryGrid.innerHTML = data.images.map((imgUrl, idx) => `
          <div class="gallery-item">
            <img src="${escapeHtml(imgUrl)}" alt="Image ${idx + 1}" loading="lazy" referrerpolicy="no-referrer" />
            <div class="gallery-item-actions">
              <button type="button" class="btn-3d btn-3d-gold btn-3d-sm" style="flex:1;padding:5px;" onclick="downloadGalleryImg('${escapeHtml(imgUrl)}','direct')">⬇ Img</button>
              <button type="button" class="btn-3d btn-3d-blue btn-3d-sm" style="flex:1;padding:5px;" onclick="downloadGalleryImg('${escapeHtml(imgUrl)}','img2pdf')">PDF</button>
            </div>
          </div>`).join("");
      } else {
        gallerySection.style.display = "none";
      }
    }

    previewCard.style.display = "block";
    previewCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  window.downloadGalleryImg = function (imgUrl, action) {
    const dlUrl = `${CFG.API_BASE_URL}/api/download?url=${encodeURIComponent(imgUrl)}&action=${action}&title=${encodeURIComponent(lastInspectedTitle + "-img")}`;
    openDownloadModal(dlUrl, action === "img2pdf" ? "Image converted to PDF" : "Image File");
  };

  // ---------- 9. 5-Second Download Modal + Ads ----------
  const downloadModal = document.getElementById("downloadModal");
  const modalTimerText = document.getElementById("modalTimerText");
  const modalFileTitle = document.getElementById("modalFileTitle");
  const modalStatusMsg = document.getElementById("modalStatusMsg");
  const btnModalDirectMirror = document.getElementById("btnModalDirectMirror");
  const btnModalStartNow = document.getElementById("btnModalStartNow");
  const btnModalClose = document.getElementById("btnModalClose");

  let countdownInterval = null;
  let pendingDownloadUrl = "";

  window.openDownloadModal = function (dlUrl, label) {
    pendingDownloadUrl = dlUrl;
    const waitSec = Number(CFG.DOWNLOAD_COUNTDOWN_SECONDS ?? 5);

    if (waitSec <= 0 || !downloadModal) {
      triggerBrowserDownload(dlUrl);
      return;
    }

    if (modalFileTitle) modalFileTitle.textContent = label;
    if (btnModalDirectMirror) {
      if (CFG.DIRECT_LINK && CFG.DIRECT_LINK.enabled && CFG.DIRECT_LINK.url) {
        btnModalDirectMirror.style.display = "inline-flex";
        btnModalDirectMirror.textContent = CFG.DIRECT_LINK.buttonText || "⚡ Fast Mirror Download";
        btnModalDirectMirror.href = CFG.DIRECT_LINK.url;
      } else {
        btnModalDirectMirror.style.display = "none";
      }
    }

    let left = waitSec;
    if (modalTimerText) modalTimerText.textContent = `${left}s`;
    if (modalStatusMsg) modalStatusMsg.textContent = "Preparing your file cleanly on Textrofy Server...";
    if (btnModalStartNow) {
      btnModalStartNow.disabled = true;
      btnModalStartNow.textContent = `Please wait (${left}s)...`;
    }

    downloadModal.classList.add("open");
    clearInterval(countdownInterval);

    countdownInterval = setInterval(() => {
      left -= 1;
      if (left > 0) {
        if (modalTimerText) modalTimerText.textContent = `${left}s`;
        if (btnModalStartNow) btnModalStartNow.textContent = `Please wait (${left}s)...`;
      } else {
        clearInterval(countdownInterval);
        if (modalTimerText) modalTimerText.textContent = "✓";
        if (modalStatusMsg) modalStatusMsg.textContent = "Your download is starting! If it doesn't start, click below.";
        if (btnModalStartNow) {
          btnModalStartNow.disabled = false;
          btnModalStartNow.textContent = "⬇ Download File Now";
        }
        triggerBrowserDownload(pendingDownloadUrl);
      }
    }, 1000);
  };

  function triggerBrowserDownload(url) {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Download Started!");
  }

  if (btnModalStartNow) {
    btnModalStartNow.addEventListener("click", () => {
      if (pendingDownloadUrl) triggerBrowserDownload(pendingDownloadUrl);
    });
  }

  if (btnModalClose) {
    btnModalClose.addEventListener("click", () => {
      clearInterval(countdownInterval);
      downloadModal.classList.remove("open");
    });
  }

  // ---------- 10. Local History ----------
  const historyList = document.getElementById("historyList");
  function saveHistory(url, title, kind) {
    const key = "textrofy_dl_history";
    const items = JSON.parse(localStorage.getItem(key) || "[]").filter((i) => i.url !== url);
    items.unshift({ url, title: title.slice(0, 52), kind });
    localStorage.setItem(key, JSON.stringify(items.slice(0, 6)));
    renderHistory();
  }

  function renderHistory() {
    if (!historyList) return;
    const items = JSON.parse(localStorage.getItem("textrofy_dl_history") || "[]");
    if (!items.length) {
      historyList.innerHTML = `<p style="color:var(--text-muted);font-size:0.84rem;">No recent URLs fetched yet.</p>`;
      return;
    }
    historyList.innerHTML = items.map((it, idx) => `
      <div class="history-item">
        <div style="min-width:0;flex:1;">
          <strong>${escapeHtml(it.title)}</strong>
          <div style="font-size:0.74rem;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(it.url)}</div>
        </div>
        <button type="button" class="btn-3d btn-3d-gold btn-3d-sm" onclick="reloadHistoryUrl(${idx})">Load</button>
      </div>`).join("");
  }

  window.reloadHistoryUrl = function (idx) {
    const items = JSON.parse(localStorage.getItem("textrofy_dl_history") || "[]");
    if (!items[idx] || !urlInput) return;
    urlInput.value = items[idx].url;
    syncInputUI();
    inspectUrlNow();
  };
  renderHistory();

  // ---------- 11. Contact Form -> Email App ----------
  const contactForm = document.getElementById("textrofyContactForm");
  const subjectSelect = document.getElementById("contactSubjectSelect");
  const customSubjectWrap = document.getElementById("customSubjectWrap");
  const customSubjectInput = document.getElementById("contactCustomSubject");

  if (subjectSelect && customSubjectWrap) {
    subjectSelect.addEventListener("change", () => {
      customSubjectWrap.style.display = subjectSelect.value === "Custom" ? "block" : "none";
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const sub = subjectSelect.value;
      const custom = customSubjectInput ? customSubjectInput.value.trim() : "";
      const msg = document.getElementById("contactMessage").value.trim();
      if (!name || !msg) return showToast("Please fill name and message!");

      const finalSub = sub === "Custom" ? custom || "Support - Textrofy URL Downloader" : `${sub} - Textrofy URL Downloader`;
      const body = `Hello Jeetu Maurya (Textrofy),\n\nName: ${name}\nEmail: ${email || "Not provided"}\nTopic: ${finalSub}\n\nMessage:\n${msg}\n\nSent from: ${window.location.href}`;
      showToast("Opening Email app...");
      window.location.href = `mailto:textrofysupport@gmail.com?subject=${encodeURIComponent(finalSub)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
