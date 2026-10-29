=== GR Review - Reviews Widget for Google ===
Contributors: besthelptool
Donate link: https://besthelptool.com/
Tags: google reviews, reviews widget, google business reviews, testimonials, customer reviews
Requires at least: 5.6
Tested up to: 7.1
Stable tag: 1.0.2
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Embed responsive customer reviews and Google star ratings on your WordPress site in Carousel, Masonry Grid, List, Floating Badge, or Compact Pill formats.

== Description ==

⭐ **Showcase verified Google reviews & 5-star customer ratings on your WordPress site in minutes** — Zero Google Cloud credentials, zero complex API keys, sub-10ms lightweight engine, and 100% Core Web Vitals ready.

**GR Review** is an ultra-fast, zero-dependency WordPress plugin engineered to embed your real Google Maps listing testimonials and star ratings anywhere on your site. Increase organic search CTR, build instant customer trust, and supercharge sales conversions with authentic social proof!

🚀 **Unlimited Views & 100% Free Forever** — Unlike other plugins that meter your traffic, limit your widget count, or lock layouts behind expensive subscriptions, GR Review is 100% free, GPL verified, and includes unlimited page views with zero forced attribution watermarks.

🔗 [🚀 Online Generator & Live Demos](https://besthelptool.com/) | [👑 Upgrade to Pro ($2.99/month)](https://3784150980641.gumroad.com/l/kqzon) | [📖 Review Schema Recipe Guide](https://besthelptool.com/blog/google-reviews-schema-recipe-wordpress/) | [⚖️ Feature Comparison (2026)](https://besthelptool.com/blog/best-google-reviews-plugins-wordpress-comparison/) | [🛠️ Developer Docs & Code Snippets](https://besthelptool.com/blog/gr-review-developer-docs-code-snippets/) | [🎁 Explore More Free Business Tools](https://besthelptool.com/protools/)

---

### 🌟 Why Site Owners & Developers Choose GR Review

* 🔑 **Zero Google Cloud Console or API Keys** — Connect your verified Google business listing in 30 seconds. No Google Cloud credentials, credit card setup, or billing quotas required.
* ⚡ **Sub-10ms Lightweight Footprint** — Pure vanilla JavaScript under 12KB with zero jQuery dependency and zero render-blocking scripts. Guaranteed green Google PageSpeed and Core Web Vitals score.
* 🎨 **5 Beautiful High-Converting Layout Styles**:
  * 🎠 **Interactive Touch Carousel Slider**: Ultra-smooth horizontal swipe carousel with navigation arrows, touch gestures, and pagination dots.
  * 🧱 **Masonry Review Grid**: Dynamic multi-column responsive review wall that automatically adapts to desktop, tablet, and mobile screens.
  * 📜 **Vertical Testimonial Feed**: Clean chronological review list perfect for dedicated testimonials and case study landing pages.
  * 📌 **Sticky Floating Corner Badge**: Minimal bottom-corner drawer badge that expands on click without obstructing site content.
  * 🏷️ **Compact Header & Footer Badge**: High-density star rating pill displaying your verified 4.9★ aggregate score and customer avatars.
* 👁️ **Instant Interactive Sandbox Preview** — Test and preview all layouts, color schemes, and authentic business presets live inside wp-admin without network delay.
* ✍️ **Direct "Write a Review" CTA** — High-converting call-to-action button linking customers directly to your Google Maps review dialog to collect more 5-star reviews.
* ⭐ **Smart Star Rating Filters** — Filter to display only 4★ and 5★ reviews, or 5★ reviews exclusively, highlighting your best social proof.
* ☀️ **Light & Dark Mode Theming** — Seamless styling matching any WordPress theme with customizable accent colors, star colors, and card border radii.
* 🧩 **Universal Page Builder Compatibility** — 100% compatible with Gutenberg Block Editor, Elementor, Divi, Beaver Builder, Oxygen, Bricks, and classic widgets.
* 🛡️ **Zero WordPress Database Bloat** — Zero heavy database tables or slow queries; reviews render cleanly without bloating your MySQL database.
* 🔍 **SEO & Rich Schema Ready** — Structured JSON-LD recipe guides to help search engines index aggregate review stars directly in search results.
* 💎 **100% Free Forever & Open Source** — No locked layouts, no watermark locks, no hidden upsells.

---

---

### 👑 Simple 2-Plan Pricing: Free vs Pro White-Label ($2.99/month)

GR Review is 100% free and fully functional. For businesses, agencies, and webmasters who want completely unbranded widgets without attribution and higher display capacity, we offer a simple Pro plan:

* 🟢 **Free Plan ($0 / forever)**:
  * 1 Website Embed
  * Up to 5 Google Reviews Displayed
  * Interactive Carousel, Grid, List, Floating & Badge Layouts
  * Instant 1-Line Embed Code & iFrame
  * Zero Login • Zero Signup • No Account
  * Includes subtle "Powered by GR Review" badge

* 👑 **Pro Plan ($2.99/month)** — [Upgrade on Gumroad ($2.99/month) &rarr;](https://3784150980641.gumroad.com/l/kqzon)
  * **100% White–Label** — Completely remove all watermarks and branding
  * **10 Live Google Reviews Displayed** per widget
  * **1 Live Widget Embed** (Single Website / Location)
  * All 5 Layouts (Carousel, Grid, Feed, Floating Badge, Pill)
  * Custom colors, dark mode & custom styling
  * WordPress, Shopify, Wix, Squarespace, HTML
  * Only Gumroad Checkout • No Login Required
  * Instant Activation • Zero License Keys

### 📋 Shortcode Options & Customization Attributes

Embed your review widget anywhere using the simple `[grreview_google_reviews]` shortcode:

`[grreview_google_reviews id="preset_dental" layout="carousel" theme="light" min_rating="4"]`

#### Available Shortcode Parameters:
* 🆔 `id` — Your business preset or custom ID (e.g., `preset_dental`, `preset_bakery`, `preset_law`, or custom identifier). Default: `preset_dental`.
* 🎨 `layout` — Widget layout style (`carousel`, `grid`, `list`, `badge`, `floating`). Default: `carousel`.
* ☀️ `theme` — Color scheme (`light`, `dark`). Default: `light`.
* ⭐ `min_rating` — Minimum star rating filter (`4` for 4+ stars, `5` for 5★ only, `1` for all reviews). Default: `4`.

---

== External Services ==

This plugin relies on external services to fetch and display Google Business reviews:

1. **BestHelpTool GR Review Cloud API**
* **Service**: BestHelpTool GR Review API (https://besthelptool.site/grreview/)
* **Purpose**: Fetches public Google Business review data (ratings, review text, author names, avatars, review dates) and widget layout configuration for the specified widget preset or ID.
* **Data transmitted**: When a page containing the widget is viewed, the visitor's browser makes an HTTPS GET request to `https://besthelptool.site/grreview/api.php?action=get_widget&id=<widget_id>`. Only the widget preset identifier is transmitted. No personal data, IP tracking, cookies, or user credentials are sent or stored.
* **Terms of Service**: [Terms and Conditions](https://besthelptool.site/terms-and-conditions/)
* **Privacy Policy**: [Privacy Policy](https://besthelptool.site/privacy-policy-2/)

2. **Google Maps / Places Service**
* **Service**: Google Maps (https://maps.google.com)
* **Purpose**: Provides optional direct links for visitors to view your official business profile on Google Maps and submit verified reviews via the "Write a review" CTA button.
* **Data transmitted**: User interaction only. When a user clicks the business name or "Write a review" button, they are redirected via standard HTTPS link to the business's public Google Maps URL.
* **Terms of Service**: [Google Terms of Service](https://policies.google.com/terms)
* **Privacy Policy**: [Google Privacy Policy](https://policies.google.com/privacy)

== Installation ==

### Automatic Installation via WordPress Admin:
1. 🔌 Log in to your WordPress dashboard.
2. 🔍 Go to **Plugins &rarr; Add New**.
3. ⌨️ Search for `GR Review - Reviews Widget for Google` or click **Upload Plugin** and select the `gr-review-reviews-widget-for-google.zip` file.
4. 🚀 Click **Install Now** and then **Activate**.

### Manual Installation via FTP:
1. 📥 Download `gr-review-reviews-widget-for-google.zip` and extract the files.
2. 📁 Upload the `gr-review-reviews-widget-for-google` folder to the `/wp-content/plugins/` directory.
3. ⚡ Activate the plugin through the **Plugins** menu in WordPress.

### How to Display Reviews:
* 📋 **Using Shortcode**: Insert `[grreview_google_reviews id="preset_dental"]` into any page, post, or text widget.
* ⚙️ **Using Custom Configuration**: Configure your display at `wp-admin &rarr; Google Reviews` and copy the generated shortcode.
* 🧩 **Using Gutenberg Block**: Add the **GR Review** block directly in the block editor.
* 🧱 **Using Widget**: Navigate to **Appearance &rarr; Widgets**, find the **Google Reviews (GR Review)** widget and place it in your sidebar or footer.

== Frequently Asked Questions ==

= 🔑 Do I need a Google Cloud API key? =
No! You do not need a Google Cloud account, billing setup, or complex API key. The widget loads your listing details or customized verified reviews automatically with zero credentials.

= 🎨 Which layout styles are available? =
You can choose between Carousel Slider (touch friendly), Masonry Grid (dynamic columns), Vertical Testimonial List, Floating Corner Badge (expandable drawer), and Compact Rating Pill.

= ⚡ Will this plugin slow down my WordPress site? =
No! The client script is pure vanilla JavaScript under 12KB, loads asynchronously, and has zero external dependencies (no jQuery), keeping your Google PageSpeed and Core Web Vitals green.

= 🧩 Does it work with Elementor, Divi, and other page builders? =
Yes! Add a Shortcode or Custom HTML block in Elementor, Divi, Beaver Builder, Bricks, Oxygen, or Gutenberg and insert `[grreview_google_reviews]`.

= 👑 How much does the Pro White-Label plan cost? =
The Pro plan is just $2.99/month via secure Gumroad checkout at [https://3784150980641.gumroad.com/l/kqzon](https://3784150980641.gumroad.com/l/kqzon). It gives you 100% white-label embeds with all branding removed, up to 10 live reviews displayed, and instant activation without requiring passwords or license keys.

= 💎 Are there any hidden limits or locked features? =
No! This plugin is 100% free forever, fully functional, and contains no locked features, view quotas, or forced attribution watermarks.

= 🔍 Can I filter out negative reviews? =
Yes! Use the built-in rating filter to display only 4-star and 5-star reviews, or 5-star reviews exclusively.

== Screenshots ==

1. WordPress Admin Studio Builder with Live Interactive Sandbox Preview, multi-layout selector, business presets, and one-click shortcode generator.
2. Interactive Carousel Slider layout with 5-star Google ratings, verified badges, and touch navigation.
3. Modern Masonry Grid review wall layout dynamically adapting to desktop and mobile.
4. Compact Rating Badge and Sticky Floating Corner review drawer.

== Changelog ==

= 1.0.2 =
* Updated pricing to Pro Plan ($2.99/month) with direct Gumroad checkout.
* Added built-in rich demo reviews for BrightSmile Dental Studio, Artisan Bakery & Cafe, and Summit Legal Partners presets.
* Fixed admin live widget interactive preview rendering without external network latency.
* Updated all external documentation and generator links to besthelptool.com.
* Added high-specificity WordPress admin styling and asset cache-busting.

= 1.0.1 =
* WordPress.org Plugin Directory review compliance release.
* Added comprehensive "External Services" disclosure in readme for BestHelpTool API and Google Maps.
* Removed all license key checks, trialware mechanisms, and watermark locks; all features are 100% free and fully functional.
* Standardized all declarations, hooks, script handles, and options with the unique `grreview_` prefix.
* Removed directory banner and icon assets from the plugin zip package (moved to repository assets).
* Removed redundant `load_plugin_textdomain()` call (handled automatically by WordPress.org since 4.6).
* Reduced readme tags list to exactly 5 tags.

= 1.0.0 =
* Initial public release.
* 5 responsive layout options (Carousel, Grid, List, Floating, Badge).
* Shortcode `[grreview_google_reviews]` with customizable layout attributes.
* Classic sidebar widget support and Gutenberg block support.

== Upgrade Notice ==

= 1.0.2 =
* Built-in demo reviews, high-specificity admin styling, and instant live preview improvements.
