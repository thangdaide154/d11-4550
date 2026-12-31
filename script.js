/* ==========================================================================
   ROWANTO D11 MAX — INTERACTIVE LOGIC
   ========================================================================== */

(function () {
  'use strict';

  const CONFIG = window.ROWANTO_CONFIG || {};
  const PRODUCT_CFG = CONFIG.product || {};
  const PIXEL_CFG = CONFIG.pixels || {};
  const TELEGRAM_CFG = CONFIG.telegram || {};
  const UNIT_PRICE = Number(PRODUCT_CFG.unitPrice) || 4550000;
  const PRODUCT_ID = PRODUCT_CFG.id || 'ROWANTO-D11-MAX';
  const PRODUCT_NAME = PRODUCT_CFG.name || 'Máy kéo giãn cơ lưng ROWANTO D11 MAX';
  const CURRENCY = PRODUCT_CFG.currency || 'VND';
  const DEBUG_MODE = !!CONFIG.debug;

  function logDebug() {
    if (DEBUG_MODE && typeof console !== 'undefined') {
      console.log.apply(console, ['[ROWANTO]'].concat(Array.prototype.slice.call(arguments)));
    }
  }

  function formatVND(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  /* ------------------------------------------------------------------------
     0A. UTM & CLICK-ID ATTRIBUTION CAPTURE
  ------------------------------------------------------------------------ */
  const UTM_STORAGE_KEY = 'rowanto_d11_utm_attribution';
  const TRACK_PARAMS = [
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
    'fbclid', 'ttclid', 'gclid'
  ];

  function captureAttribution() {
    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(UTM_STORAGE_KEY) || '{}') || {};
    } catch (_) {
      saved = {};
    }

    const searchParams = new URLSearchParams(window.location.search);
    TRACK_PARAMS.forEach((key) => {
      const val = searchParams.get(key);
      if (val) saved[key] = val;
    });

    if (!saved.referrer && document.referrer) {
      saved.referrer = document.referrer;
    }

    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(saved));
    } catch (_) {}

    logDebug('Attribution:', saved);
    return saved;
  }

  const attribution = captureAttribution();

  /* ------------------------------------------------------------------------
     0B. UNIFIED PIXEL LOADER & TRACKER (META / TIKTOK / GOOGLE TAG)
  ------------------------------------------------------------------------ */
  const fbIds = Array.isArray(PIXEL_CFG.facebookPixelIds)
    ? PIXEL_CFG.facebookPixelIds.map((id) => String(id).trim()).filter(Boolean)
    : [];
  const ttIds = Array.isArray(PIXEL_CFG.tiktokPixelIds)
    ? PIXEL_CFG.tiktokPixelIds.map((id) => String(id).trim()).filter(Boolean)
    : [];
  const googleTagId = String(PIXEL_CFG.googleTagId || '').trim();
  const googleAdsSendTo = String(PIXEL_CFG.googleAdsConversionSendTo || '').trim();

  function initMetaPixels() {
    if (!fbIds.length) return;
    if (!window.fbq) {
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    }
    fbIds.forEach((id) => {
      window.fbq('init', id);
      logDebug('Meta Pixel initialized:', id);
    });
    window.fbq('track', 'PageView');
  }

  function initTikTokPixels() {
    if (!ttIds.length) return;
    if (!window.ttq) {
      (function (w, d, t) {
        w.TiktokAnalyticsObject = t;
        var ttq = (w[t] = w[t] || []);
        ttq.methods = [
          'page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once',
          'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent',
          'revokeConsent', 'grantConsent'
        ];
        ttq.setAndDefer = function (target, method) {
          target[method] = function () {
            target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
          };
        };
        for (var i = 0; i < ttq.methods.length; i++) {
          ttq.setAndDefer(ttq, ttq.methods[i]);
        }
        ttq.instance = function (id) {
          var inst = ttq._i[id] || [];
          for (var n = 0; n < ttq.methods.length; n++) {
            ttq.setAndDefer(inst, ttq.methods[n]);
          }
          return inst;
        };
        ttq.load = function (id, opts) {
          var src = 'https://analytics.tiktok.com/i18n/pixel/events.js';
          ttq._i = ttq._i || {};
          ttq._i[id] = [];
          ttq._i[id]._u = src;
          ttq._t = ttq._t || {};
          ttq._t[id] = +new Date();
          ttq._o = ttq._o || {};
          ttq._o[id] = opts || {};
          var sc = d.createElement('script');
          sc.type = 'text/javascript';
          sc.async = true;
          sc.src = src + '?sdkid=' + encodeURIComponent(id) + '&lib=' + t;
          var first = d.getElementsByTagName('script')[0];
          first.parentNode.insertBefore(sc, first);
        };
      })(window, document, 'ttq');
    }
    ttIds.forEach((id) => {
      window.ttq.load(id);
      logDebug('TikTok Pixel initialized:', id);
    });
    window.ttq.page();
  }

  function initGoogleTag() {
    if (!googleTagId) return;
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
    }
    const sc = document.createElement('script');
    sc.async = true;
    sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(googleTagId);
    document.head.appendChild(sc);
    window.gtag('js', new Date());
    window.gtag('config', googleTagId);
    logDebug('Google Tag initialized:', googleTagId);
  }

  const RowantoTracker = {
    checkoutTracked: false,

    trackViewContent() {
      const payload = {
        content_ids: [PRODUCT_ID],
        content_name: PRODUCT_NAME,
        content_type: 'product',
        value: UNIT_PRICE,
        currency: CURRENCY
      };
      if (window.fbq && fbIds.length) window.fbq('track', 'ViewContent', payload);
      if (window.ttq && ttIds.length) {
        window.ttq.track('ViewContent', {
          content_id: PRODUCT_ID,
          content_name: PRODUCT_NAME,
          content_type: 'product',
          value: UNIT_PRICE,
          currency: CURRENCY
        });
      }
      if (window.gtag && googleTagId) {
        window.gtag('event', 'view_item', {
          currency: CURRENCY,
          value: UNIT_PRICE,
          items: [{ item_id: PRODUCT_ID, item_name: PRODUCT_NAME, price: UNIT_PRICE, quantity: 1 }]
        });
      }
      logDebug('Pixel ViewContent:', payload);
    },

    trackInitiateCheckout(sourceLabel) {
      if (this.checkoutTracked) return;
      this.checkoutTracked = true;
      const payload = {
        content_ids: [PRODUCT_ID],
        content_name: PRODUCT_NAME,
        content_type: 'product',
        num_items: 1,
        value: UNIT_PRICE,
        currency: CURRENCY
      };
      if (window.fbq && fbIds.length) window.fbq('track', 'InitiateCheckout', payload);
      if (window.ttq && ttIds.length) {
        window.ttq.track('InitiateCheckout', {
          content_id: PRODUCT_ID,
          content_name: PRODUCT_NAME,
          quantity: 1,
          value: UNIT_PRICE,
          currency: CURRENCY
        });
      }
      if (window.gtag && googleTagId) {
        window.gtag('event', 'begin_checkout', {
          currency: CURRENCY,
          value: UNIT_PRICE,
          items: [{ item_id: PRODUCT_ID, item_name: PRODUCT_NAME, price: UNIT_PRICE, quantity: 1 }]
        });
      }
      logDebug('Pixel InitiateCheckout:', sourceLabel, payload);
    },

    trackContact() {
      if (window.fbq && fbIds.length) window.fbq('track', 'Contact');
      if (window.ttq && ttIds.length) window.ttq.track('Contact');
      if (window.gtag && googleTagId) window.gtag('event', 'contact', { method: 'phone' });
      logDebug('Pixel Contact (Hotline)');
    },

    trackOrderSubmitted(order) {
      const eventId = order.orderCode;
      const fbPayload = {
        content_ids: [PRODUCT_ID],
        content_name: PRODUCT_NAME,
        content_type: 'product',
        num_items: order.quantity,
        value: order.totalAmount,
        currency: CURRENCY
      };
      const ttPayload = {
        content_id: PRODUCT_ID,
        content_name: PRODUCT_NAME,
        content_type: 'product',
        quantity: order.quantity,
        value: order.totalAmount,
        currency: CURRENCY
      };

      if (window.fbq && fbIds.length) {
        window.fbq('track', 'Lead', fbPayload, { eventID: eventId + '-lead' });
        if (PRODUCT_CFG.firePurchaseOnSubmit !== false) {
          window.fbq('track', 'Purchase', fbPayload, { eventID: eventId });
        }
      }
      if (window.ttq && ttIds.length) {
        window.ttq.track('SubmitForm', ttPayload, { event_id: eventId + '-lead' });
        if (PRODUCT_CFG.firePurchaseOnSubmit !== false) {
          window.ttq.track('CompletePayment', ttPayload, { event_id: eventId });
        }
      }
      if (window.gtag && googleTagId) {
        window.gtag('event', 'generate_lead', {
          currency: CURRENCY,
          value: order.totalAmount,
          transaction_id: eventId
        });
        if (PRODUCT_CFG.firePurchaseOnSubmit !== false) {
          window.gtag('event', 'purchase', {
            transaction_id: eventId,
            currency: CURRENCY,
            value: order.totalAmount,
            items: [{ item_id: PRODUCT_ID, item_name: PRODUCT_NAME, price: UNIT_PRICE, quantity: order.quantity }]
          });
        }
        if (googleAdsSendTo) {
          window.gtag('event', 'conversion', {
            send_to: googleAdsSendTo,
            value: order.totalAmount,
            currency: CURRENCY,
            transaction_id: eventId
          });
        }
      }
      logDebug('Pixel Order Conversion:', order);
    }
  };

  initMetaPixels();
  initTikTokPixels();
  initGoogleTag();
  RowantoTracker.trackViewContent();

  // Wire CTA & Hotline click tracking
  document.querySelectorAll('a[href="#order-form"]').forEach((link) => {
    link.addEventListener('click', () => RowantoTracker.trackInitiateCheckout('cta_click'));
  });
  document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
    link.addEventListener('click', () => RowantoTracker.trackContact());
  });

  /* ------------------------------------------------------------------------
     0C. GOOGLE SHEETS & TELEGRAM ORDER DISPATCHER
  ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function buildTelegramMessage(order) {
    const lines = [
      '🧧 <b>ĐƠN HÀNG MỚI — ROWANTO D11 MAX (TẾT 2027)</b>',
      '━━━━━━━━━━━━━━━━━━',
      `🧾 <b>Mã đơn:</b> <code>${escapeHtml(order.orderCode)}</code>`,
      `⏰ <b>Thời gian:</b> ${escapeHtml(order.submittedAtVN)}`,
      `👤 <b>Khách hàng:</b> ${escapeHtml(order.name)}`,
      `📞 <b>SĐT/Zalo:</b> <code>${escapeHtml(order.phone)}</code>`,
      `📍 <b>Địa chỉ:</b> ${escapeHtml(order.address)}`,
      `📦 <b>Số lượng:</b> ${order.quantity} máy`,
      `💰 <b>Tổng tiền:</b> <b>${escapeHtml(order.totalFormatted)}</b>`,
      `🎁 <b>Thiệp Tết 2027:</b> ${order.giftWrap ? 'Có gói kèm miễn phí' : 'Không'}`,
      `🛡️ <b>Quyền lợi:</b> ${escapeHtml(order.perksSummary)}`
    ];
    const utmStr = [order.utm_source, order.utm_medium, order.utm_campaign, order.utm_content].filter(Boolean).join(' / ');
    if (utmStr) {
      lines.push(`📣 <b>Nguồn Ads:</b> ${escapeHtml(utmStr)}`);
    }
    return lines.join('\n');
  }

  async function dispatchOrderIntegrations(order) {
    const tasks = [];

    // 1. Lưu backup cục bộ vào localStorage (phòng rớt mạng)
    try {
      const backupKey = 'rowanto_d11_orders_backup';
      const existing = JSON.parse(localStorage.getItem(backupKey) || '[]');
      existing.unshift(order);
      localStorage.setItem(backupKey, JSON.stringify(existing.slice(0, 20)));
    } catch (_) {}

    // 2. Gửi về Google Sheets (tương thích 100% với Web App dự án D26 Signature & lixidt09)
    const sheetUrl = String(CONFIG.googleSheetWebAppUrl || '').trim();
    if (sheetUrl) {
      tasks.push(
        (async () => {
          const bodyStr = JSON.stringify(order);
          try {
            const res = await fetch(sheetUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: bodyStr,
              keepalive: true
            });
            logDebug('Dispatched to Google Sheet:', res.status, res.type);
          } catch (_) {
            try {
              await fetch(sheetUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: bodyStr,
                keepalive: true
              });
              logDebug('Dispatched to Google Sheet (no-cors fallback)');
            } catch (err) {
              logDebug('Google Sheet error:', err);
            }
          }
        })()
      );
    }

    // 3. Gửi trực tiếp về Telegram từ trình duyệt (dùng URLSearchParams tránh CORS preflight trên mobile)
    const tgToken = String(TELEGRAM_CFG.botToken || '').trim();
    const tgChatId = String(TELEGRAM_CFG.chatId || '').trim();
    if (TELEGRAM_CFG.directSend && tgToken && tgChatId) {
      const tgUrl = `https://api.telegram.org/bot${encodeURIComponent(tgToken)}/sendMessage`;
      const tgParams = new URLSearchParams({
        chat_id: tgChatId,
        text: buildTelegramMessage(order),
        parse_mode: 'HTML',
        disable_web_page_preview: 'true'
      });
      tasks.push(
        fetch(tgUrl, {
          method: 'POST',
          body: tgParams,
          keepalive: true
        })
          .then(() => logDebug('Dispatched directly to Telegram'))
          .catch(() =>
            fetch(tgUrl, {
              method: 'POST',
              mode: 'no-cors',
              body: tgParams,
              keepalive: true
            }).catch((err) => logDebug('Telegram direct error:', err))
          )
      );
    }

    if (tasks.length) {
      await Promise.race([
        Promise.allSettled(tasks),
        new Promise((resolve) => setTimeout(resolve, 1800))
      ]);
    }
  }

  /* ------------------------------------------------------------------------
     1. TET DELIVERY COUNTDOWN TIMER
  ------------------------------------------------------------------------ */
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');

  if (cdHours && cdMins && cdSecs) {
    const STORAGE_KEY = 'rowanto_d11_tet2027_end';
    let endTime = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
    const now = Date.now();
    if (!endTime || endTime - now < 15 * 60 * 1000) {
      endTime = now + (6 * 3600 + 48 * 60 + 25) * 1000;
      try { localStorage.setItem(STORAGE_KEY, String(endTime)); } catch (_) {}
    }

    const updateTimer = () => {
      let diff = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      if (diff === 0) {
        endTime = Date.now() + 6 * 3600 * 1000;
        diff = 6 * 3600;
      }
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      cdHours.textContent = String(h).padStart(2, '0');
      cdMins.textContent = String(m).padStart(2, '0');
      cdSecs.textContent = String(s).padStart(2, '0');
      const secBox = cdSecs.closest('.cd-unit');
      if (secBox) {
        secBox.classList.remove('is-ticking');
        void secBox.offsetWidth;
        secBox.classList.add('is-ticking');
      }
    };

    updateTimer();
    setInterval(updateTimer, 1000);
  }

  /* ------------------------------------------------------------------------
     2. 4 CORE TECHNOLOGIES INTERACTIVE SHOWCASE (ROWANTO D11 MAX)
  ------------------------------------------------------------------------ */
  const TECH_DATA = [
    {
      badge: 'ĐỘNG CƠ ĐIỆN THẾ HỆ MỚI',
      title: 'SMART STRETCH — Động cơ êm ái, chuyển động mượt',
      lead: 'Vận hành hoàn toàn bằng điện với điều khiển điện tử cầm tay trực quan — không cần dùng sức quay tay, phù hợp cả người lớn tuổi.',
      bullets: [
        'Lực kéo ổn định, chuyển động mượt mà không giật cục',
        'Điều khiển điện tử cầm tay chủ động tăng giảm theo cảm nhận cơ thể',
        'Vận hành êm dịu, thoải mái thư giãn mỗi ngày tại nhà'
      ],
      img: 'assets/images/tech-smart-stretch.jpg',
      alt: 'Động cơ Smart Stretch êm ái trên máy kéo giãn ROWANTO D11 MAX',
      caption: 'ĐỘNG CƠ SMART STRETCH — Lực kéo ổn định, chuyển động mượt mà êm ái'
    },
    {
      badge: 'CƠ CHẾ KÉO GIÃN ĐIỆN TỰ ĐỘNG',
      title: 'KÉO GIÃN TỰ ĐỘNG — Giảm áp lực vùng lưng & cột sống',
      lead: 'Lực kéo điện phân bổ đều hai chiều giúp thả lỏng vùng lưng – thắt lưng tự nhiên, mang lại cảm giác nhẹ nhõm sau ngày dài.',
      bullets: [
        'Hỗ trợ giãn đều các đốt sống, giảm cảm giác căng cứng vùng lưng',
        'Kéo giãn hoàn toàn tự động theo nhịp êm ái, dễ làm quen',
        'Thư giãn chủ động 10–15 phút mỗi tối ngay tại nhà'
      ],
      img: 'assets/images/tech-electric-mechanism.jpg',
      alt: 'Minh họa cơ chế kéo giãn điện tự động giảm áp lực lưng ROWANTO D11 MAX',
      caption: 'CƠ CHẾ KÉO GIÃN ĐIỆN — Kéo giãn tự động, hỗ trợ giảm áp lực lưng'
    },
    {
      badge: 'MASSAGE ĐA ĐIỂM 3 × 3',
      title: '9 CON LĂN MASSAGE LƯNG — Xoa bóp cơ học & kéo giãn',
      lead: 'Cụm 9 con lăn massage bố trí khoa học 3 × 3 ngay trên đệm lưng, kết hợp đồng thời xoa bóp cơ học và kéo giãn sâu.',
      bullets: [
        '9 con lăn gờ nổi đa điểm ôm trọn vùng lưng – thắt lưng',
        'Tác động xoa bóp cơ học giúp giải tỏa căng mỏi cơ êm dịu',
        'Tận hưởng trọn vẹn kéo giãn + massage chỉ trong một lần nằm'
      ],
      img: 'assets/images/tech-9-rollers.jpg',
      alt: '9 con lăn massage lưng đa điểm 3x3 trên ROWANTO D11 MAX',
      caption: '9 CON LĂN MASSAGE LƯNG ĐA ĐIỂM — Kết hợp xoa bóp cơ học và kéo giãn'
    },
    {
      badge: 'CON LĂN TRỢ LỰC THÔNG MINH',
      title: 'SMART ROLL — Nâng đỡ & kéo giãn dọc thân máy',
      lead: 'Hệ thống con lăn đệm mềm nâng đỡ phần thân dưới, dẫn hướng mượt mà theo chuyển động kéo giãn dọc trục thân máy.',
      bullets: [
        'Giảm ma sát khi vận hành, phân bổ lực kéo đều dọc thân máy',
        'Đệm con lăn êm ái nâng đỡ cơ thể tự nhiên và vững vàng',
        'Tối ưu cảm giác dễ chịu trong suốt quá trình thư giãn'
      ],
      img: 'assets/images/tech-smartroll.jpg',
      alt: 'Hệ thống con lăn Smart Roll nâng đỡ và kéo giãn dọc thân máy ROWANTO D11 MAX',
      caption: 'CON LĂN SMART ROLL — Hệ thống con lăn nâng đỡ & kéo giãn dọc thân máy'
    }
  ];

  let activeTechIdx = 0;
  const techTabs = document.querySelectorAll('.tech-tab');
  const techImage = document.getElementById('techImage');
  const techLightboxTrigger = document.getElementById('techLightboxTrigger');
  const techCounter = document.getElementById('techCounter');
  const techBadge = document.getElementById('techBadge');
  const techTitle = document.getElementById('techTitle');
  const techLead = document.getElementById('techLead');
  const techBullets = document.getElementById('techBullets');
  const techDots = document.querySelectorAll('#techDots span');

  function renderTech(index) {
    activeTechIdx = (index + TECH_DATA.length) % TECH_DATA.length;
    const item = TECH_DATA[activeTechIdx];

    techTabs.forEach((t, i) => {
      t.classList.toggle('is-active', i === activeTechIdx);
      t.setAttribute('aria-selected', i === activeTechIdx ? 'true' : 'false');
    });

    techDots.forEach((d, i) => d.classList.toggle('is-active', i === activeTechIdx));

    if (techImage) {
      techImage.style.opacity = '0.35';
      setTimeout(() => {
        techImage.src = item.img;
        techImage.alt = item.alt;
        techImage.style.opacity = '1';
      }, 110);
    }
    if (techLightboxTrigger) {
      techLightboxTrigger.setAttribute('data-lightbox', item.img);
      techLightboxTrigger.setAttribute('data-caption', item.caption);
    }
    if (techCounter) techCounter.textContent = `${activeTechIdx + 1} / ${TECH_DATA.length}`;
    if (techBadge) techBadge.textContent = item.badge;
    if (techTitle) techTitle.textContent = item.title;
    if (techLead) techLead.textContent = item.lead;
    if (techBullets) {
      techBullets.innerHTML = item.bullets.map((b) => `<li>${b}</li>`).join('');
    }
  }

  techTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      renderTech(parseInt(tab.getAttribute('data-tech') || '0', 10));
    });
  });

  const techPrev = document.getElementById('techPrev');
  const techNext = document.getElementById('techNext');
  if (techPrev) techPrev.addEventListener('click', () => renderTech(activeTechIdx - 1));
  if (techNext) techNext.addEventListener('click', () => renderTech(activeTechIdx + 1));

  /* ------------------------------------------------------------------------
     2B. 3 ERGONOMIC UPGRADES SWITCHER (75CM CUSHION / SILKY NECK / UFIT SOFT)
  ------------------------------------------------------------------------ */
  const ERGO_DATA = [
    {
      tag: 'ĐỆM LƯNG NÂNG CẤP • DÀI 75 CM',
      title: 'Đệm lưng cải tiến dài 75cm — Êm ái trải dài, tận hưởng trọn vẹn',
      desc: 'Mặt đệm da cao cấp được mở rộng chiều dài lên tới 75cm giúp nâng đỡ trọn vẹn vùng lưng trên – thắt lưng, tích hợp sẵn cụm 9 con lăn massage ngay dưới lưng.',
      img: 'assets/images/detail-cushion-75cm.jpg',
      alt: 'Đệm lưng cải tiến dài 75cm trên máy kéo giãn ROWANTO D11 MAX',
      caption: 'Đệm lưng cải tiến dài 75cm — Êm ái trải dài, tận hưởng trọn vẹn'
    },
    {
      tag: 'ĐAI CỐ ĐỊNH CỔ DA SILKY',
      title: 'Đai cố định cổ da Silky — Mềm mại như lụa, êm ái từng điểm chạm',
      desc: 'Thiết kế đai cổ da Silky cao cấp ôm vừa vặn vùng cằm – gáy, đường may tinh tế không gây hằn đau, hỗ trợ giữ trục cổ ổn định và dễ chịu khi kéo giãn.',
      img: 'assets/images/detail-silky-neck.jpg',
      alt: 'Đai cố định cổ da Silky êm ái trên ROWANTO D11 MAX',
      caption: 'Đai cố định cổ da Silky — Mềm mại như lụa, êm ái từng điểm chạm'
    },
    {
      tag: 'HỆ THỐNG KHÓA CỔ CHÂN UFIT SOFT',
      title: 'Khóa cổ chân UFit Soft — Đệm mềm cải tiến, vững chắc & dễ thao tác',
      desc: 'Cơ cấu tay gạt khóa cổ chân chắc chắn kết hợp đệm mút UFit Soft dày êm ôm giữ hai cổ chân ổn định, hạn chế xô lệch và cực kỳ nhẹ nhàng cho người lớn tuổi.',
      img: 'assets/images/detail-ufit-soft.jpg',
      alt: 'Hệ thống khóa cổ chân UFit Soft đệm mềm cải tiến trên ROWANTO D11 MAX',
      caption: 'Hệ thống khóa cổ chân UFit Soft — Đệm mềm cải tiến, êm ái từng điểm chạm'
    }
  ];

  const ergoTabs = document.querySelectorAll('[data-ergo]');
  const ergoImage = document.getElementById('ergoImage');
  const ergoLightboxTrigger = document.getElementById('ergoLightboxTrigger');
  const ergoTag = document.getElementById('ergoTag');
  const ergoTitle = document.getElementById('ergoTitle');
  const ergoDesc = document.getElementById('ergoDesc');

  ergoTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-ergo') || '0', 10);
      const item = ERGO_DATA[idx] || ERGO_DATA[0];
      ergoTabs.forEach((b, i) => {
        b.classList.toggle('is-active', i === idx);
        b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
      if (ergoImage) {
        ergoImage.style.opacity = '0.35';
        setTimeout(() => {
          ergoImage.src = item.img;
          ergoImage.alt = item.alt;
          ergoImage.style.opacity = '1';
        }, 110);
      }
      if (ergoLightboxTrigger) {
        ergoLightboxTrigger.setAttribute('data-lightbox', item.img);
        ergoLightboxTrigger.setAttribute('data-caption', item.caption);
      }
      if (ergoTag) ergoTag.textContent = item.tag;
      if (ergoTitle) ergoTitle.textContent = item.title;
      if (ergoDesc) ergoDesc.textContent = item.desc;
    });
  });

  /* ------------------------------------------------------------------------
     3. COMPARISON & BENEFITS TABS
  ------------------------------------------------------------------------ */
  const compareTabs = document.querySelectorAll('[data-compare-tab]');
  compareTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-compare-tab');
      compareTabs.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      document.querySelectorAll('.compare-pane').forEach((pane) => {
        pane.classList.toggle('is-active', pane.id === 'compare-' + target);
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. FAQ ACCORDION
  ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item').forEach((el) => {
        el.classList.remove('is-open');
        const btn = el.querySelector('.faq-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. IMAGE LIGHTBOX (TAP TO INSPECT PRODUCT DETAILS)
  ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Ảnh sản phẩm ROWANTO D11 MAX';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.getAttribute('data-lightbox');
      const cap = el.getAttribute('data-caption') || '';
      if (src) openLightbox(src, cap);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     6. ORDER FORM QUANTITY, VALIDATION & RECEIPT MODAL
  ------------------------------------------------------------------------ */
  const qtyMinus = document.getElementById('qtyMinus');
  const qtyPlus = document.getElementById('qtyPlus');
  const qtyValue = document.getElementById('qtyValue');
  const orderTotalPrice = document.getElementById('orderTotalPrice');
  const submitBtnPrice = document.getElementById('submitBtnPrice');
  const checkoutForm = document.getElementById('checkoutForm');
  const formError = document.getElementById('formError');

  const orderModal = document.getElementById('orderModal');
  const closeOrderModal = document.getElementById('closeOrderModal');
  const receiptCode = document.getElementById('receiptCode');
  const receiptName = document.getElementById('receiptName');
  const receiptPhone = document.getElementById('receiptPhone');
  const receiptQty = document.getElementById('receiptQty');
  const receiptTotal = document.getElementById('receiptTotal');
  const receiptGiftWrap = document.getElementById('receiptGiftWrap');

  let qty = 1;
  let isSubmitting = false;

  function updateOrderTotals() {
    const total = formatVND(qty * UNIT_PRICE);
    if (qtyValue) qtyValue.value = String(qty);
    if (orderTotalPrice) orderTotalPrice.textContent = total;
    if (submitBtnPrice) submitBtnPrice.textContent = total;
  }

  if (qtyMinus) {
    qtyMinus.addEventListener('click', () => {
      if (qty > 1) {
        qty -= 1;
        updateOrderTotals();
      }
    });
  }

  if (qtyPlus) {
    qtyPlus.addEventListener('click', () => {
      if (qty < 10) {
        qty += 1;
        updateOrderTotals();
      }
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('focusin', () => {
      RowantoTracker.trackInitiateCheckout('form_focus');
    }, { once: true });

    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      const name = (document.getElementById('customerName')?.value || '').trim();
      const phoneRaw = (document.getElementById('customerPhone')?.value || '').trim();
      const address = (document.getElementById('customerAddress')?.value || '').trim();
      const giftWrapChecked = !!document.getElementById('giftWrap')?.checked;

      const phoneDigits = phoneRaw.replace(/\D/g, '');

      if (name.length < 2) {
        formError.textContent = 'Vui lòng nhập họ và tên người nhận hàng.';
        document.getElementById('customerName')?.focus();
        return;
      }

      if (phoneDigits.length < 9 || phoneDigits.length > 11) {
        formError.textContent = 'Vui lòng nhập số điện thoại hợp lệ (10 số) để chuyên viên liên hệ.';
        document.getElementById('customerPhone')?.focus();
        return;
      }

      if (address.length < 5) {
        formError.textContent = 'Vui lòng nhập địa chỉ nhận hàng để giao kịp trước Tết 2027.';
        document.getElementById('customerAddress')?.focus();
        return;
      }

      formError.textContent = '';
      isSubmitting = true;

      const submitBtn = checkoutForm.querySelector('button[type="submit"]');
      const submitMainSpan = submitBtn?.querySelector('.btn-gold-primary__main');
      const prevMainHTML = submitMainSpan ? submitMainSpan.innerHTML : '';
      if (submitBtn) submitBtn.disabled = true;
      if (submitMainSpan) submitMainSpan.textContent = 'ĐANG GỬI ĐƠN HÀNG...';

      const randomCode = 'RWT-D11-' + Math.floor(1000 + Math.random() * 9000);
      const cleanPhone = phoneRaw.replace(/[\s.-]/g, '');
      const totalAmount = qty * UNIT_PRICE;
      const totalFormatted = formatVND(totalAmount);

      const utmTag = [attribution.utm_source, attribution.utm_campaign].filter(Boolean).join('/');
      const prizeLabelParts = [
        `D11 MAX x${qty} (${totalFormatted})`,
        `ĐC: ${address}`,
        giftWrapChecked ? 'Thiệp Tết 2027' : '',
        `Mã: ${randomCode}`,
        utmTag ? `UTM: ${utmTag}` : ''
      ].filter(Boolean);

      const orderPayload = {
        orderCode: randomCode,
        submittedAtISO: new Date().toISOString(),
        submittedAtVN: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
        name,
        phone: cleanPhone,
        prizeLabel: prizeLabelParts.join(' | '), // Tương thích trực tiếp cột 4 của Web App lixidt09 & D26
        address,
        productId: PRODUCT_ID,
        productName: PRODUCT_NAME,
        quantity: qty,
        unitPrice: UNIT_PRICE,
        totalAmount,
        totalFormatted,
        giftWrap: giftWrapChecked,
        perksSummary: 'Đồng hành 1:1 (30N) + BH 24 Tháng + 1 đổi 1 (15N) + Bảo trì 5 năm',
        pageUrl: window.location.href,
        utm_source: attribution.utm_source || '',
        utm_medium: attribution.utm_medium || '',
        utm_campaign: attribution.utm_campaign || '',
        utm_content: attribution.utm_content || '',
        utm_term: attribution.utm_term || '',
        fbclid: attribution.fbclid || '',
        ttclid: attribution.ttclid || '',
        gclid: attribution.gclid || '',
        referrer: attribution.referrer || ''
      };

      // Bắn sự kiện Pixel chuyển đổi + gửi dữ liệu về Google Sheets & Telegram
      RowantoTracker.trackOrderSubmitted(orderPayload);
      await dispatchOrderIntegrations(orderPayload);

      if (submitBtn) submitBtn.disabled = false;
      if (submitMainSpan && prevMainHTML) submitMainSpan.innerHTML = prevMainHTML;
      isSubmitting = false;

      if (receiptCode) receiptCode.textContent = randomCode;
      if (receiptName) receiptName.textContent = name;
      if (receiptPhone) receiptPhone.textContent = phoneRaw;
      if (receiptQty) receiptQty.textContent = `${qty} × ROWANTO D11 MAX`;
      if (receiptTotal) receiptTotal.textContent = totalFormatted;
      if (receiptGiftWrap) {
        receiptGiftWrap.style.display = giftWrapChecked ? 'block' : 'none';
      }

      if (orderModal) {
        orderModal.classList.add('is-open');
        orderModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
      if (typeof window.triggerTetFireworkCelebration === 'function') {
        window.triggerTetFireworkCelebration();
      }
    });
  }

  function closeModal() {
    if (!orderModal) return;
    orderModal.classList.remove('is-open');
    orderModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (closeOrderModal) closeOrderModal.addEventListener('click', closeModal);
  if (orderModal) {
    orderModal.addEventListener('click', (e) => {
      if (e.target === orderModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeModal();
    }
  });

  /* ------------------------------------------------------------------------
     7. SCROLL REVEAL OBSERVER & AUTO-HIDE STICKY BAR NEAR ORDER FORM
  ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const stickyBar = document.getElementById('stickyBar');
  const orderFormSection = document.getElementById('order-form');
  if (stickyBar && orderFormSection && 'IntersectionObserver' in window) {
    const stickyIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          stickyBar.classList.toggle('is-hidden', entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    stickyIo.observe(orderFormSection);
  }

  /* ------------------------------------------------------------------------
     7B. FOCAL POINT KINETIC ATTENTION: COUNT-UP & ROLLING POLICY SPOTLIGHT
  ------------------------------------------------------------------------ */
  const prefersReducedForMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Smooth count-up when key numbers (4.550.000đ, 24, 15, 05, 30) scroll into view
  const countEls = document.querySelectorAll('[data-countup]');
  if (!prefersReducedForMotion && countEls.length && 'IntersectionObserver' in window) {
    const animateCount = (el) => {
      const target = parseInt(el.getAttribute('data-countup') || '0', 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const pad = parseInt(el.getAttribute('data-pad') || '0', 10);
      const isCurrency = target >= 100000;
      const startVal = isCurrency ? Math.floor(target * 0.72) : 0;
      const duration = isCurrency ? 950 : 750;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startVal + (target - startVal) * eased);
        if (isCurrency) {
          el.textContent = current.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + suffix;
        } else {
          el.textContent = (pad ? String(current).padStart(pad, '0') : String(current)) + suffix;
        }
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    };

    const countIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    countEls.forEach((el) => countIo.observe(el));
  }

  // Rolling Golden Spotlight cycling smoothly across the 4 Brand Policy Pillars
  const policyPillars = document.querySelectorAll('#policyGrid .policy-pillar');
  if (!prefersReducedForMotion && policyPillars.length === 4) {
    let spotlightIdx = 0;
    setInterval(() => {
      if (document.hidden) return;
      spotlightIdx = (spotlightIdx + 1) % policyPillars.length;
      policyPillars.forEach((card, i) => {
        card.classList.toggle('is-spotlight', i === spotlightIdx);
      });
    }, 2200);
  }

  /* ------------------------------------------------------------------------
     8. LUXURY TET 2027 FIREWORKS ENGINE (LIGHTWEIGHT 60FPS CANVAS)
  ------------------------------------------------------------------------ */
  const fwCanvas = document.getElementById('tetFireworksCanvas');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (fwCanvas && !prefersReducedMotion) {
    const ctx = fwCanvas.getContext('2d');
    const COLORS = [
      '#FFE9A3', // Champagne gold
      '#F8CA57', // Royal gold
      '#FFF8DE', // Warm ivory spark
      '#FF8C42', // D11 signature sunset orange
      '#7DD3FC', // Sapphire ice spark
      '#F59E0B'  // Warm amber gold
    ];

    let width = 0;
    let height = 0;
    let dpr = 1;
    const particles = [];
    const rockets = [];

    function resizeCanvas() {
      const rect = fwCanvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || Math.min(window.innerWidth, 480);
      height = rect.height || window.innerHeight;
      fwCanvas.width = Math.floor(width * dpr);
      fwCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function createBurst(x, y, intensity) {
      const count = intensity === 'big' ? 42 : 28;
      const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      const secondaryColor = COLORS[Math.floor(Math.random() * COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = (intensity === 'big' ? 1.8 : 1.3) + Math.random() * (intensity === 'big' ? 3.2 : 2.3);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.012,
          radius: 1.2 + Math.random() * 1.9,
          color: i % 3 === 0 ? secondaryColor : baseColor,
          twinkle: Math.random() > 0.45
        });
      }

      // Soft golden halo flash
      particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        alpha: 0.55,
        decay: 0.04,
        radius: intensity === 'big' ? 26 : 18,
        color: '#FFE79E',
        isGlow: true
      });
    }

    function launchRocket(targetXRatio, targetYRatio, intensity) {
      const startX = width * (targetXRatio !== undefined ? targetXRatio : (0.14 + Math.random() * 0.72));
      const targetY = height * (targetYRatio !== undefined ? targetYRatio : (0.14 + Math.random() * 0.34));
      rockets.push({
        x: startX,
        y: height * 0.62 + Math.random() * height * 0.16,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(5.4 + Math.random() * 2.2),
        targetY,
        intensity: intensity || 'normal',
        color: '#FFE599'
      });
    }

    // Opening festive volley
    setTimeout(() => createBurst(width * 0.22, height * 0.2, 'normal'), 450);
    setTimeout(() => createBurst(width * 0.78, height * 0.17, 'big'), 1100);
    setTimeout(() => createBurst(width * 0.5, height * 0.28, 'normal'), 1950);

    // Periodic ambient Tet fireworks every ~3.4s
    setInterval(() => {
      if (document.hidden) return;
      if (particles.length > 160) return;
      if (Math.random() > 0.35) {
        launchRocket();
      } else {
        createBurst(width * (0.15 + Math.random() * 0.7), height * (0.14 + Math.random() * 0.38), 'normal');
      }
    }, 3400);

    // Extra celebratory bursts on successful order submission
    window.triggerTetFireworkCelebration = function () {
      createBurst(width * 0.25, height * 0.22, 'big');
      setTimeout(() => createBurst(width * 0.75, height * 0.2, 'big'), 260);
      setTimeout(() => createBurst(width * 0.5, height * 0.15, 'big'), 540);
    };

    function tick() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        // Update rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.04;

          ctx.save();
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = r.color;
          ctx.shadowColor = '#FFD766';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.restore();

          if (r.y <= r.targetY || r.vy >= -0.8) {
            createBurst(r.x, r.y, r.intensity);
            rockets.splice(i, 1);
          }
        }

        // Update burst particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }

          if (p.isGlow) {
            ctx.save();
            const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
            grad.addColorStop(0, `rgba(255, 238, 175, ${p.alpha * 0.7})`);
            grad.addColorStop(1, 'rgba(255, 215, 102, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            p.radius += 1.2;
            continue;
          }

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.982;
          p.vy = p.vy * 0.982 + 0.045; // gentle gravity

          const flicker = p.twinkle ? (0.65 + Math.random() * 0.35) : 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha * flicker);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }
})();
