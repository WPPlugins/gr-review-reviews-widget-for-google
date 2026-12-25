/**
 * GR Review Widget v2.2 - Lightweight Vanilla JS Engine
 * Zero jQuery, 12 responsive layouts, 18 interface languages (incl. RTL Arabic).
 * https://besthelptool.com/
 */
(function () {
    'use strict';

    // Default API base is always explicit (never derived from local WP plugin path).
    var DEFAULT_API_BASE = 'https://besthelptool.com';
    var starGradSeq = 0;

    // 18 Interface Languages (UI labels only; reviewer names & review text remain original).
    var I18N = {
        en: { dir: 'ltr', reviews: 'reviews', googleReviews: 'Google reviews', basedOn: 'Based on', writeReview: 'Write a review', readMore: 'Read more', showLess: 'Show less', verifiedGoogle: 'Verified on Google', customerReview: 'Customer Review', excellent: 'EXCELLENT', great: 'GREAT', good: 'GOOD', leaveReview: 'Share your experience', leaveReviewSub: 'Loved our service? A quick Google review helps others find us.', prev: 'Previous reviews', next: 'Next reviews', close: 'Close reviews', of: 'of', recent: 'Recently', noReviews: 'No reviews yet.' },
        es: { dir: 'ltr', reviews: 'reseñas', googleReviews: 'reseñas en Google', basedOn: 'Basado en', writeReview: 'Escribir reseña', readMore: 'Leer más', showLess: 'Mostrar menos', verifiedGoogle: 'Verificado en Google', customerReview: 'Reseña de cliente', excellent: 'EXCELENTE', great: 'MUY BUENO', good: 'BUENO', leaveReview: 'Comparte tu experiencia', leaveReviewSub: '¿Te gustó nuestro servicio? Una reseña en Google ayuda a otros.', prev: 'Reseñas anteriores', next: 'Siguientes reseñas', close: 'Cerrar reseñas', of: 'de', recent: 'Reciente', noReviews: 'Aún no hay reseñas.' },
        fr: { dir: 'ltr', reviews: 'avis', googleReviews: 'avis Google', basedOn: 'Basé sur', writeReview: 'Écrire un avis', readMore: 'Lire la suite', showLess: 'Réduire', verifiedGoogle: 'Vérifié sur Google', customerReview: 'Avis client', excellent: 'EXCELLENT', great: 'TRÈS BIEN', good: 'BIEN', leaveReview: 'Partagez votre expérience', leaveReviewSub: 'Satisfait de notre service ? Un avis Google aide les autres.', prev: 'Avis précédents', next: 'Avis suivants', close: 'Fermer les avis', of: 'sur', recent: 'Récent', noReviews: 'Aucun avis pour le moment.' },
        de: { dir: 'ltr', reviews: 'Bewertungen', googleReviews: 'Google-Bewertungen', basedOn: 'Basierend auf', writeReview: 'Bewertung schreiben', readMore: 'Mehr lesen', showLess: 'Weniger anzeigen', verifiedGoogle: 'Auf Google verifiziert', customerReview: 'Kundenbewertung', excellent: 'AUSGEZEICHNET', great: 'SEHR GUT', good: 'GUT', leaveReview: 'Teilen Sie Ihre Erfahrung', leaveReviewSub: 'Zufrieden? Eine kurze Google-Bewertung hilft anderen weiter.', prev: 'Vorherige Bewertungen', next: 'Nächste Bewertungen', close: 'Bewertungen schließen', of: 'von', recent: 'Kürzlich', noReviews: 'Noch keine Bewertungen.' },
        it: { dir: 'ltr', reviews: 'recensioni', googleReviews: 'recensioni Google', basedOn: 'Basato su', writeReview: 'Scrivi una recensione', readMore: 'Leggi tutto', showLess: 'Mostra meno', verifiedGoogle: 'Verificato su Google', customerReview: 'Recensione cliente', excellent: 'ECCELLENTE', great: 'OTTIMO', good: 'BUONO', leaveReview: 'Condividi la tua esperienza', leaveReviewSub: 'Soddisfatto? Una recensione su Google aiuta altri clienti.', prev: 'Recensioni precedenti', next: 'Prossime recensioni', close: 'Chiudi recensioni', of: 'di', recent: 'Recente', noReviews: 'Ancora nessuna recensione.' },
        pt: { dir: 'ltr', reviews: 'avaliações', googleReviews: 'avaliações do Google', basedOn: 'Baseado em', writeReview: 'Escrever avaliação', readMore: 'Ler mais', showLess: 'Mostrar menos', verifiedGoogle: 'Verificado no Google', customerReview: 'Avaliação de cliente', excellent: 'EXCELENTE', great: 'ÓTIMO', good: 'BOM', leaveReview: 'Compartilhe sua experiência', leaveReviewSub: 'Gostou do serviço? Uma avaliação no Google ajuda outras pessoas.', prev: 'Avaliações anteriores', next: 'Próximas avaliações', close: 'Fechar avaliações', of: 'de', recent: 'Recente', noReviews: 'Ainda sem avaliações.' },
        nl: { dir: 'ltr', reviews: 'beoordelingen', googleReviews: 'Google-beoordelingen', basedOn: 'Gebaseerd op', writeReview: 'Review schrijven', readMore: 'Lees meer', showLess: 'Toon minder', verifiedGoogle: 'Geverifieerd op Google', customerReview: 'Klantbeoordeling', excellent: 'UITSTEKEND', great: 'ZEER GOED', good: 'GOED', leaveReview: 'Deel uw ervaring', leaveReviewSub: 'Tevreden? Een korte Google-beoordeling helpt anderen.', prev: 'Vorige beoordelingen', next: 'Volgende beoordelingen', close: 'Sluiten', of: 'van', recent: 'Recent', noReviews: 'Nog geen beoordelingen.' },
        pl: { dir: 'ltr', reviews: 'opinii', googleReviews: 'opinii Google', basedOn: 'Na podstawie', writeReview: 'Napisz opinię', readMore: 'Czytaj więcej', showLess: 'Pokaż mniej', verifiedGoogle: 'Zweryfikowano w Google', customerReview: 'Opinia klienta', excellent: 'DOSKONALE', great: 'ŚWIETNIE', good: 'DOBRZE', leaveReview: 'Podziel się opinią', leaveReviewSub: 'Podobała się usługa? Krótka opinia w Google bardzo pomaga.', prev: 'Poprzednie opinie', next: 'Następne opinie', close: 'Zamknij opinie', of: 'z', recent: 'Niedawno', noReviews: 'Brak opinii.' },
        uk: { dir: 'ltr', reviews: 'відгуків', googleReviews: 'відгуків у Google', basedOn: 'На основі', writeReview: 'Написати відгук', readMore: 'Читати далі', showLess: 'Згорнути', verifiedGoogle: 'Перевірено в Google', customerReview: 'Відгук клієнта', excellent: 'ВІДМІННО', great: 'ЧУДОВО', good: 'ДОБРЕ', leaveReview: 'Поділіться враженням', leaveReviewSub: 'Задоволені сервісом? Відгук у Google допомагає іншим.', prev: 'Попередні відгуки', next: 'Наступні відгуки', close: 'Закрити відгуки', of: 'з', recent: 'Нещодавно', noReviews: 'Відгуків ще немає.' },
        ar: { dir: 'rtl', reviews: 'تقييم', googleReviews: 'تقييمات Google', basedOn: 'بناءً على', writeReview: 'اكتب تقييماً', readMore: 'اقرأ المزيد', showLess: 'عرض أقل', verifiedGoogle: 'موثق من Google', customerReview: 'تقييم عميل', excellent: 'ممتاز', great: 'رائع جداً', good: 'جيد', leaveReview: 'شاركنا تجربتك', leaveReviewSub: 'هل أعجبتك خدمتنا؟ تقييمك على Google يساعد الآخرين.', prev: 'التقييمات السابقة', next: 'التقييمات التالية', close: 'إغلاق', of: 'من', recent: 'مؤخراً', noReviews: 'لا توجد تقييمات بعد.' },
        tr: { dir: 'ltr', reviews: 'yorum', googleReviews: 'Google yorumu', basedOn: 'Toplam', writeReview: 'Yorum yaz', readMore: 'Devamını oku', showLess: 'Daha az göster', verifiedGoogle: 'Google ile doğrulandı', customerReview: 'Müşteri Yorumu', excellent: 'MÜKEMMEL', great: 'HARİKA', good: 'İYİ', leaveReview: 'Deneyiminizi paylaşın', leaveReviewSub: 'Hizmetimizi beğendiniz mi? Google yorumu başkalarına yardımcı olur.', prev: 'Önceki yorumlar', next: 'Sonraki yorumlar', close: 'Kapat', of: '/', recent: 'Yeni', noReviews: 'Henüz yorum yok.' },
        hi: { dir: 'ltr', reviews: 'समीक्षाएं', googleReviews: 'Google समीक्षाएं', basedOn: 'आधारित', writeReview: 'समीक्षा लिखें', readMore: 'और पढ़ें', showLess: 'कम दिखाएं', verifiedGoogle: 'Google पर सत्यापित', customerReview: 'ग्राहक समीक्षा', excellent: 'उत्कृष्ट', great: 'बहुत बढ़िया', good: 'अच्छा', leaveReview: 'अपना अनुभव साझा करें', leaveReviewSub: 'हमारी सेवा पसंद आई? एक छोटी Google समीक्षा दूसरों की मदद करती है।', prev: 'पिछली समीक्षाएं', next: 'अगली समीक्षाएं', close: 'बंद करें', of: 'में से', recent: 'हाल ही में', noReviews: 'अभी तक कोई समीक्षा नहीं।' },
        ja: { dir: 'ltr', reviews: '件のクチコミ', googleReviews: '件のGoogleクチコミ', basedOn: '評価数', writeReview: 'クチコミを書く', readMore: '続きを読む', showLess: '閉じる', verifiedGoogle: 'Googleで確認済み', customerReview: 'お客様の声', excellent: '最高', great: 'とても良い', good: '良い', leaveReview: '体験をシェアする', leaveReviewSub: 'サービスにご満足いただけましたか？Googleクチコミが励みになります。', prev: '前へ', next: '次へ', close: '閉じる', of: '/', recent: '最近', noReviews: 'まだクチコミはありません。' },
        zh: { dir: 'ltr', reviews: '条评价', googleReviews: '条 Google 评价', basedOn: '基于', writeReview: '撰写评价', readMore: '阅读更多', showLess: '收起', verifiedGoogle: 'Google 已验证', customerReview: '客户评价', excellent: '卓越', great: '非常好', good: '良好', leaveReview: '分享您的体验', leaveReviewSub: '满意我们的服务吗？一条简短的 Google 评价能帮助更多人。', prev: '上一页', next: '下一页', close: '关闭', of: '/', recent: '近期', noReviews: '暂无评价。' },
        ko: { dir: 'ltr', reviews: '개 리뷰', googleReviews: '개 Google 리뷰', basedOn: '기준', writeReview: '리뷰 작성', readMore: '더 보기', showLess: '접기', verifiedGoogle: 'Google 인증', customerReview: '고객 리뷰', excellent: '최고예요', great: '아주 좋아요', good: '좋아요', leaveReview: '경험을 공유해 주세요', leaveReviewSub: '서비스가 만족스러우셨나요? Google 리뷰가 큰 도움이 됩니다.', prev: '이전 리뷰', next: '다음 리뷰', close: '닫기', of: '/', recent: '최근', noReviews: '아직 리뷰가 없습니다.' },
        sv: { dir: 'ltr', reviews: 'omdömen', googleReviews: 'Google-omdömen', basedOn: 'Baserat på', writeReview: 'Skriv ett omdöme', readMore: 'Läs mer', showLess: 'Visa mindre', verifiedGoogle: 'Verifierat på Google', customerReview: 'Kundomdöme', excellent: 'UTMÄRKT', great: 'MYCKET BRA', good: 'BRA', leaveReview: 'Dela din upplevelse', leaveReviewSub: 'Nöjd med vår service? Ett Google-omdöme hjälper andra.', prev: 'Föregående', next: 'Nästa', close: 'Stäng', of: 'av', recent: 'Nyligen', noReviews: 'Inga omdömen än.' },
        da: { dir: 'ltr', reviews: 'anmeldelser', googleReviews: 'Google-anmeldelser', basedOn: 'Baseret på', writeReview: 'Skriv en anmeldelse', readMore: 'Læs mere', showLess: 'Vis mindre', verifiedGoogle: 'Bekræftet på Google', customerReview: 'Kundeanmeldelse', excellent: 'FREMRAGENDE', great: 'MEGET GOD', good: 'GOD', leaveReview: 'Del din oplevelse', leaveReviewSub: 'Tilfreds med vores service? En Google-anmeldelse hjælper andre.', prev: 'Forrige', next: 'Næste', close: 'Luk', of: 'af', recent: 'For nylig', noReviews: 'Ingen anmeldelser endnu.' },
        ro: { dir: 'ltr', reviews: 'recenzii', googleReviews: 'recenzii Google', basedOn: 'Bazat pe', writeReview: 'Scrie o recenzie', readMore: 'Citește mai mult', showLess: 'Arată mai puțin', verifiedGoogle: 'Verificat pe Google', customerReview: 'Recenzie client', excellent: 'EXCELENT', great: 'FOARTE BINE', good: 'BINE', leaveReview: 'Împărtășește experiența', leaveReviewSub: 'Mulțumit de servicii? O recenzie Google îi ajută și pe alții.', prev: 'Recenzii anterioare', next: 'Recenzii următoare', close: 'Închide', of: 'din', recent: 'Recent', noReviews: 'Nu există recenzii încă.' }
    };

    function resolveLang(requested) {
        var raw = requested;
        if (!raw || raw === 'auto') {
            raw = (document.documentElement && document.documentElement.getAttribute('lang')) ||
                (navigator && navigator.language) || 'en';
        }
        var code = String(raw).toLowerCase().replace('_', '-').split('-')[0];
        return I18N[code] ? code : 'en';
    }

    function t(langCode, key) {
        var dict = I18N[langCode] || I18N.en;
        return dict[key] || I18N.en[key] || '';
    }

    function ratingWord(langCode, score) {
        if (score >= 4.7) return t(langCode, 'excellent');
        if (score >= 4.2) return t(langCode, 'great');
        return t(langCode, 'good');
    }

    function safeUrl(url, fallback) {
        var s = String(url || '').trim();
        if (/^https?:\/\//i.test(s)) return s;
        return fallback || 'https://maps.google.com';
    }

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function getInitialsAvatar(name) {
        var initials = 'GR';
        if (name) {
            var clean = String(name).replace(/<[^>]*>/g, '').replace(/&[a-z0-9#]+;/gi, '').trim();
            var parts = clean.split(/\s+/).filter(Boolean);
            if (parts.length >= 2) {
                initials = (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
            } else if (parts.length === 1 && parts[0].length > 0) {
                initials = parts[0].charAt(0).toUpperCase();
            }
        }
        var colors = ['#2563eb', '#4f46e5', '#0f766e', '#db2777', '#ea580c', '#059669', '#0891b2'];
        var bg = colors[(initials.charCodeAt(0) || 0) % colors.length];
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
            '<rect width="64" height="64" fill="' + bg + '" rx="32"/>' +
            '<text x="50%" y="54%" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif" font-size="22" font-weight="700" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">' + escapeHtml(initials) + '</text>' +
            '</svg>';
        try {
            if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
                return 'data:image/svg+xml;base64,' + window.btoa(unescape(encodeURIComponent(svg)));
            }
        } catch (e) {}
        return 'data:image/svg+xml,' + encodeURIComponent(svg);
    }

    var GOOGLE_SVG = '<svg class="grr-google-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"/></svg>';

    var CHECK_ICON = '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8 0c-.69 0-1.35.31-1.8.84l-.87 1.02c-.36.43-.88.68-1.44.7l-1.34.05a2.38 2.38 0 0 0-2.3 2.3l.05 1.34c.02.56-.23 1.08-.7 1.44L.84 8.56a2.37 2.37 0 0 0 0 3.6l1.02.87c.43.36.68.88.7 1.44l.05 1.34a2.38 2.38 0 0 0 2.3 2.3l1.34-.05c.56-.02 1.08.23 1.44.7l.87 1.02c.9 1.06 2.7 1.06 3.6 0l.87-1.02c.36-.43.88-.68 1.44-.7l1.34-.05a2.38 2.38 0 0 0 2.3-2.3l-.05-1.34c-.02-.56.23-1.08.7-1.44l1.02-.87a2.37 2.37 0 0 0 0-3.6l-1.02-.87c-.43-.36-.68-.88-.7-1.44l-.05-1.34a2.38 2.38 0 0 0-2.3-2.3l-1.34.05c-.56.02-1.08-.23-1.44-.7L9.8.84A2.37 2.37 0 0 0 8 0Zm2.96 5.24a.75.75 0 0 1 .08 1.06l-3.5 4a.75.75 0 0 1-1.08.05L4.46 8.35a.75.75 0 0 1 1.08-1.04l1.4 1.45 2.96-3.44a.75.75 0 0 1 1.06-.08Z"/></svg>';

    var STAR_PATH = 'M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z';

    function renderStars(rating, starColor, size) {
        var r = Math.max(0, Math.min(5, parseFloat(rating) || 0));
        var color = /^#[0-9a-fA-F]{3,8}$/.test(String(starColor || '')) ? starColor : '#fbbc04';
        var px = size || 16;
        var rounded = Math.round(r * 2) / 2;
        var html = '<span class="grr-stars" role="img" aria-label="' + escapeHtml(r.toFixed(1) + ' / 5') + '">';
        for (var i = 1; i <= 5; i++) {
            if (i <= rounded) {
                html += '<svg class="grr-star" viewBox="0 0 20 20" width="' + px + '" height="' + px + '" fill="' + color + '" aria-hidden="true"><path d="' + STAR_PATH + '"/></svg>';
            } else if (i - 0.5 === rounded) {
                var gid = 'grrHG' + (++starGradSeq);
                html += '<svg class="grr-star" viewBox="0 0 20 20" width="' + px + '" height="' + px + '" aria-hidden="true"><defs><linearGradient id="' + gid + '"><stop offset="50%" stop-color="' + color + '"/><stop offset="50%" stop-color="#d1d5db"/></linearGradient></defs><path fill="url(#' + gid + ')" d="' + STAR_PATH + '"/></svg>';
            } else {
                html += '<svg class="grr-star" viewBox="0 0 20 20" width="' + px + '" height="' + px + '" fill="#e5e7eb" aria-hidden="true"><path d="' + STAR_PATH + '"/></svg>';
            }
        }
        html += '</span>';
        return html;
    }

    function injectStyles() {
        if (document.getElementById('grr-widget-styles')) return;
        var style = document.createElement('style');
        style.id = 'grr-widget-styles';
        style.textContent = [
            '.grr-widget-container{--grr-bg:#fff;--grr-surface:#f8fafc;--grr-border:#e2e8f0;--grr-text:#0f172a;--grr-body:#334155;--grr-muted:#64748b;--grr-accent:#2563eb;--grr-radius:16px;--grr-shadow:0 4px 16px rgba(15,23,42,.05);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;box-sizing:border-box;width:100%;line-height:1.5;color:var(--grr-text);-webkit-font-smoothing:antialiased}',
            '.grr-widget-container *{box-sizing:border-box}',
            '.grr-theme-dark{--grr-bg:#1e293b;--grr-surface:#0f172a;--grr-border:#334155;--grr-text:#f8fafc;--grr-body:#cbd5e1;--grr-muted:#94a3b8;--grr-shadow:0 8px 24px rgba(0,0,0,.32)}',
            '@media (prefers-color-scheme:dark){.grr-theme-auto{--grr-bg:#1e293b;--grr-surface:#0f172a;--grr-border:#334155;--grr-text:#f8fafc;--grr-body:#cbd5e1;--grr-muted:#94a3b8;--grr-shadow:0 8px 24px rgba(0,0,0,.32)}}',
            '.grr-theme-transparent{--grr-bg:transparent;--grr-surface:transparent;--grr-border:rgba(148,163,184,.35);--grr-shadow:none}',
            '.grr-stars{display:inline-flex;align-items:center;gap:2px;vertical-align:middle;flex-shrink:0}',
            '.grr-star{display:block}',
            '.grr-google-icon{display:block;flex-shrink:0}',
            '.grr-verified{display:inline-flex;align-items:center;gap:3px;font-size:11px;color:#059669;font-weight:600;background:#ecfdf5;padding:2px 7px;border-radius:999px;white-space:nowrap}',
            '.grr-verified-manual{color:#475569;background:#f1f5f9}',
            '.grr-theme-dark .grr-verified{background:rgba(16,185,129,.18);color:#34d399}',
            '.grr-theme-dark .grr-verified-manual{background:rgba(148,163,184,.18);color:#cbd5e1}',
            '.grr-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;padding:16px 20px;background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:var(--grr-radius);margin-bottom:18px;box-shadow:var(--grr-shadow)}',
            '.grr-header-left{display:flex;align-items:center;gap:12px;min-width:0}',
            '.grr-header-info{min-width:0}',
            '.grr-header-info h4{margin:0;font-size:16px;font-weight:700;color:var(--grr-text);letter-spacing:-.01em}',
            '.grr-header-stats{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin-top:3px;font-size:13px;color:var(--grr-muted)}',
            '.grr-score-badge{font-weight:800;color:var(--grr-text);font-size:15px}',
            '.grr-btn-write{display:inline-flex;align-items:center;gap:6px;padding:9px 16px;font-size:13px;font-weight:600;color:#fff;background:var(--grr-accent);border:0;border-radius:999px;text-decoration:none;transition:opacity .15s ease,transform .15s ease;white-space:nowrap}',
            '.grr-btn-write:hover{opacity:.92;transform:translateY(-1px);color:#fff}',
            '.grr-card{background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:var(--grr-radius);padding:20px;box-shadow:var(--grr-shadow);display:flex;flex-direction:column;gap:10px;transition:transform .2s ease,box-shadow .2s ease;min-width:0}',
            '.grr-card:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(15,23,42,.08)}',
            '.grr-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}',
            '.grr-author-meta{display:flex;align-items:center;gap:11px;min-width:0}',
            '.grr-avatar{width:42px;height:42px;border-radius:50%;object-fit:cover;background:#e2e8f0;flex-shrink:0;border:2px solid var(--grr-bg);box-shadow:0 2px 6px rgba(0,0,0,.08)}',
            '.grr-author-details{min-width:0}',
            '.grr-author-name{margin:0;font-size:14px;font-weight:700;color:var(--grr-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}',
            '.grr-author-sub{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:2px}',
            '.grr-review-date{font-size:12px;color:var(--grr-muted)}',
            '.grr-review-text{font-size:14px;line-height:1.6;color:var(--grr-body);margin:0;flex-grow:1;word-break:break-word}',
            '.grr-review-text.grr-clamped{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}',
            '.grr-read-more{color:var(--grr-accent);font-size:12px;font-weight:600;cursor:pointer;background:none;border:0;padding:2px 0 0;align-self:flex-start}',
            '.grr-carousel-wrapper{position:relative;overflow:hidden;width:100%;padding:4px 0 10px}',
            '.grr-carousel-track{display:flex;gap:16px;transition:transform .38s cubic-bezier(.4,0,.2,1);will-change:transform}',
            '.grr-carousel-track>.grr-card{flex:0 0 calc((100% - 32px)/3);min-width:0}',
            '.grr-widget-container.grr-cols-2 .grr-carousel-track>.grr-card{flex:0 0 calc((100% - 16px)/2)}',
            '.grr-widget-container.grr-cols-1 .grr-carousel-track>.grr-card{flex:0 0 100%}',
            '.grr-carousel-controls{display:flex;justify-content:center;align-items:center;gap:12px;margin-top:12px}',
            '.grr-nav-btn{width:36px;height:36px;border-radius:50%;background:var(--grr-bg);border:1px solid var(--grr-border);display:inline-flex;align-items:center;justify-content:center;color:var(--grr-text);cursor:pointer;transition:transform .15s ease,opacity .15s ease;box-shadow:0 2px 6px rgba(0,0,0,.05)}',
            '.grr-nav-btn:hover:not(:disabled){transform:scale(1.06)}',
            '.grr-nav-btn:disabled{opacity:.38;cursor:not-allowed}',
            '.grr-dots{display:flex;gap:6px;align-items:center}',
            '.grr-dot{width:8px;height:8px;padding:0;border:0;border-radius:50%;background:#cbd5e1;cursor:pointer;transition:all .2s ease}',
            '.grr-dot.active{background:var(--grr-accent);width:22px;border-radius:999px}',
            /* Spotlight Slider */
            '.grr-spotlight{background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:var(--grr-radius);padding:28px 32px;text-align:center;box-shadow:var(--grr-shadow);position:relative}',
            '.grr-spotlight-quote{font-size:17px;line-height:1.65;color:var(--grr-body);max-width:680px;margin:14px auto 18px;font-style:italic}',
            '.grr-spotlight-author{display:inline-flex;align-items:center;gap:10px;text-align:start}',
            '.grr-spotlight-author strong{display:block;font-size:14px;color:var(--grr-text)}',
            /* Grid & List */
            '.grr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:16px}',
            '.grr-list{display:flex;flex-direction:column;gap:14px}',
            /* Badge Pill */
            '.grr-badge-pill{display:inline-flex;align-items:center;gap:12px;padding:10px 18px;background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:999px;box-shadow:var(--grr-shadow);text-decoration:none;color:var(--grr-text);transition:transform .15s ease;white-space:nowrap}',
            '.grr-badge-pill:hover{transform:translateY(-2px)}',
            '.grr-avatar-stack{display:flex;margin-inline-start:2px}',
            '.grr-avatar-stack img{width:28px;height:28px;border-radius:50%;border:2px solid var(--grr-bg);margin-inline-start:-8px;object-fit:cover}',
            '.grr-avatar-stack img:first-child{margin-inline-start:0}',
            /* Stacked Badge Card */
            '.grr-badge-card{display:inline-flex;flex-direction:column;align-items:center;gap:6px;padding:18px 24px;background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:var(--grr-radius);box-shadow:var(--grr-shadow);text-decoration:none;color:var(--grr-text);text-align:center;min-width:196px;white-space:nowrap}',
            '.grr-badge-card-word{font-size:12px;font-weight:800;letter-spacing:.08em;color:#059669}',
            '.grr-badge-card-score{font-size:34px;font-weight:900;line-height:1;color:var(--grr-text)}',
            '.grr-badge-card-meta{font-size:12px;color:var(--grr-muted)}',
            /* Mini Inline Badge */
            '.grr-mini-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:8px;font-size:13px;color:var(--grr-text);text-decoration:none;box-shadow:0 1px 4px rgba(15,23,42,.05);white-space:nowrap}',
            '.grr-mini-badge strong{font-weight:800}',
            '.grr-mini-badge span{color:var(--grr-muted);font-size:12px}',
            /* Summary Ribbon */
            '.grr-ribbon{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;padding:12px 20px;background:var(--grr-bg);border:1px solid var(--grr-border);border-inline-start:4px solid var(--grr-accent);border-radius:12px;box-shadow:var(--grr-shadow)}',
            '.grr-ribbon-left{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
            '.grr-ribbon-word{font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--grr-text)}',
            '.grr-ribbon-snippet{font-size:13px;color:var(--grr-body);max-width:460px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            /* Sticker */
            '.grr-sticker{display:inline-flex;align-items:center;gap:14px;padding:14px 18px;background:var(--grr-bg);border:2px solid var(--grr-border);border-radius:14px;box-shadow:var(--grr-shadow);text-decoration:none;color:var(--grr-text);white-space:nowrap}',
            '.grr-sticker-score{background:var(--grr-accent);color:#fff;font-size:22px;font-weight:900;border-radius:10px;padding:10px 14px;line-height:1;flex-shrink:0}',
            '.grr-sticker-info{display:flex;flex-direction:column;align-items:flex-start;gap:3px}',
            '.grr-sticker-info strong{display:block;font-size:13px;font-weight:800;letter-spacing:.05em}',
            '.grr-sticker-info>span:last-child{display:block;font-size:12px;color:var(--grr-muted)}',
            /* Quote Wall */
            '.grr-quotes{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px}',
            '.grr-quote-card{background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:var(--grr-radius);padding:22px;box-shadow:var(--grr-shadow);display:flex;flex-direction:column;gap:12px;position:relative}',
            '.grr-quote-mark{font-size:38px;line-height:1;color:var(--grr-accent);opacity:.35;font-family:Georgia,serif;margin-bottom:-14px}',
            '.grr-quote-foot{display:flex;align-items:center;gap:10px;margin-top:auto;padding-top:10px;border-top:1px solid var(--grr-border)}',
            /* Review Collector CTA Card */
            '.grr-cta-card{background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:var(--grr-radius);padding:28px 24px;text-align:center;box-shadow:var(--grr-shadow);max-width:520px;margin:0 auto}',
            '.grr-cta-card h4{margin:10px 0 6px;font-size:19px;font-weight:800;color:var(--grr-text)}',
            '.grr-cta-card p{margin:0 0 18px;font-size:14px;color:var(--grr-muted)}',
            '.grr-cta-stats{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:var(--grr-surface);border:1px solid var(--grr-border);font-size:13px;color:var(--grr-text);margin-bottom:18px}',
            /* Floating Corner Badge */
            '.grr-floating-wrap{position:fixed;bottom:22px;right:22px;z-index:99990;font-family:inherit}',
            '.grr-floating-wrap.grr-float-left{right:auto;left:22px}',
            '.grr-floating-wrap.grr-float-inline{position:relative;bottom:auto;right:auto;left:auto;display:inline-block}',
            '.grr-floating-btn{display:flex;align-items:center;gap:10px;padding:11px 18px;background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:999px;box-shadow:0 12px 30px rgba(15,23,42,.15);cursor:pointer;color:var(--grr-text);transition:transform .2s ease}',
            '.grr-floating-btn:hover{transform:scale(1.03)}',
            '.grr-float-drawer{position:absolute;bottom:calc(100% + 12px);right:0;width:360px;max-width:calc(100vw - 36px);max-height:460px;overflow-y:auto;background:var(--grr-bg);border:1px solid var(--grr-border);border-radius:18px;box-shadow:0 20px 46px rgba(15,23,42,.22);padding:16px;display:none;flex-direction:column;gap:12px}',
            '.grr-floating-wrap.grr-float-left .grr-float-drawer{right:auto;left:0}',
            '.grr-float-drawer.is-open{display:flex}',
            '.grr-drawer-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--grr-border)}',
            '.grr-drawer-close{background:none;border:0;font-size:20px;line-height:1;color:var(--grr-muted);cursor:pointer;padding:2px 6px}',
            '@media (prefers-reduced-motion:reduce){.grr-carousel-track,.grr-card,.grr-floating-btn{transition:none!important}}',
            '.grr-widget-container[dir="rtl"] .grr-nav-btn svg{transform:scaleX(-1)}',
            '.grr-fallback{padding:14px 16px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;font-size:13px}'
        ].join('');
        document.head.appendChild(style);
    }

    var PRESETS = {
        preset_dental: {
            source: 'demo',
            business_name: 'BrightSmile Dental Studio',
            rating: 4.9,
            total_reviews: 184,
            google_url: 'https://maps.google.com',
            star_color: '#fbbc04',
            accent_color: '#2563eb',
            border_radius: '16px',
            toggles: { show_header: true, show_google_logo: true, show_write_review: true, show_stars: true, show_avatars: true, show_verified: true, show_date: true, truncate_text: true },
            reviews: [
                { author: 'Sarah Jenkins', rating: 5, date: '2 days ago', verified: true, text: 'Dr. Patel and the entire dental team are extraordinary! Completely pain-free teeth whitening and filling. Best dental clinic I have ever visited.' },
                { author: 'Michael Chang', rating: 5, date: '1 week ago', verified: true, text: 'Brought my family here for routine cleanings and orthodontic checkups. Modern clinic, advanced equipment, and the staff treats you like royalty.' },
                { author: 'Emily Rodriguez', rating: 5, date: '2 weeks ago', verified: true, text: 'I used to suffer from severe dental anxiety, but the hygienists here were remarkably gentle, patient, and compassionate. 5 stars without hesitation!' },
                { author: 'David Kowalski', rating: 5, date: '3 weeks ago', verified: true, text: 'Clean, punctual, and highly professional. Transparent pricing with zero hidden fees. Highly recommend BrightSmile to everyone seeking quality care.' },
                { author: 'Jessica Taylor', rating: 4, date: '1 month ago', verified: true, text: 'Great root canal procedure done quickly with zero discomfort. Scheduling was super smooth on their mobile booking system. Very pleased with results.' },
                { author: 'Daniel Brooks', rating: 5, date: '1 month ago', verified: true, text: 'Same-day emergency appointment saved my weekend. Friendly front desk and clear aftercare instructions from start to finish.' }
            ]
        },
        preset_bakery: {
            source: 'demo',
            business_name: 'Artisan Bakery & Cafe',
            rating: 4.9,
            total_reviews: 312,
            google_url: 'https://maps.google.com',
            star_color: '#f59e0b',
            accent_color: '#d97706',
            border_radius: '16px',
            toggles: { show_header: true, show_google_logo: true, show_write_review: true, show_stars: true, show_avatars: true, show_verified: true, show_date: true, truncate_text: true },
            reviews: [
                { author: 'Chloe Bennett', rating: 5, date: 'Yesterday', verified: true, text: 'Hands down the crispiest, flakiest almond croissants in the city! Arrive early in the morning before they sell out. The espresso is divine.' },
                { author: 'Antoine Dubois', rating: 5, date: '3 days ago', verified: true, text: 'Authentic French sourdough baguette with the perfect crisp crust and airy open crumb. Reminds me of traditional neighborhood bakeries in Paris.' },
                { author: 'Sophia Martinez', rating: 5, date: '1 week ago', verified: true, text: 'Ordered a custom three-tier red velvet birthday cake for my sister. Stunning presentation and every single guest devoured their slice!' },
                { author: 'Liam O\'Connor', rating: 5, date: '2 weeks ago', verified: true, text: 'Cozy atmosphere, stellar cold brew coffee, and the cinnamon cardamom brioche rolls are out of this world. My favorite weekend spot.' },
                { author: 'Hannah Miller', rating: 4, date: '3 weeks ago', verified: true, text: 'Warm friendly baristas, fresh daily organic ingredients, and a heavenly aroma the moment you walk through the doors. A neighborhood gem!' },
                { author: 'Marcus Lee', rating: 5, date: '1 month ago', verified: true, text: 'Best avocado toast and flat white in town. Great outdoor seating and fast service even on busy Sunday mornings.' }
            ]
        },
        preset_law: {
            source: 'demo',
            business_name: 'Summit Legal Partners',
            rating: 5.0,
            total_reviews: 96,
            google_url: 'https://maps.google.com',
            star_color: '#fbbc04',
            accent_color: '#0f766e',
            border_radius: '16px',
            toggles: { show_header: true, show_google_logo: true, show_write_review: true, show_stars: true, show_avatars: true, show_verified: true, show_date: true, truncate_text: true },
            reviews: [
                { author: 'Robert Sterling', rating: 5, date: '4 days ago', verified: true, text: 'Summit Legal resolved our complex commercial lease dispute swiftly and saved our company thousands. Unmatched corporate litigators and counsel.' },
                { author: 'Elena Rostova', rating: 5, date: '1 week ago', verified: true, text: 'Attorney Vance provided crystal-clear corporate guidance during our Series A funding round. Exceptionally responsive, strategic, and sharp.' },
                { author: 'James Harrington', rating: 5, date: '2 weeks ago', verified: true, text: 'True professionals from start to finish. They handled our trademark registration effortlessly and kept us informed at every stage.' },
                { author: 'Devon Miller', rating: 5, date: '1 month ago', verified: true, text: 'Incredible courtroom advocacy and meticulous attention to contract details. You definitely want Summit Legal standing in your corner.' },
                { author: 'Amanda Pierce', rating: 5, date: '1 month ago', verified: true, text: 'Strategic, trustworthy, and deeply knowledgeable in intellectual property and compliance. They genuinely care about protecting our interests.' }
            ]
        }
    };

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function applyDomOverrides(container, conf) {
        var map = {
            layout: 'data-layout',
            theme: 'data-theme',
            min_rating: 'data-min-rating',
            lang: 'data-lang',
            limit: 'data-limit',
            sort: 'data-sort',
            position: 'data-position',
            accent_color: 'data-accent',
            star_color: 'data-star-color',
            border_radius: 'data-radius',
            autoplay: 'data-autoplay',
            hide_empty: 'data-hide-empty'
        };
        for (var k in map) {
            if (Object.prototype.hasOwnProperty.call(map, k)) {
                var val = container.getAttribute(map[k]);
                if (val !== null && val !== '') {
                    conf[k] = val;
                }
            }
        }
        return conf;
    }

    function bindAvatarFallbacks(container) {
        var imgs = container.querySelectorAll('img[data-grr-fallback]');
        for (var i = 0; i < imgs.length; i++) {
            (function (img) {
                img.addEventListener('error', function () {
                    var fb = img.getAttribute('data-grr-fallback');
                    if (fb && img.src !== fb) {
                        img.removeAttribute('data-grr-fallback');
                        img.src = fb;
                    }
                });
            })(imgs[i]);
        }
    }

    function bindReadMore(container, langCode) {
        var btns = container.querySelectorAll('.grr-read-more');
        for (var i = 0; i < btns.length; i++) {
            btns[i].addEventListener('click', function () {
                var p = this.previousElementSibling;
                if (p && p.classList.contains('grr-review-text')) {
                    var clamped = p.classList.toggle('grr-clamped');
                    this.textContent = clamped ? t(langCode, 'readMore') : t(langCode, 'showLess');
                }
            });
        }
    }

    function verifiedBadgeHtml(review, config, langCode, toggles) {
        if (toggles.show_verified === false) return '';
        var isManual = (config.source === 'manual' || review.source === 'manual');
        if (isManual) {
            return '<span class="grr-verified grr-verified-manual">' + CHECK_ICON + ' ' + escapeHtml(t(langCode, 'customerReview')) + '</span>';
        }
        if (review.verified === false) return '';
        return '<span class="grr-verified">' + CHECK_ICON + ' ' + escapeHtml(t(langCode, 'verifiedGoogle')) + '</span>';
    }

    function buildHeader(config, toggles, starColor, langCode) {
        var bName = escapeHtml(config.business_name || t(langCode, 'googleReviews'));
        var rating = (parseFloat(config.rating) || 5.0).toFixed(1);
        var total = parseInt(config.total_reviews, 10) || (config.reviews ? config.reviews.length : 0);
        var googleUrl = safeUrl(config.google_url);
        var showGoogle = toggles.show_google_logo !== false && config.source !== 'manual';

        var html = '<div class="grr-header">' +
            '<div class="grr-header-left">' +
            (showGoogle ? GOOGLE_SVG : '') +
            '<div class="grr-header-info">' +
            '<h4>' + bName + '</h4>' +
            '<div class="grr-header-stats">' +
            '<span class="grr-score-badge">' + escapeHtml(rating) + '</span>' +
            renderStars(rating, starColor, 16) +
            '<span>(' + escapeHtml(total) + ' ' + escapeHtml(config.source === 'manual' ? t(langCode, 'reviews') : t(langCode, 'googleReviews')) + ')</span>' +
            '</div></div></div>';

        if (toggles.show_write_review !== false) {
            html += '<a href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer" class="grr-btn-write">' +
                '<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>' +
                escapeHtml(t(langCode, 'writeReview')) + '</a>';
        }
        html += '</div>';
        return html;
    }

    function buildCard(review, config, toggles, starColor, langCode) {
        var rawAuthor = review.author || 'Google User';
        var author = escapeHtml(rawAuthor);
        var fallback = getInitialsAvatar(rawAuthor);
        var avatar = (review.avatar && /^https?:\/\//i.test(review.avatar)) ? review.avatar : fallback;
        var rating = Math.max(1, Math.min(5, parseFloat(review.rating) || 5));
        var date = escapeHtml(review.date || t(langCode, 'recent'));
        var rawText = String(review.text || '');
        var text = escapeHtml(rawText);
        var isClamped = toggles.truncate_text !== false && rawText.length > 165;
        var showGoogle = toggles.show_google_logo !== false && config.source !== 'manual';

        var avatarTag = toggles.show_avatars === false ? '' :
            '<img class="grr-avatar" src="' + escapeHtml(avatar) + '" data-grr-fallback="' + escapeHtml(fallback) + '" alt="' + author + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">';

        return '<article class="grr-card">' +
            '<div class="grr-card-head">' +
            '<div class="grr-author-meta">' + avatarTag +
            '<div class="grr-author-details">' +
            '<h5 class="grr-author-name">' + author + '</h5>' +
            '<div class="grr-author-sub">' +
            (toggles.show_date !== false ? '<span class="grr-review-date">' + date + '</span>' : '') +
            verifiedBadgeHtml(review, config, langCode, toggles) +
            '</div></div></div>' +
            (showGoogle ? GOOGLE_SVG : '') +
            '</div>' +
            (toggles.show_stars !== false ? renderStars(rating, starColor, 16) : '') +
            '<p class="grr-review-text' + (isClamped ? ' grr-clamped' : '') + '" dir="auto">' + text + '</p>' +
            (isClamped ? '<button type="button" class="grr-read-more">' + escapeHtml(t(langCode, 'readMore')) + '</button>' : '') +
            '</article>';
    }

    function prevNextControls(langCode) {
        return '<button type="button" class="grr-nav-btn grr-prev" aria-label="' + escapeHtml(t(langCode, 'prev')) + '"><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd"/></svg></button>' +
            '<div class="grr-dots"></div>' +
            '<button type="button" class="grr-nav-btn grr-next" aria-label="' + escapeHtml(t(langCode, 'next')) + '"><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/></svg></button>';
    }

    function renderCarousel(container, config, reviews, starColor, toggles, langCode) {
        var html = toggles.show_header !== false ? buildHeader(config, toggles, starColor, langCode) : '';
        html += '<div class="grr-carousel-wrapper"><div class="grr-carousel-track">';
        for (var i = 0; i < reviews.length; i++) {
            html += buildCard(reviews[i], config, toggles, starColor, langCode);
        }
        html += '</div></div>';
        html += '<div class="grr-carousel-controls">' + prevNextControls(langCode) + '</div>';
        container.innerHTML = html;

        var track = container.querySelector('.grr-carousel-track');
        var prevBtn = container.querySelector('.grr-prev');
        var nextBtn = container.querySelector('.grr-next');
        var dotsWrap = container.querySelector('.grr-dots');
        var isRtl = I18N[langCode].dir === 'rtl';
        var current = 0;
        var timer = null;

        function perView() {
            var w = container.clientWidth || window.innerWidth;
            if (w <= 560) return 1;
            if (w <= 860) return 2;
            return 3;
        }

        function updateColsClass(pv) {
            container.classList.remove('grr-cols-1', 'grr-cols-2', 'grr-cols-3');
            container.classList.add('grr-cols-' + pv);
        }

        function sync() {
            var pv = perView();
            updateColsClass(pv);
            var maxIdx = Math.max(0, reviews.length - pv);
            if (current > maxIdx) current = maxIdx;
            var card = track.querySelector('.grr-card');
            var step = card ? (card.getBoundingClientRect().width + 16) : 0;
            var shift = current * step * (isRtl ? 1 : -1);
            track.style.transform = 'translateX(' + shift + 'px)';
            prevBtn.disabled = current === 0;
            nextBtn.disabled = current >= maxIdx;

            var pages = maxIdx + 1;
            dotsWrap.innerHTML = '';
            if (pages > 1) {
                for (var d = 0; d < pages; d++) {
                    (function (idx) {
                        var dot = document.createElement('button');
                        dot.type = 'button';
                        dot.className = 'grr-dot' + (idx === current ? ' active' : '');
                        dot.setAttribute('aria-label', (idx + 1) + ' ' + t(langCode, 'of') + ' ' + pages);
                        dot.addEventListener('click', function () { current = idx; sync(); });
                        dotsWrap.appendChild(dot);
                    })(d);
                }
            }
        }

        prevBtn.addEventListener('click', function () { if (current > 0) { current--; sync(); } });
        nextBtn.addEventListener('click', function () {
            var maxIdx = Math.max(0, reviews.length - perView());
            if (current < maxIdx) { current++; sync(); }
        });

        var startX = 0;
        track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
        track.addEventListener('touchend', function (e) {
            var diff = startX - e.changedTouches[0].clientX;
            var maxIdx = Math.max(0, reviews.length - perView());
            if (Math.abs(diff) > 45) {
                var forward = isRtl ? diff < 0 : diff > 0;
                if (forward && current < maxIdx) { current++; sync(); }
                else if (!forward && current > 0) { current--; sync(); }
            }
        }, { passive: true });

        var autoplay = config.autoplay === true || config.autoplay === 'true' || config.autoplay === '1';
        if (autoplay && reviews.length > 1) {
            timer = setInterval(function () {
                if (!document.body.contains(container)) { clearInterval(timer); return; }
                var maxIdx = Math.max(0, reviews.length - perView());
                current = current >= maxIdx ? 0 : current + 1;
                sync();
            }, 5200);
            container.addEventListener('mouseenter', function () { clearInterval(timer); });
        }

        window.addEventListener('resize', sync);
        requestAnimationFrame(sync);
        bindAvatarFallbacks(container);
        bindReadMore(container, langCode);
    }

    function renderSpotlight(container, config, reviews, starColor, toggles, langCode) {
        var idx = 0;
        var html = '<div class="grr-spotlight">' +
            '<div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:4px;">' +
            (config.source !== 'manual' ? GOOGLE_SVG : '') +
            '<strong>' + escapeHtml(config.business_name || t(langCode, 'googleReviews')) + '</strong>' +
            '<span class="grr-score-badge">' + escapeHtml((parseFloat(config.rating) || 5).toFixed(1)) + '</span>' +
            '</div>' +
            '<div class="grr-spotlight-body"></div>' +
            '<div class="grr-carousel-controls">' + prevNextControls(langCode) + '</div>' +
            '</div>';
        container.innerHTML = html;
        var body = container.querySelector('.grr-spotlight-body');
        var prevBtn = container.querySelector('.grr-prev');
        var nextBtn = container.querySelector('.grr-next');
        var dotsWrap = container.querySelector('.grr-dots');

        function paint() {
            var r = reviews[idx];
            var fb = getInitialsAvatar(r.author);
            var av = (r.avatar && /^https?:\/\//i.test(r.avatar)) ? r.avatar : fb;
            body.innerHTML = renderStars(r.rating || 5, starColor, 20) +
                '<p class="grr-spotlight-quote">“' + escapeHtml(r.text || '') + '”</p>' +
                '<div class="grr-spotlight-author">' +
                '<img class="grr-avatar" src="' + escapeHtml(av) + '" data-grr-fallback="' + escapeHtml(fb) + '" alt="' + escapeHtml(r.author || '') + '" loading="lazy" referrerpolicy="no-referrer">' +
                '<div><strong>' + escapeHtml(r.author || 'Customer') + '</strong>' +
                '<span class="grr-review-date">' + escapeHtml(r.date || t(langCode, 'recent')) + '</span></div></div>';
            dotsWrap.innerHTML = '';
            for (var d = 0; d < reviews.length; d++) {
                (function (di) {
                    var dot = document.createElement('button');
                    dot.type = 'button';
                    dot.className = 'grr-dot' + (di === idx ? ' active' : '');
                    dot.setAttribute('aria-label', (di + 1) + ' ' + t(langCode, 'of') + ' ' + reviews.length);
                    dot.addEventListener('click', function () { idx = di; paint(); });
                    dotsWrap.appendChild(dot);
                })(d);
            }
            prevBtn.disabled = reviews.length <= 1;
            nextBtn.disabled = reviews.length <= 1;
            bindAvatarFallbacks(body);
        }

        prevBtn.addEventListener('click', function () { idx = (idx - 1 + reviews.length) % reviews.length; paint(); });
        nextBtn.addEventListener('click', function () { idx = (idx + 1) % reviews.length; paint(); });
        paint();
    }

    function renderGrid(container, config, reviews, starColor, toggles, langCode) {
        var html = toggles.show_header !== false ? buildHeader(config, toggles, starColor, langCode) : '';
        html += '<div class="grr-grid">';
        for (var i = 0; i < reviews.length; i++) html += buildCard(reviews[i], config, toggles, starColor, langCode);
        html += '</div>';
        container.innerHTML = html;
        bindAvatarFallbacks(container);
        bindReadMore(container, langCode);
    }

    function renderList(container, config, reviews, starColor, toggles, langCode) {
        var html = toggles.show_header !== false ? buildHeader(config, toggles, starColor, langCode) : '';
        html += '<div class="grr-list">';
        for (var i = 0; i < reviews.length; i++) html += buildCard(reviews[i], config, toggles, starColor, langCode);
        html += '</div>';
        container.innerHTML = html;
        bindAvatarFallbacks(container);
        bindReadMore(container, langCode);
    }

    function renderQuoteWall(container, config, reviews, starColor, toggles, langCode) {
        var html = toggles.show_header !== false ? buildHeader(config, toggles, starColor, langCode) : '';
        html += '<div class="grr-quotes">';
        for (var i = 0; i < reviews.length; i++) {
            var r = reviews[i];
            var fb = getInitialsAvatar(r.author);
            var av = (r.avatar && /^https?:\/\//i.test(r.avatar)) ? r.avatar : fb;
            html += '<blockquote class="grr-quote-card" style="margin:0;">' +
                '<div class="grr-quote-mark" aria-hidden="true">“</div>' +
                renderStars(r.rating || 5, starColor, 15) +
                '<p class="grr-review-text" dir="auto">' + escapeHtml(r.text || '') + '</p>' +
                '<footer class="grr-quote-foot">' +
                '<img class="grr-avatar" style="width:34px;height:34px;" src="' + escapeHtml(av) + '" data-grr-fallback="' + escapeHtml(fb) + '" alt="' + escapeHtml(r.author || '') + '" loading="lazy" referrerpolicy="no-referrer">' +
                '<div><div style="font-weight:700;font-size:13px;color:var(--grr-text);">' + escapeHtml(r.author || 'Customer') + '</div>' +
                '<div class="grr-review-date">' + escapeHtml(r.date || t(langCode, 'recent')) + '</div></div></footer></blockquote>';
        }
        html += '</div>';
        container.innerHTML = html;
        bindAvatarFallbacks(container);
    }

    function renderBadge(container, config, reviews, starColor, langCode) {
        var bName = escapeHtml(config.business_name || t(langCode, 'googleReviews'));
        var rating = (parseFloat(config.rating) || 5.0).toFixed(1);
        var total = parseInt(config.total_reviews, 10) || reviews.length;
        var googleUrl = safeUrl(config.google_url);
        var avatars = '<div class="grr-avatar-stack">';
        for (var i = 0; i < Math.min(3, reviews.length); i++) {
            var fb = getInitialsAvatar(reviews[i].author);
            var av = (reviews[i].avatar && /^https?:\/\//i.test(reviews[i].avatar)) ? reviews[i].avatar : fb;
            avatars += '<img src="' + escapeHtml(av) + '" data-grr-fallback="' + escapeHtml(fb) + '" alt="' + escapeHtml(reviews[i].author || '') + '" loading="lazy" referrerpolicy="no-referrer">';
        }
        avatars += '</div>';
        container.innerHTML = '<a class="grr-badge-pill" href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer">' +
            (config.source !== 'manual' ? GOOGLE_SVG : '') +
            '<div><div style="font-weight:700;font-size:14px;">' + bName + '</div>' +
            '<div style="display:flex;align-items:center;gap:6px;margin-top:2px;">' +
            '<span class="grr-score-badge">' + escapeHtml(rating) + '</span>' +
            renderStars(rating, starColor, 15) +
            '<span style="font-size:12px;color:var(--grr-muted);">(' + escapeHtml(total) + ' ' + escapeHtml(t(langCode, 'reviews')) + ')</span></div></div>' +
            avatars + '</a>';
        bindAvatarFallbacks(container);
    }

    function renderBadgeCard(container, config, reviews, starColor, langCode) {
        var ratingNum = parseFloat(config.rating) || 5.0;
        var total = parseInt(config.total_reviews, 10) || reviews.length;
        var googleUrl = safeUrl(config.google_url);
        container.innerHTML = '<a class="grr-badge-card" href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="grr-badge-card-word">' + escapeHtml(ratingWord(langCode, ratingNum)) + '</span>' +
            '<span class="grr-badge-card-score">' + escapeHtml(ratingNum.toFixed(1)) + '</span>' +
            renderStars(ratingNum, starColor, 20) +
            '<span class="grr-badge-card-meta">' + escapeHtml(t(langCode, 'basedOn')) + ' <strong>' + escapeHtml(total) + '</strong> ' + escapeHtml(t(langCode, 'reviews')) + '</span>' +
            (config.source !== 'manual' ? '<span style="margin-top:4px;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--grr-muted);">' + GOOGLE_SVG + 'Google</span>' : '') +
            '</a>';
    }

    function renderMiniBadge(container, config, reviews, starColor, langCode) {
        var ratingNum = parseFloat(config.rating) || 5.0;
        var total = parseInt(config.total_reviews, 10) || reviews.length;
        var googleUrl = safeUrl(config.google_url);
        container.innerHTML = '<a class="grr-mini-badge" href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer">' +
            (config.source !== 'manual' ? GOOGLE_SVG : '') +
            '<strong>' + escapeHtml(ratingNum.toFixed(1)) + '</strong>' +
            renderStars(ratingNum, starColor, 14) +
            '<span>' + escapeHtml(total) + ' ' + escapeHtml(t(langCode, 'reviews')) + '</span></a>';
    }

    function renderRibbon(container, config, reviews, starColor, langCode) {
        var ratingNum = parseFloat(config.rating) || 5.0;
        var total = parseInt(config.total_reviews, 10) || reviews.length;
        var googleUrl = safeUrl(config.google_url);
        var snippet = reviews.length ? ('“' + String(reviews[0].text || '').slice(0, 92) + (String(reviews[0].text || '').length > 92 ? '…' : '') + '” — ' + (reviews[0].author || '')) : '';
        container.innerHTML = '<div class="grr-ribbon">' +
            '<div class="grr-ribbon-left">' +
            (config.source !== 'manual' ? GOOGLE_SVG : '') +
            '<span class="grr-ribbon-word">' + escapeHtml(ratingWord(langCode, ratingNum)) + '</span>' +
            renderStars(ratingNum, starColor, 16) +
            '<strong>' + escapeHtml(ratingNum.toFixed(1)) + '</strong>' +
            '<span style="font-size:12px;color:var(--grr-muted);">(' + escapeHtml(total) + ' ' + escapeHtml(t(langCode, 'reviews')) + ')</span>' +
            (snippet ? '<span class="grr-ribbon-snippet" dir="auto">' + escapeHtml(snippet) + '</span>' : '') +
            '</div>' +
            '<a href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer" class="grr-btn-write" style="padding:7px 14px;font-size:12px;">' + escapeHtml(t(langCode, 'writeReview')) + '</a></div>';
    }

    function renderSticker(container, config, reviews, starColor, langCode) {
        var ratingNum = parseFloat(config.rating) || 5.0;
        var total = parseInt(config.total_reviews, 10) || reviews.length;
        var googleUrl = safeUrl(config.google_url);
        container.innerHTML = '<a class="grr-sticker" href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer">' +
            '<div class="grr-sticker-score">' + escapeHtml(ratingNum.toFixed(1)) + '</div>' +
            '<div class="grr-sticker-info">' +
            '<strong>' + escapeHtml(ratingWord(langCode, ratingNum)) + '</strong>' +
            renderStars(ratingNum, starColor, 15) +
            '<span>' + escapeHtml(total) + ' ' + escapeHtml(config.source === 'manual' ? t(langCode, 'reviews') : t(langCode, 'googleReviews')) + '</span></div>' +
            (config.source !== 'manual' ? GOOGLE_SVG : '') + '</a>';
    }

    function renderCta(container, config, reviews, starColor, langCode) {
        var ratingNum = parseFloat(config.rating) || 5.0;
        var total = parseInt(config.total_reviews, 10) || reviews.length;
        var googleUrl = safeUrl(config.google_url);
        container.innerHTML = '<div class="grr-cta-card">' +
            (config.source !== 'manual' ? '<div style="display:flex;justify-content:center;">' + GOOGLE_SVG + '</div>' : '') +
            '<h4>' + escapeHtml(t(langCode, 'leaveReview')) + '</h4>' +
            '<p>' + escapeHtml(t(langCode, 'leaveReviewSub')) + '</p>' +
            '<div class="grr-cta-stats">' + renderStars(ratingNum, starColor, 16) +
            '<strong>' + escapeHtml(ratingNum.toFixed(1)) + '</strong>' +
            '<span>(' + escapeHtml(total) + ' ' + escapeHtml(t(langCode, 'reviews')) + ')</span></div><br>' +
            '<a href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer" class="grr-btn-write" style="padding:12px 24px;font-size:14px;">' +
            escapeHtml(t(langCode, 'writeReview')) + ' →</a></div>';
    }

    function renderFloating(container, config, reviews, starColor, toggles, langCode) {
        var bName = escapeHtml(config.business_name || t(langCode, 'googleReviews'));
        var rating = (parseFloat(config.rating) || 5.0).toFixed(1);
        var total = parseInt(config.total_reviews, 10) || reviews.length;
        var pos = config.position === 'left' ? ' grr-float-left' : '';
        var inlineMode = container.getAttribute('data-preview-inline') === 'true' ? ' grr-float-inline' : '';

        var html = '<div class="grr-floating-wrap' + pos + inlineMode + '">' +
            '<button type="button" class="grr-floating-btn" aria-expanded="false">' +
            (config.source !== 'manual' ? GOOGLE_SVG : '') +
            '<span style="text-align:start;">' +
            '<span style="display:flex;align-items:center;gap:5px;"><strong style="font-size:14px;">' + escapeHtml(rating) + '</strong>' + renderStars(rating, starColor, 14) + '</span>' +
            '<span style="display:block;font-size:11px;color:var(--grr-muted);">' + escapeHtml(total) + ' ' + escapeHtml(config.source === 'manual' ? t(langCode, 'reviews') : t(langCode, 'googleReviews')) + '</span></span></button>' +
            '<div class="grr-float-drawer" role="dialog" aria-label="' + bName + '">' +
            '<div class="grr-drawer-head">' +
            '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' + (config.source !== 'manual' ? GOOGLE_SVG : '') + '<strong style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + bName + '</strong></div>' +
            '<button type="button" class="grr-drawer-close" aria-label="' + escapeHtml(t(langCode, 'close')) + '">&times;</button></div>';

        for (var i = 0; i < reviews.length; i++) {
            html += buildCard(reviews[i], config, { show_google_logo: false, truncate_text: true, show_avatars: toggles.show_avatars, show_stars: toggles.show_stars, show_verified: toggles.show_verified, show_date: toggles.show_date }, starColor, langCode);
        }
        html += '</div></div>';
        container.innerHTML = html;

        var btn = container.querySelector('.grr-floating-btn');
        var drawer = container.querySelector('.grr-float-drawer');
        var closeBtn = container.querySelector('.grr-drawer-close');
        if (btn && drawer) {
            btn.addEventListener('click', function () {
                var open = drawer.classList.toggle('is-open');
                btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
                    drawer.classList.remove('is-open');
                    btn.setAttribute('aria-expanded', 'false');
                }
            });
        }
        if (closeBtn && drawer) {
            closeBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                drawer.classList.remove('is-open');
                if (btn) btn.setAttribute('aria-expanded', 'false');
            });
        }
        bindAvatarFallbacks(container);
        bindReadMore(container, langCode);
    }

    function renderFallback(container, message) {
        container.innerHTML = '';
        var box = document.createElement('div');
        box.className = 'grr-fallback';
        box.textContent = message;
        container.appendChild(box);
    }

    function processReviews(reviews, config) {
        var list = Array.isArray(reviews) ? reviews.slice() : [];
        var minRating = parseInt(config.min_rating, 10) || 1;
        var hideEmpty = config.hide_empty === true || config.hide_empty === 'true' || config.hide_empty === '1';

        list = list.filter(function (r) {
            var okRating = (parseFloat(r.rating) || 5) >= minRating;
            var okText = !hideEmpty || String(r.text || '').trim().length > 0;
            return okRating && okText;
        });
        if (!list.length && Array.isArray(reviews)) list = reviews.slice();

        if (config.sort === 'highest') {
            list.sort(function (a, b) { return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0); });
        } else if (config.sort === 'lowest') {
            list.sort(function (a, b) { return (parseFloat(a.rating) || 0) - (parseFloat(b.rating) || 0); });
        }

        var limit = parseInt(config.limit, 10);
        if (limit > 0 && list.length > limit) {
            list = list.slice(0, limit);
        }
        return list;
    }

    function renderWidget(container, rawConfig) {
        injectStyles();
        var config = clone(rawConfig || PRESETS.preset_dental);
        var langCode = resolveLang(config.lang);
        var layout = config.layout || 'carousel';
        var theme = config.theme || 'light';
        var starColor = /^#[0-9a-fA-F]{3,8}$/.test(String(config.star_color || '')) ? config.star_color : '#fbbc04';
        var accentColor = /^#[0-9a-fA-F]{3,8}$/.test(String(config.accent_color || '')) ? config.accent_color : '#2563eb';
        var radius = /^[0-9]+(px|rem|em|%)$/.test(String(config.border_radius || '')) ? config.border_radius : '16px';
        var toggles = config.toggles || {};
        var reviews = processReviews(config.reviews || [], config);

        container.className = 'grr-widget-container grr-theme-' + escapeHtml(theme);
        container.setAttribute('dir', I18N[langCode].dir);
        container.setAttribute('lang', langCode);
        container.setAttribute('role', 'region');
        container.setAttribute('aria-label', config.business_name || t(langCode, 'googleReviews'));
        container.style.setProperty('--grr-radius', radius);
        container.style.setProperty('--grr-accent', accentColor);

        if (!reviews.length && layout !== 'cta' && layout !== 'badge' && layout !== 'badge_card' && layout !== 'mini_badge' && layout !== 'sticker') {
            renderFallback(container, t(langCode, 'noReviews'));
            return;
        }

        switch (layout) {
            case 'slider':     renderSpotlight(container, config, reviews, starColor, toggles, langCode); break;
            case 'grid':       renderGrid(container, config, reviews, starColor, toggles, langCode); break;
            case 'list':       renderList(container, config, reviews, starColor, toggles, langCode); break;
            case 'quote':      renderQuoteWall(container, config, reviews, starColor, toggles, langCode); break;
            case 'badge':      renderBadge(container, config, reviews, starColor, langCode); break;
            case 'badge_card': renderBadgeCard(container, config, reviews, starColor, langCode); break;
            case 'mini_badge': renderMiniBadge(container, config, reviews, starColor, langCode); break;
            case 'ribbon':     renderRibbon(container, config, reviews, starColor, langCode); break;
            case 'sticker':    renderSticker(container, config, reviews, starColor, langCode); break;
            case 'cta':        renderCta(container, config, reviews, starColor, langCode); break;
            case 'floating':   renderFloating(container, config, reviews, starColor, toggles, langCode); break;
            default:           renderCarousel(container, config, reviews, starColor, toggles, langCode); break;
        }
    }

    function initSingleWidget(container) {
        if (container.getAttribute('data-grr-initialized') === 'true') return;
        container.setAttribute('data-grr-initialized', 'true');

        var widgetId = container.getAttribute('data-widget-id') || 'preset_dental';
        var inlineConfig = container.getAttribute('data-config');

        if (inlineConfig) {
            try {
                var parsed = applyDomOverrides(container, JSON.parse(inlineConfig));
                renderWidget(container, parsed);
                return;
            } catch (e) {}
        }

        if (PRESETS[widgetId]) {
            renderWidget(container, applyDomOverrides(container, clone(PRESETS[widgetId])));
            return;
        }

        if (widgetId === 'manual') {
            var manualFallback = clone(PRESETS.preset_dental);
            manualFallback.source = 'manual';
            manualFallback.business_name = 'Customer Reviews';
            renderWidget(container, applyDomOverrides(container, manualFallback));
            return;
        }

        // Only hit remote API when explicitly permitted and not in local-only mode.
        var apiBase = (container.getAttribute('data-api-base') || (window.GRReviewConfig && window.GRReviewConfig.apiBase) || DEFAULT_API_BASE).replace(/\/$/, '');
        var allowRemote = container.getAttribute('data-allow-remote') !== 'false';
        if (!allowRemote || !/^https:\/\//i.test(apiBase)) {
            renderWidget(container, applyDomOverrides(container, clone(PRESETS.preset_dental)));
            return;
        }

        var xhr = new XMLHttpRequest();
        xhr.open('GET', apiBase + '/api.php?action=get_widget&id=' + encodeURIComponent(widgetId), true);
        xhr.timeout = 10000;
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status === 200) {
                try {
                    var res = JSON.parse(xhr.responseText);
                    if (res && res.status === 'success' && res.data) {
                        renderWidget(container, applyDomOverrides(container, res.data));
                        return;
                    }
                } catch (e) {}
            }
            renderWidget(container, applyDomOverrides(container, clone(PRESETS.preset_dental)));
        };
        xhr.onerror = xhr.ontimeout = function () {
            renderWidget(container, applyDomOverrides(container, clone(PRESETS.preset_dental)));
        };
        xhr.send();
    }

    function initWidgets() {
        injectStyles();
        var containers = document.querySelectorAll('.grr-widget-mount, [data-grreview], [data-widget-id], #gr-review-widget');
        for (var i = 0; i < containers.length; i++) {
            initSingleWidget(containers[i]);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initWidgets);
    } else {
        initWidgets();
    }

    window.GRReviewWidget = {
        version: '2.2.0',
        init: initWidgets,
        render: renderWidget,
        languages: Object.keys(I18N),
        getPreset: function (id) {
            return clone(PRESETS[id] || PRESETS.preset_dental);
        },
        presets: PRESETS
    };
})();
