/* ==========================================================================
   Textrofy URL to Downloader — Ads, Sponsor & API Control Center
   Creator: Jeetu Maurya | Support: textrofysupport@gmail.com
   Note: Baad mein jab bhi Ads lagane ya badalne hon, sirf isi file ko edit karein!
   ========================================================================== */

window.TEXTROFY_CONFIG = {
  // 1. AAPKA LIVE RENDER BACKEND URL (Pehle se set hai)
  API_BASE_URL: "https://textrofy-url-api.onrender.com",

  // 2. DOWNLOAD SE PEHLE COUNTDOWN (5 seconds safe & high earning ke liye best hai; 0 = turant)
  DOWNLOAD_COUNTDOWN_SECONDS: 5,

  // 3. ADSTERRA / MONETAG SCRIPTS (Social Bar, In-Page Push, Vignette, Popunder)
  // Jab ad code mile, uska <script src="YAHAN_WALA_LINK"> quotes ke andar paste karein:
  EXTERNAL_SCRIPTS: [
    // "https://example-ad-network.com/script.js",
  ],

  // 4. DIRECT LINK / SMARTLINK (Adsterra Direct Link ya Monetag Direct Link)
  // Download popup mein "Fast Mirror Download" button par yeh link khulega
  DIRECT_LINK: {
    enabled: false, // Link dalne ke baad true kar dein
    url: "",
    buttonText: "⚡ Fast Mirror Download",
  },

  // 5. SPONSOR / AFFILIATE CARD (Apna koi sponsor ad ya affiliate product lagane ke liye)
  SPONSOR_CARD: {
    enabled: false, // Dikhane ke liye true kar dein
    badge: "Sponsored",
    title: "Boost Your Brand With Textrofy",
    description: "Reach thousands of daily creators and downloaders on Textrofy.",
    buttonText: "Visit Sponsor →",
    targetUrl: "https://textrofy.info",
  },

  // 6. BANNER & NATIVE AD SLOTS (Apna Adsterra / Monetag HTML code `` ke andar lagayein)
  AD_SLOTS: {
    // Header ke neeche (728x90 / 320x50 Banner)
    topBanner: ``,

    // URL Box ke upar
    aboveToolBanner: ``,

    // Video Preview Card ke neeche (Native Banner yahan sabse zyada kamai deta hai!)
    belowPreviewNative: ``,

    // 5-Second "Preparing Download" popup ke andar (300x250 Banner)
    downloadModalAd: ``,

    // Footer ke upar
    footerBanner: ``,
  },
};
