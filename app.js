/* ==========================================================================
   Textrofy URL to Downloader — 3D Particle Assembly Engine (v6.0)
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
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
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

  function renderAdSlotAsync(elId, htmlString) {
    return new Promise((resolve) => {
      const el = document.getElementById(elId);
      if (!el || !htmlString || !htmlString.trim()) return resolve();

      const temp = document.createElement("div");
      temp.innerHTML = htmlString;
      const scripts = Array.from(temp.querySelectorAll("script"));
      scripts.forEach((s) => s.parentNode.removeChild(s));
      el.innerHTML = temp.innerHTML;

      let idx = 0;
      function nextScript() {
        if (idx >= scripts.length) return resolve();
        const oldS = scripts[idx++];
        const s = document.createElement("script");
        Array.from(oldS.attributes).forEach((attr) => {
          if (attr.name !== "src") s.setAttribute(attr.name, attr.value);
        });
        if (oldS.src) {
          s.src = oldS.src;
          s.onload = nextScript;
          s.onerror = nextScript;
          el.appendChild(s);
        } else {
          s.textContent = oldS.textContent;
          el.appendChild(s);
          nextScript();
        }
      }
      nextScript();
    });
  }

  async function initMonetization() {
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
    await renderAdSlotAsync("adTopBanner", slots.topBanner);
    await renderAdSlotAsync("adAboveTool", slots.aboveToolBanner);
    await renderAdSlotAsync("adBelowPreview", slots.belowPreviewNative);
    await renderAdSlotAsync("adFooterBanner", slots.footerBanner);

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

  fetch(`${CFG.API_BASE_URL}/health`, { method: "GET" }).catch(() => {});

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
    if (u.includes("pinterest.") || u.includes("pin.it")) return "📌 Pinterest Link Detected";
    if (u.includes("twitter.com") || u.includes("x.com")) return "𝕏 Twitter/X Link Detected";
    if (u.includes("vimeo.com")) return "🎞️ Vimeo Link Detected";
    if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) return "🎬 Direct Video File";
    if (/\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u)) return "🎵 Direct Audio File";
    if (/\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(u)) return "🖼️ Direct Image File";
    if (/\.pdf(\?|$)/i.test(u)) return "📄 Direct PDF Document";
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
          showToast("Pasted! Rendering...");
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

  // ---------- 3D Particle Assembly Animation ("Chhote-chhote Kan") ----------
  const particleCanvas = document.getElementById("particle3DCanvas");
  let particleRafId = null;
  let currentPctValue = 0;

  function startParticle3D() {
    if (!particleCanvas) return;
    const ctx = particleCanvas.getContext("2d");
    const W = particleCanvas.width;
    const H = particleCanvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const colors = ["#FFD426", "#22D3EE", "#F43F5E", "#A78BFA", "#34D399", "#FFFFFF"];

    // 75 glowing 3D particles assembling into a glowing center video box & play emblem
    const particles = Array.from({ length: 75 }, (_, i) => {
      const targetAngle = (i / 75) * Math.PI * 2;
      const isBox = i % 3 === 0;
      const tx = isBox ? ((i % 15) - 7) * 14 : Math.cos(targetAngle) * 46;
      const ty = isBox ? (Math.floor((i % 25) / 5) - 2) * 14 : Math.sin(targetAngle) * 28;
      return {
        angle: Math.random() * Math.PI * 2,
        radius: 65 + Math.random() * 95,
        z: Math.random() * 140 - 70,
        speed: 0.03 + Math.random() * 0.035,
        size: 1.8 + Math.random() * 2.5,
        color: colors[i % colors.length],
        tx,
        ty,
      };
    });

    cancelAnimationFrame(particleRafId);

    function drawFrame() {
      ctx.fillStyle = "rgba(11, 13, 20, 0.28)";
      ctx.fillRect(0, 0, W, H);

      const progressRatio = Math.min(Math.max(currentPctValue / 100, 0), 1);

      particles.forEach((p) => {
        p.angle += p.speed * (1 + progressRatio * 1.4);
        const swirlR = p.radius * (1 - progressRatio * 0.78);
        const sx = Math.cos(p.angle) * swirlR;
        const sy = Math.sin(p.angle) * swirlR * 0.55;
        const depthScale = 180 / (180 + p.z * (1 - progressRatio * 0.6));

        const x = cx + (sx * (1 - progressRatio * 0.65) + p.tx * (progressRatio * 0.65)) * depthScale;
        const y = cy + (sy * (1 - progressRatio * 0.65) + p.ty * (progressRatio * 0.65)) * depthScale;
        const r = Math.max(1, p.size * depthScale);

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
      });

      // Glowing assembled 3D Play Frame in center as progress rises
      ctx.shadowBlur = 14;
      ctx.shadowColor = "#FFD426";
      ctx.strokeStyle = `rgba(255, 212, 38, ${0.25 + progressRatio * 0.75})`;
      ctx.lineWidth = 2;
      const boxW = 54 + progressRatio * 26;
      const boxH = 36 + progressRatio * 14;
      ctx.strokeRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);

      // Center Play Triangle
      ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + progressRatio * 0.7})`;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - 9);
      ctx.lineTo(cx + 11, cy);
      ctx.lineTo(cx - 6, cy + 9);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      particleRafId = requestAnimationFrame(drawFrame);
    }

    drawFrame();
  }

  function stopParticle3D() {
    cancelAnimationFrame(particleRafId);
  }

  // ---------- 8. Inspect URL & Live Preview ----------
  const loaderBox = document.getElementById("loaderBox");
  const loaderText = document.getElementById("loaderText");
  const loaderPercent = document.getElementById("loaderPercent");
  const loaderFillBar = document.getElementById("loaderFillBar");
  const stepBadge1 = document.getElementById("stepBadge1");
  const stepBadge2 = document.getElementById("stepBadge2");
  const stepBadge3 = document.getElementById("stepBadge3");

  const previewCard = document.getElementById("previewCard");
  const previewMediaBox = document.getElementById("previewMediaBox");
  const previewKindBadge = document.getElementById("previewKindBadge");
  const previewTitle = document.getElementById("previewTitle");
  const previewMeta = document.getElementById("previewMeta");
  const formatGrid = document.getElementById("formatGrid");
  const btnDownloadThumb = document.getElementById("btnDownloadThumb");
  const btnShowQrDirect = document.getElementById("btnShowQrDirect");
  const trimSection = document.getElementById("trimSection");
  const trimStart = document.getElementById("trimStart");
  const trimEnd = document.getElementById("trimEnd");
  const qrSection = document.getElementById("qrSection");
  const qrImg = document.getElementById("qrImg");
  const gallerySection = document.getElementById("gallerySection");
  const imageGalleryGrid = document.getElementById("imageGalleryGrid");

  let lastInspectedTitle = "textrofy-file";
  let progressTimer = null;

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

    const setProg = (val, label, step) => {
      currentPctValue = val;
      if (loaderPercent) loaderPercent.textContent = `${Math.round(val)}%`;
      if (loaderFillBar) loaderFillBar.style.width = `${val}%`;
      if (loaderText && label) loaderText.textContent = label;
      if (stepBadge1) stepBadge1.classList.toggle("active", step >= 1);
      if (stepBadge2) stepBadge2.classList.toggle("active", step >= 2);
      if (stepBadge3) stepBadge3.classList.toggle("active", step >= 3);
    };
    setProg(8, "Connecting to Textrofy Engine...", 1);
    startParticle3D();

    clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      if (currentPctValue < 40) {
        setProg(currentPctValue + 6, "Scanning URL & streams...", 1);
      } else if (currentPctValue < 78) {
        setProg(currentPctValue + 3, "Unlocking 240p to 1080p / 4K...", 2);
      } else if (currentPctValue < 98) {
        setProg(currentPctValue + 0.6, "Assembling 3D live preview...", 3);
      }
    }, 300);

    try {
      const apiUrl = `${CFG.API_BASE_URL}/api/inspect?url=${encodeURIComponent(rawUrl)}&mode=${encodeURIComponent(currentMode)}`;
      const res = await fetch(apiUrl);
      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || "Could not analyze this URL.");

      clearInterval(progressTimer);
      setProg(100, "100% Ready!", 3);
      setTimeout(() => {
        stopParticle3D();
        if (loaderBox) loaderBox.style.display = "none";
        renderPreviewResult(data, data.resolved_url || rawUrl);
        saveHistory(rawUrl, data.title || "Media File", data.kind);
      }, 360);
    } catch (err) {
      clearInterval(progressTimer);
      stopParticle3D();
      if (loaderBox) loaderBox.style.display = "none";
      const msg = err.message || "Error connecting to server.";
      showInlineError(msg);
      showToast("Unable to fetch URL");
    }
  };

  if (btnFetchUrl) btnFetchUrl.addEventListener("click", inspectUrlNow);

  function getTierVisuals(tier) {
    switch (tier) {
      case "uhd": return { cls: "tier-uhd", ring: "ring-badge-red", bg: "#EF4444", icon: "🎬" };
      case "hd": return { cls: "tier-hd", ring: "ring-badge-gold", bg: "#F59E0B", icon: "⚡" };
      case "audio": return { cls: "tier-audio", ring: "ring-badge-purple", bg: "#8B5CF6", icon: "🎵" };
      case "image": return { cls: "tier-image", ring: "ring-badge-green", bg: "#10B981", icon: "🖼️" };
      case "pdf": return { cls: "tier-pdf", ring: "ring-badge-blue", bg: "#2563EB", icon: "📄" };
      default: return { cls: "tier-sd", ring: "ring-badge-blue", bg: "#3B82F6", icon: "📱" };
    }
  }

  function renderPreviewResult(data, origUrl) {
    if (!previewCard) return;
    lastInspectedTitle = data.title || "textrofy-download";
    previewTitle.textContent = lastInspectedTitle;

    const kindMap = {
      platform_video: "🎬 Video Ready to Play & Download",
      direct_video: "🎬 Direct Video File",
      direct_audio: "🎵 Direct Audio File",
      direct_image: "🖼️ Image Preview",
      direct_pdf: "📄 PDF Document",
      webpage: "🌐 Webpage Preview (Images & PDF)",
    };
    previewKindBadge.textContent = kindMap[data.kind] || "Media Ready";

    const metaParts = [];
    if (data.author) metaParts.push(data.author);
    if (data.duration && data.duration !== "00:00") metaParts.push(`⏱ ${data.duration}`);
    if (data.size) metaParts.push(`📦 ${data.size}`);
    if (data.description) metaParts.push(data.description);
    previewMeta.textContent = metaParts.join(" • ") || "Choose your quality below.";

    previewMediaBox.innerHTML = "";
    if (data.kind === "direct_video" || (data.kind === "platform_video" && data.preview_url)) {
      previewMediaBox.innerHTML = `
        <video controls playsinline preload="metadata" referrerpolicy="no-referrer"
          poster="${escapeHtml(data.thumbnail || "")}"
          src="${escapeHtml(data.preview_url)}"></video>`;
    } else if (data.kind === "direct_audio") {
      previewMediaBox.innerHTML = `
        <div style="padding:18px;background:#18181B;color:#FFD426;text-align:center;">
          <div style="font-size:2rem;margin-bottom:8px;">🎵</div>
          <audio controls src="${escapeHtml(data.preview_url)}"></audio>
        </div>`;
    } else if (data.thumbnail) {
      previewMediaBox.innerHTML = `<img src="${escapeHtml(data.thumbnail)}" alt="Preview" referrerpolicy="no-referrer" />`;
    } else if (data.kind === "direct_pdf") {
      previewMediaBox.innerHTML = `<div style="padding:28px;background:#1E3A8A;color:#fff;text-align:center;"><div style="font-size:2.4rem;">📄</div><strong>PDF Ready</strong></div>`;
    } else {
      previewMediaBox.innerHTML = `<div style="padding:28px;background:#18181B;color:#FFD426;text-align:center;"><div style="font-size:2.2rem;">🔗</div><strong>Preview Ready</strong></div>`;
    }

    if (btnDownloadThumb) {
      if (data.thumbnail && (currentMode === "image" || data.kind === "direct_image")) {
        btnDownloadThumb.style.display = "inline-flex";
        btnDownloadThumb.onclick = () => {
          const dlUrl = `${CFG.API_BASE_URL}/api/download?url=${encodeURIComponent(data.thumbnail)}&action=direct&title=${encodeURIComponent(lastInspectedTitle + "-img")}`;
          openDownloadModal(dlUrl, `${lastInspectedTitle} (Image)`, 5);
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
      const vis = getTierVisuals(fmt.tier || (fmt.action === "audio" ? "audio" : "hd"));
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `format-btn-3d ${vis.cls}`;
      btn.innerHTML = `
        <div class="fmt-left">
          <div class="ring-badge ring-badge-sm ${vis.ring}">
            <div class="ring-badge-inner" style="background:${vis.bg};color:#fff;font-size:1rem;">${vis.icon}</div>
          </div>
          <div>
            <div class="fmt-title">${escapeHtml(fmt.label)}</div>
            <div class="fmt-sub">${escapeHtml(fmt.sub || "Ready")}</div>
          </div>
        </div>
        <span class="fmt-dl-pill">⬇ Save</span>`;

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
        const waitTime = fmt.height && Number(fmt.height) >= 1080 ? 7 : 5;
        openDownloadModal(finalDlUrl, `${lastInspectedTitle} (${fmt.label})`, waitTime);

        if (qrSection && qrImg) {
          qrSection.style.display = "block";
          qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(finalDlUrl)}`;
        }
      };
      formatGrid.appendChild(btn);
    });

    if (btnShowQrDirect && qrSection && qrImg) {
      btnShowQrDirect.style.display = "inline-flex";
      btnShowQrDirect.onclick = () => {
        if (trimSection) {
          trimSection.style.display = "block";
          trimSection.open = true;
        }
        qrSection.style.display = "block";
        const bestDl = `${CFG.API_BASE_URL}/api/download?url=${encodeURIComponent(origUrl)}&action=video&height=720&title=${encodeURIComponent(lastInspectedTitle)}`;
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(bestDl)}`;
        qrSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
    }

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
    openDownloadModal(dlUrl, action === "img2pdf" ? "Image to PDF" : "Image File", 5);
  };

  const downloadModal = document.getElementById("downloadModal");
  const modalTimerText = document.getElementById("modalTimerText");
  const modalFileTitle = document.getElementById("modalFileTitle");
  const modalStatusMsg = document.getElementById("modalStatusMsg");
  const btnModalDirectMirror = document.getElementById("btnModalDirectMirror");
  const btnModalStartNow = document.getElementById("btnModalStartNow");
  const btnModalClose = document.getElementById("btnModalClose");

  let countdownInterval = null;
  let pendingDownloadUrl = "";
  let modalReady = false;

  function startDirectDownload(url) {
    const a = document.createElement("a");
    a.href = url;
    a.setAttribute("download", "");
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast("Download started in notification bar!");
  }

  window.openDownloadModal = function (dlUrl, label, customWait) {
    pendingDownloadUrl = dlUrl;
    modalReady = false;
    const waitSec = customWait !== undefined ? customWait : 5;

    if (modalFileTitle) modalFileTitle.textContent = label;

    if (btnModalDirectMirror) {
      if (CFG.DIRECT_LINK && CFG.DIRECT_LINK.enabled && CFG.DIRECT_LINK.url) {
        btnModalDirectMirror.style.display = "inline-flex";
        btnModalDirectMirror.textContent = `Please wait (${waitSec}s)...`;
        btnModalDirectMirror.style.pointerEvents = "none";
        btnModalDirectMirror.style.opacity = "0.65";
        btnModalDirectMirror.removeAttribute("href");
        btnModalDirectMirror.onclick = (e) => {
          e.preventDefault();
          if (!modalReady || !pendingDownloadUrl) return;
          startDirectDownload(pendingDownloadUrl);
          window.open(CFG.DIRECT_LINK.url, "_blank", "noopener");
          if (modalStatusMsg) modalStatusMsg.textContent = "✓ Downloading! Check your phone notification bar.";
        };
      } else {
        btnModalDirectMirror.style.display = "none";
      }
    }

    const modalAdSlot = document.getElementById("adDownloadModal");
    if (modalAdSlot && CFG.AD_SLOTS && CFG.AD_SLOTS.downloadModalAd && !modalAdSlot.dataset.loaded) {
      modalAdSlot.dataset.loaded = "1";
      renderAdSlotAsync("adDownloadModal", CFG.AD_SLOTS.downloadModalAd);
    }

    let left = waitSec;
    if (modalTimerText) modalTimerText.textContent = `${left}s`;
    if (modalStatusMsg) modalStatusMsg.textContent = "Preparing your download link...";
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
        if (btnModalDirectMirror && CFG.DIRECT_LINK?.enabled) {
          btnModalDirectMirror.textContent = `Please wait (${left}s)...`;
        }
      } else {
        clearInterval(countdownInterval);
        modalReady = true;
        if (modalTimerText) modalTimerText.textContent = "✓";
        if (modalStatusMsg) modalStatusMsg.textContent = "Ready! Tap Download below to save file.";
        if (btnModalStartNow) {
          btnModalStartNow.disabled = false;
          btnModalStartNow.textContent = "⬇ Download File Now";
        }
        if (btnModalDirectMirror && CFG.DIRECT_LINK?.enabled) {
          btnModalDirectMirror.textContent = CFG.DIRECT_LINK.buttonText || "⚡ Fast Mirror Download";
          btnModalDirectMirror.style.pointerEvents = "auto";
          btnModalDirectMirror.style.opacity = "1";
        }
      }
    }, 1000);
  };

  if (btnModalStartNow) {
    btnModalStartNow.addEventListener("click", () => {
      if (!modalReady || !pendingDownloadUrl) return;
      if (modalStatusMsg) modalStatusMsg.textContent = "✓ Starting download! Check your phone notification bar.";
      startDirectDownload(pendingDownloadUrl);
    });
  }

  if (btnModalClose) {
    btnModalClose.addEventListener("click", () => {
      clearInterval(countdownInterval);
      downloadModal.classList.remove("open");
    });
  }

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
