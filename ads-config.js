/* ==========================================================================
   Textrofy URL to Downloader — Live Adsterra Ads & API Config (FINAL)
   Creator: Jeetu Maurya | Support: textrofysupport@gmail.com
   ========================================================================== */

window.TEXTROFY_CONFIG = {
  // 1. LIVE RENDER BACKEND API URL
  API_BASE_URL: "https://textrofy-url-api.onrender.com",

  // 2. DEFAULT DOWNLOAD COUNTDOWN (720p/MP3/Image = 4s, 1080p/4K = 8s automatic)
  DOWNLOAD_COUNTDOWN_SECONDS: 4,

  // 3. ADSTERRA SOCIAL BAR (Floating High-CPM Ad)
  EXTERNAL_SCRIPTS: [
    "https://bauval.org/14/b176802b77eb3b7a63fb8cb2250c0e0e",
  ],

  // 4. ADSTERRA SMARTLINK (Direct Link inside Download Popup)
  DIRECT_LINK: {
    enabled: true,
    url: "https://araplhn.org/4/ed6b72a44c42a5f6f3ef9fa9ef703a05",
    buttonText: "⚡ Fast Mirror Download",
  },

  // 5. OPTIONAL SPONSOR CARD (Future mein koi sponsor mile toh true karein)
  SPONSOR_CARD: {
    enabled: false,
    badge: "Sponsored",
    title: "Promote Your Brand on Textrofy",
    description: "Reach thousands of daily downloaders on Textrofy.",
    buttonText: "Visit Sponsor →",
    targetUrl: "https://textrofy.info",
  },

  // 6. ADSTERRA BANNER & NATIVE SLOTS
  AD_SLOTS: {
    // Top Header ke neeche: Banner 320x50
    topBanner: `<script>
  atOptions = {
    'key' : '0b2192bca9d2e34ac58045619bdc325f',
    'format' : 'iframe',
    'height' : 50,
    'width' : 320,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/0b2192bca9d2e34ac58045619bdc325f"></script>`,

    aboveToolBanner: ``,

    // Preview ke neeche: Native Banner
    belowPreviewNative: `<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/9b3ebc009322d8fa5e90e971efd4f8be"></script>
<div id="container-9b3ebc009322d8fa5e90e971efd4f8be"></div>`,

    // Download Popup ke andar: Banner 300x250 (Highest Earning!)
    downloadModalAd: `<script>
  atOptions = {
    'key' : 'd5545dc7c9ad2af627799b9e49ddde34',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/d5545dc7c9ad2af627799b9e49ddde34"></script>`,

    footerBanner: ``,
  },
};
