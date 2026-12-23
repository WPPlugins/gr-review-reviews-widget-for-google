=== GR Review – Google Reviews Widget ===
Contributors: besthelptool
Donate link: https://besthelptool.com/
Tags: google reviews, google reviews widget, google reviews embed, business reviews, testimonials
Requires at least: 5.8
Tested up to: 7.2
Stable tag: 1.2.0
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Google reviews widget for WordPress — 12 free layouts, 18 languages (RTL), Gutenberg block & shortcode, local caching & schema. No API keys.

== Description ==

**GR Review** is a fast, lightweight **Google reviews widget for WordPress** that lets you embed real Google Business reviews, star ratings, and customer testimonials in under a minute — **no Google Cloud API keys, no Google sign-in, no account required, and zero jQuery**.

Unlike cloud-only review widgets that cap your monthly page views, lock basic layouts behind paid accounts, or break if an external script goes down, GR Review **caches your synced reviews locally in WordPress**, includes **all 12 responsive layouts and 18 interface languages free**, and adds a built-in **manual testimonials builder** that works 100% offline.

[Live Online Studio & Demos](https://besthelptool.com/) | [GR Review Pro ($2.99/mo)](https://3784150980641.gumroad.com/l/kqzon) | [Developer Docs](https://besthelptool.com/gr-review-developer-docs-code-snippets/) | [Schema Guide](https://besthelptool.com/google-reviews-schema-recipe-wordpress/) | [Plugin Comparison](https://besthelptool.com/best-google-reviews-plugins-wordpress-comparison/)

= Why WordPress site owners choose GR Review =

* **No Google API keys or Google sign-in** — search by business name & city, Place ID, or Google Maps URL and cache reviews locally in WordPress.
* **Unlimited views & zero forced front-end branding** — no 200-view caps, no trial expiry, and no forced powered-by badge on your pages.
* **12 free responsive layouts** — Carousel Slider, Spotlight Slider, Masonry Grid, Vertical Feed, Quote Wall, Rating Badge Pill, Stacked Rating Card, Mini Rating Strip, Summary Ribbon, Excellent Sticker, Floating Corner Drawer, and Review Collector Card.
* **18 built-in interface languages (including RTL Arabic)** — English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Ukrainian, Arabic (RTL), Turkish, Hindi, Japanese, Chinese (Simplified), Korean, Swedish, Danish, and Romanian. Automatically detects page language (including WPML & Polylang). Original reviewer names and review text stay untouched.
* **Local caching + daily auto-sync** — reviews are stored in WordPress options and optionally refreshed daily via WP-Cron after you connect a listing. Visitor browsers never make external API calls for cached reviews.
* **Offline manual testimonials builder** — add, manage, and display custom customer reviews completely offline with clear "Customer Review" attribution.
* **Native Gutenberg block + shortcode + classic widget** — search for **Google Reviews (GR Review)** in the block editor, paste `[grreview_google_reviews]`, or use Elementor, Divi, Bricks, Beaver Builder, or Oxygen.
* **Optional JSON-LD structured data tab** — toggle `AggregateRating` and `Review` markup with a search preview illustration and honest Google eligibility guidance.
* **One-click Install Check** — confirm your widget and script are live on any published page of your site right from wp-admin.
* **Lightweight vanilla JS & conditional loading** — zero jQuery, ~18 KB gzipped single frontend engine, loaded **only** on pages that actually render a widget.
* **Privacy-first explicit consent** — activating the plugin makes **zero** external requests. External sync only runs after you tick the disclosure checkbox and click **Fetch & Cache**.
* **Multi-widget safe** — embed a Carousel on the homepage, a Mini Rating Strip in the hero, and a Floating Drawer across sections without duplicate DOM IDs.

= All 12 free layouts included =

* **Carousel Slider** — multi-card horizontal touch slider with keyboard navigation, dots, and optional autoplay
* **Spotlight Slider** — focused single-quote showcase with large stars and reviewer avatar
* **Masonry Grid** — responsive multi-column wall of customer reviews
* **Vertical Feed** — clean chronological review list for landing pages and testimonials pages
* **Quote Wall** — editorial blockquote cards with prominent quote marks
* **Rating Badge Pill** — compact rounded badge with overlapping avatar stack
* **Stacked Rating Card** — centered trust card with "EXCELLENT", large score, stars, and review count
* **Mini Rating Strip** — ultra-compact inline rating strip for hero sections and product pages
* **Summary Ribbon** — horizontal full-width trust bar with featured snippet and review CTA
* **Excellent Sticker** — bold score seal for sidebars, checkout trust sections, and footers
* **Floating Corner Badge** — sticky bottom-left or bottom-right button with expandable review drawer
* **Review Collector Card** — clean card inviting happy customers to leave a review on Google

= Transparent pricing: Free WordPress plugin vs Optional Cloud Pro =

* **Free ($0 forever)** — All 12 layouts, 18 languages (incl. RTL), Gutenberg block, shortcode, classic widget, local caching, daily auto-sync, manual testimonials builder, optional JSON-LD schema, Install Check, and unlimited page views. No account or credit card required.
* **GR Review Pro ($2.99/month, optional via Gumroad)** — [Upgrade on Gumroad](https://3784150980641.gumroad.com/l/kqzon) for extended live cloud review sets (10+ reviews), 100% white-label cross-platform embeds for Shopify, Wix, Squarespace, Webflow, and raw HTML, extra styling controls, and priority email support. Cancel anytime.

= Shortcode examples =

Basic embed using your connected default source:
`[grreview_google_reviews]`

Custom layout, theme, language, limit, and sorting:
`[grreview_google_reviews layout="carousel" theme="light" min_rating="4" limit="6" sort="highest" lang="auto"]`

Compact rating badge for headers or hero sections:
`[grreview_google_reviews layout="mini_badge" theme="dark"]`

Floating corner badge on the bottom left:
`[grreview_google_reviews layout="floating" position="left"]`

Manual offline testimonials in a Quote Wall:
`[grreview_google_reviews id="manual" layout="quote" theme="transparent"]`

Supported attributes: `id`, `layout` (`carousel`, `slider`, `grid`, `list`, `quote`, `badge`, `badge_card`, `mini_badge`, `ribbon`, `sticker`, `floating`, `cta`), `theme` (`light`, `dark`, `transparent`, `auto`), `min_rating` (`1`–`5`), `limit` (`1`–`30`), `sort` (`default`, `highest`, `lowest`), `lang` (`auto`, `en`, `es`, `fr`, `de`, `it`, `pt`, `nl`, `pl`, `uk`, `ar`, `tr`, `hi`, `ja`, `zh`, `ko`, `sv`, `da`, `ro`), `position` (`right`, `left`), `accent` (hex), `star_color` (hex), `radius` (e.g. `16px`), `autoplay` (`true`/`false`), `hide_empty` (`true`/`false`), `class`.

Aliases `[grreview_reviews]` and `[gr_google_reviews]` are supported for backwards compatibility.

= How to get started in 3 steps =

1. Install and activate **GR Review – Google Reviews Widget**.
2. Open **GR Review** in wp-admin. Choose **Google Live** (tick consent and click **Fetch & Cache**), **Manual** (offline testimonials), or **Demo Presets**.
3. Pick any of the 12 layouts, preview on Desktop/Mobile, then insert the **Google Reviews (GR Review)** Gutenberg block or paste the shortcode.

== Installation ==

= Automatic installation =
1. Go to **Plugins → Add New** in WordPress admin.
2. Search for **GR Review** or **Google Reviews Widget**.
3. Click **Install Now**, then **Activate**. (Activation makes zero external requests.)
4. Open **GR Review** in the admin menu to configure your reviews.

= Manual installation =
1. Upload the `gr-review-reviews-widget-for-google` folder to `/wp-content/plugins/`.
2. Activate the plugin via **Plugins** in WordPress.
3. Open **GR Review** in the left sidebar.

== Frequently Asked Questions ==

= Do I need a Google Cloud API key or Google account sign-in? =
No. Search by business name and city, Google Place ID, or Google Maps URL right inside wp-admin after accepting the external service disclosure. Manual testimonials and demo presets work completely offline.

= Are there monthly page view limits or forced branding? =
No. Every install gets unlimited page views, all 12 responsive layouts, and zero forced front-end powered-by badges.

= Does activating this plugin send data to external servers? =
No. Activation makes zero external requests. Your site only contacts `https://besthelptool.com/api.php` when you explicitly agree to the disclosure checkbox and click **Fetch & Cache** (and optionally once daily via WP-Cron afterward to refresh cached reviews). Cached reviews are served directly from WordPress without calling external APIs on visitor page loads.

= Can I display more than one widget on the same page? =
Yes. Version 1.2.0 assigns unique instance IDs to every widget, so you can place a Carousel, Mini Rating Strip, Review Collector Card, and Floating Corner Badge on the same page with zero conflicts.

= Does it support Gutenberg, Elementor, Divi, and multilingual sites? =
Yes. It includes a native **Google Reviews (GR Review)** Gutenberg block with sidebar controls, a classic sidebar widget, and shortcodes compatible with Elementor, Divi, Bricks, Beaver Builder, and Oxygen. All 18 UI languages work automatically with WordPress locale, WPML, and Polylang, including right-to-left (RTL) layout for Arabic.

= Can I filter which reviews are displayed by minimum star rating? =
Yes. You can choose to show all reviews (1–5 stars), 4★ and 5★ reviews, or 5★ reviews only, as well as sort by default, highest first, or lowest first, and hide reviews without text.

= Will enabling JSON-LD schema guarantee star ratings in Google search? =
No. Google does not display star rich results for self-serving `LocalBusiness` or `Organization` reviews, and eligibility is never guaranteed. The Schema & SEO tab includes a direct link to Google's Rich Results Test and official documentation so you can verify eligible pages before publishing.

= What does the optional Pro plan ($2.99/mo) add? =
The WordPress plugin is complete and usable free forever. The optional Cloud Pro plan ($2.99/month via Gumroad at https://3784150980641.gumroad.com/l/kqzon) provides extended cloud review sets (10+ reviews), 100% white-label cross-platform embeds for Shopify, Wix, Squarespace, Webflow, and HTML, plus priority support.

= Where can I get help or request features? =
Post in the [WordPress.org support forum](https://wordpress.org/support/plugin/gr-review-reviews-widget-for-google/) or browse our [Developer Docs](https://besthelptool.com/gr-review-developer-docs-code-snippets/).

== Screenshots ==

1. Studio Builder inside wp-admin — connect Google Live, add Manual Testimonials, or preview Demo Presets with all 12 free layouts.
2. Explore 12 responsive layouts including Carousel Slider, Spotlight Slider, Masonry Grid, Vertical Feed, and Quote Wall.
3. Compact badges, Stacked Rating Cards, Mini Rating Strips, Summary Ribbons, and Excellent Stickers for headers and checkout trust.
4. Built-in 18-language interface switcher with automatic locale detection (WPML/Polylang) and right-to-left (RTL) Arabic support.
5. Light, Dark, Transparent, and Auto (system preference) themes ready for any WordPress design.
6. Native Gutenberg block with full Inspector Controls plus one-click shortcode generator.
7. Offline Manual Testimonials Builder — manage customer reviews locally with clear Customer Review labels.
8. Optional Schema & SEO tab with JSON-LD markup, search preview illustration, and honest Google eligibility guidance.
9. Built-in Install Check verifies your widget and script are live on any published page of your site.
10. Review Collector CTA Card and expandable Floating Corner Badge drawer (bottom-left or bottom-right).

== External Services ==

Activating this plugin makes **zero** external network requests. External services are only contacted as disclosed below:

= 1. BestHelpTool GR Review API =
* **Service URL:** https://besthelptool.com/api.php (HTTPS only)
* **Purpose:** Retrieves public Google Business listing details and reviews when you search and cache a business in wp-admin, and optionally refreshes cached reviews once per day via WP-Cron.
* **When contacted:** Only after an administrator explicitly agrees to the in-plugin disclosure and clicks **Fetch & Cache** (or **Sync Now**, or the scheduled daily refresh for an already-connected listing). Manual testimonials and demo presets never contact this API. Cached widgets serve data locally from WordPress options; visitor browsers only contact this API if you manually use a shortcode ID that is not cached locally.
* **Data sent:** The business search query / Place ID / Maps URL entered by the administrator, the site URL (in HTTP user-agent), and plugin version. No WordPress passwords, user emails, or visitor personal data are sent.
* **Privacy Policy:** https://besthelptool.site/privacy-policy-2/
* **Terms of Service:** https://besthelptool.site/terms-and-conditions/

= 2. Google Maps (Links & Optional Reviewer Avatars) =
* **Service URL:** https://maps.google.com and Google-hosted reviewer avatar URLs returned with synced reviews
* **Purpose:** "Write a review" and badge links open your public Google Maps listing when clicked. Synced reviewer profile images load lazily in the browser with safe local SVG-initials fallbacks.
* **Data sent:** Standard browser navigation / image request headers (IP address and user-agent) only when a visitor clicks a link or loads an enabled Google avatar.
* **Privacy Policy:** https://policies.google.com/privacy
* **Terms of Service:** https://policies.google.com/terms

= 3. WordPress.org Plugin Directory API (Optional, Admin Only) =
* **Service URL:** https://api.wordpress.org/plugins/info/1.2/
* **Purpose:** After you have consented and configured a widget, wp-admin checks the plugin's public review count (cached for 24 hours) so it can display a non-intrusive feedback prompt. No site content, user data, or account data is included.
* **Privacy Policy:** https://wordpress.org/about/privacy/

== Changelog ==

= 1.2.0 =
* Security: Fixed AJAX nonce verification logic on admin handlers, eliminated unescaped DOM `.html()` writes, enforced strict same-host validation in Install Check, validated remote URLs and CSS values, and removed inline `onerror` handlers for CSP compatibility.
* Fixed critical bug: Resolved `widget.js` API base fallback that previously derived from local WordPress plugin URLs instead of `https://besthelptool.com`.
* Fixed duplicate DOM IDs (`id="gr-review-widget"`, floating drawer IDs, half-star gradient IDs) so multiple widgets render cleanly on the same page.
* New: Added real native Gutenberg block (`assets/js/block.js`) with layout, theme, language, sorting, limit, autoplay, and floating position controls.
* New: Expanded from 5 to 12 free responsive layouts (added Spotlight Slider, Quote Wall, Stacked Rating Card, Mini Rating Strip, Summary Ribbon, Excellent Sticker, and Review Collector Card).
* New: Added 18 built-in interface languages with auto-detection (WordPress, WPML, Polylang) and RTL layout for Arabic.
* New: Added `transparent` and `auto` (system dark/light) themes, sorting (`default`, `highest`, `lowest`), display limit (`1–30`), `hide_empty`, `autoplay`, floating corner position (`left`/`right`), and custom accent/star/radius controls.
* New: Added explicit external-service consent gate, local WP-options caching with **Sync Now**, **Disconnect**, and daily WP-Cron refresh.
* New: Added **Schema & SEO** tab with optional JSON-LD output and honest Google eligibility guidance, plus **Install Check** tab to verify widgets are live on any page.
* New: Added custom monochrome SVG admin menu icon, clean Plugins action links, full `uninstall.php` cleanup, honest "Customer Review" labeling for manual testimonials, and compliant WordPress.org feedback prompt.
* Compliance & SEO: Removed broken `besthelptool.site` 404 fallback, updated Plugin URI to indexed `https://besthelptool.com/`, switched direct doc links to avoid 301 hops, updated readme tags/short description/headings to WordPress.org standards, and tested up to WordPress 7.2.

= 1.1.0 =
* Positioned the shortcode generator directly below the Google Reviews source section.
* Upgraded Google Maps Place Preview resolution and cleaned up JSON-LD recipe formatting.

= 1.0.9 =
* Added bidirectional Cloud Studio deep-linking from wp-admin.

= 1.0.8 =
* Added Connected Business status card, auto-scroll to preview, and client sync improvements.

= 1.0.7 =
* Improved WordPress.org readme formatting.

= 1.0.6 =
* Added automated Google Business reviews search and sync engine.

= 1.0.5 =
* Added in-dashboard Manual Reviews builder.

= 1.0.4 =
* Compatibility update for WordPress 7.1.

= 1.0.3 =
* Metadata update and JSON-LD recipe snippet.

= 1.0.2 =
* Updated Pro plan link and added demo presets.

= 1.0.1 =
* WordPress.org compliance update with External Services disclosure and `grreview_` prefixing.

= 1.0.0 =
* Initial public release with 5 layouts and `[grreview_google_reviews]` shortcode.

== Upgrade Notice ==

= 1.2.0 =
Major security, reliability, and feature upgrade: fixes critical CSRF and multi-widget ID bugs, adds a real Gutenberg block, 12 free layouts, 18 languages (incl. RTL), explicit consent, local daily sync, Schema & SEO tab, and Install Check. Recommended for all users.
