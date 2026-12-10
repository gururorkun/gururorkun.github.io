# Website standard

Use the homepage, `varlik-takip/` and `chess-cards/` as the reference implementation for future apps. GitHub Pages remains the host; no build step or third-party frontend dependency is required.

- Shared styles: `assets/site.css`. Homepage-specific catalogue layout: `assets/home.css`. Use its spacing, typography, buttons, app cards, document layout and responsive navigation. Product and document pages use the common neutral palette defined in `assets/product.css`; product artwork may use app-specific colors.
- Shared language behavior: `assets/language.js`, loaded in the head. First visit follows the browser language (Turkish for `tr`, English otherwise). Explicit `?lang=tr` / `?lang=en` wins over saved preferences; a choice is saved across pages and visits. Legacy `#english` links remain supported. Storage being blocked must not break the selector.
- Translate short text using `data-tr` and `data-en`. Translate descriptions and titles too. Long support/privacy articles use `lang` and `data-content-lang` containers. Without JavaScript both article translations remain readable and Turkish short text is the fallback.
- Every page has the same header, TR/EN selector, skip link, main landmark and footer. Keep a single visible h1 per selected language, visible keyboard focus and at least 44px interactive targets where possible. Respect reduced motion.
- Published app: use the correct verified App Store ID in the homepage card, app landing page and public README. A per-app `app.html` short link may redirect to the public listing, and a per-app README can collect official URLs. The app's landing/support pages may use Apple's `apple-itunes-app` meta tag to show an iOS smart banner.
- New app: add `<slug>/index.html`, `support.html`, `privacy.html` and `assets/icon.png`; add a homepage card. Use the real app icon, product hero, three feature summaries, App Store link, and support/privacy links. Do not invent store availability, screenshots, or features.
- Preserve published support/privacy URLs and disclosure text. Translate policies faithfully; changes to product behavior or policy substance need their own review.
- Keep the developer email, canonical URL, favicon and Apple touch icon accurate. All apps share root `app-ads.txt` for the same AdMob publisher; never duplicate publisher lines per app.

Before publication: check both languages, navigation and reload persistence; 390px and desktop layouts; every local link/image; legacy English links; and root `app-ads.txt`. App Store developer website should point to this domain so AdMob can discover the file.

## Portfolio identity and navigation

- The homepage uses the developer GOU mark at `assets/site-icon.svg`, PNG fallback and Apple touch icon; individual product pages retain their own app favicons. The shared header uses the developer mark. New apps must not replace the root icon.
- Present each app once, in the relevant catalogue group. Each card contains exactly one product, App Store, support and privacy link. Do not duplicate support/privacy in a second directory; retain `#support` as a legacy anchor to the app catalogue. Preserve public URLs and localized labels.
- Document pages use the responsive `document-page` and `paper` layout. Preserve policy wording and product accents. Keep both article languages readable if JavaScript is disabled.

## Product content standard

- Review the app repository, released version information and public App Store listing before changing product descriptions. Separate release candidates from shipped features; never advertise disabled or unverified cloud collaboration as available.
- Each landing page explains the actual core workflow, major feature systems and practical progression, with matched TR/EN text. Keep real screenshots and illustrative artwork clearly distinguished. Preserve support/privacy URLs and policy content.

## GOU brand system

Use the geometric GOU emblem at small sizes (favicon, navigation and Apple touch icon); show the full GOU typographic wordmark and developer name together in the homepage header. Avoid a second oversized brand panel. Do not compress three letters into the square favicon or append a decorative dot. The emblem is shared by the website, while product-specific favicons remain separate. Palette: deep navy #172b3c, off-white #f7fafc and integrated mint accent #71dac5.

## Product claim regression checks

Before changing descriptions, review `CONTENT-AUDIT.md`, the active app's navigation/feature gates and the published App Store release notes. After edits, run `node scripts/verify-site.cjs` in the website checkout. It checks page structure, links, localized attribute pairs, the shared brand and known disabled-feature regressions. It supplements, not replaces, actual mobile/desktop rendering and released-device QA.

## Product and document layout

- `assets/product.css` is loaded after existing app styles on product, support and privacy pages; the approved homepage and its `assets/home.css` are independent. Prefer the neutral GOU palette for navigation, content, cards and documents; original app icons and product artwork remain distinct.
- Use the same compact header, explicit app identity, one primary download action and a short section navigation on each product page. Keep contextual links only where they help, such as the real-screenshot listing or workspace help. Do not duplicate support and privacy actions in every section or footer.
- Use readable support and policy pages with app identity, optional contents links, visible focus and existing deep links preserved. Do not rewrite legal statements during a visual refresh. Clearly mark illustrations and historical screenshots as such.

For an app without a verified App Store listing, publish the overview, support and privacy pages normally in present tense. Omit the App Store action and smart banner until an actual listing is verified; do not use a placeholder or advertise a release date.
