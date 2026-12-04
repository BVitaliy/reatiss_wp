# Project Rules

## Project context
- WordPress **custom theme** (`wp-content/themes/reatiss`), no page-builder plugins
- Reatiss — semiconductor reverse engineering / IC analysis company site (English)
- Built by integrating a static PHP markup project into WordPress
- Markup source of truth: `/Applications/MAMP/htdocs/reatiss/app/` (+ its `CLAUDE.md` —
  component list, adaptive rules, JS modules). When a template looks wrong, diff it
  against the original markup before "fixing" the CSS
- Local site: http://localhost:8888/reatiss_wp (DB `reatiss_wp`, table prefix `rts_`)
- Site language English only (qTranslate-XT not installed); the front end is always English.
  **The admin is Ukrainian**: every admin string (ACF labels / instructions, CPT labels, menus,
  Site Settings) is an English source string in the `reatiss` text domain
  (`acf/settings/l10n_textdomain`), translated by `languages/uk.po` → `uk.mo` + `uk.l10n.php`.
  Each user's profile language picks the admin language (admin = `uk`; English editors pick
  English). **New admin strings: write them in English and add the Ukrainian to uk.po, then
  rebuild uk.mo / uk.l10n.php.** SEO via Yoast.
- WP core was copied from malvy_wp — a Ukrainian build (`$wp_local_package = 'uk'` in
  wp-includes/version.php). The `WPLANG` option is set to '' on purpose: without it the whole
  site (front `<html lang>`, login) falls back to Ukrainian.
- Reference integration with the same conventions: `/Applications/MAMP/htdocs/malvy_wp`

## Integration plan (stages)
1. Infrastructure — WP, plugins, security, theme skeleton, assets, header / footer /
   modals, Site Settings, menus, CF7 forms, text pages, 404 ✅
2. Page builder + Home ✅
3. About ✅
4. Services / Labs / Expertise (CPTs, list pages, singles on the builder) ✅
5. Blog / Events / Authors ✅
6. On Shelf + forms (reCAPTCHA keys later) ✅
7. Search (live + results page), Contacts, map ✅
8. Content seed, Yoast, performance, team checklist, adaptive QA ✅

## Project structure
```
functions.php     — constants + require bootstrap only
functions/        — PHP feature classes and helpers (init, security, admin, media, forms…)
languages/        — uk.po / uk.mo / uk.l10n.php — Ukrainian admin
acf-json/         — ACF field groups (source of truth — see .claude/acf-flexible-content.md)
templates/        — page templates
template-parts/   — section partials ported from the markup's template-parts/
template-parts/global/ — header, footer, modals, page-top (breadcrumbs)
js/               — markup JS as delivered + WP-only files (app-cf7.js); js/vendors/ = third-party
css/              — compiled CSS (do not edit; generated from scss/ by `gulp styles`)
scss/             — SCSS from the markup; WordPress-only additions go to scss/style/_wp.scss,
                    local @font-face in scss/main/_fonts.scss
img/ fonts/ video/ — theme assets (icons, logo, 404 art, solutions scene clips);
                    content images / videos / PDFs / models belong in the media library
logs/             — custom logs (rts_log()), gitignored
```

## Deviations from the markup (keep the list short and current)
- Fonts are local (`fonts/*.woff2`, `scss/main/_fonts.scss`) instead of Google Fonts.
- `js/app-gallery.js`, `js/app-model.js`: on-demand vendor URLs are prefixed with
  `window.reatissThemeUrl` (set inline before app-global.js).
- Forms are CF7 (`form.rts-form`), not `.js-form`: error states / busy button / "thanks"
  popup in `js/app-cf7.js`; CF7 wrap fix in `_wp.scss`. Field HTML lives in the CF7 form
  editor (`label.field > span.field__label + [tag class:field__input] + span.field__error`),
  submit = `[rts_submit "Send"]`. Mails: one layout for all forms — `template-parts/mail/layout.php`
  via `wpcf7_mail_components` (`RTS_Forms::mail_layout()`); the Mail tab keeps a plain body
  (“Label: [field]” per line; a body written in HTML is sent untouched, the “Use HTML” box alone does not matter); logo = Site
  Settings → Forms `mail_logo`, else `img/logo-email.png`. WP HTML Mail's template is off for CF7.
- `js/app-header.js`: the demo search code (results toggle on typing, `submit` blocked) is
  removed — live results and the real submit are `js/app-search.js`.
- Solutions block 3D teardown (markup a5081a4): `js/app-solutions-3d.js` (ES module, three.js r183 from
  `js/vendors/three.module.min.js` + `three.core.min.js`, textures `img/home/solutions-3d/`) is imported by
  `app-solutions.js` ≥1200 with WebGL2; URL + version in the section's `data-scene`, `imgBase` =
  `window.reatissThemeUrl`. Client edits (Nov 16): the package
  flips once and stays pads-up (no flip back), LGA pads stay on the board, package layers = the client's
  photos `package-1…4.webp` (pins + SMD, metal, metal, lid; the metal layers mirrored so every notch is on
  the right; the lid shows its inside — `package-4-inside.webp`, the die's gold contact square — at the
  bottom of the stack), die-2 tinted copper; SSD label text blurred, batteries "Model A1234"; items = blue
  dot · title (links like the item's link) ·
  1–2 lines · text link, no lines to the layers (two columns by the model: left under the title, right by
  the die; low screens: text to one line, then title + link only), block CTA (`cta_text` + `cta_btn`) under
  the scene; the final shot keeps between the header and the CTA. No WebGL → the video scene; <1200 → `video/solutions-mobile.mp4` (or the
  block's «Mobile video»): a square loop rendered from the 3D scene — `?solrender` = the model alone, centred;
  capture frames over progress 0→1 headless (1080², SwiftShader) and encode H.264 (fade in/out, end hold),
  poster `img/home/solutions-3d/mobile-poster.webp`. **Re-render it after scene changes.** The block's Nov 16
  content reaches a server via `RTS_Solutions_Migration` (functions/solutions.php, once — v2: into the
  untouched 4-item seed or its own v1, never into a block edited by hand). `RTS_Content_Migration`
  (functions/migration-content.php, once) does the same for the home stats lead, the On Shelf title / text
  and the six reports still named after the old seed (+ the 13th report). QA: `?solp=0..1`
  (headless: suppress the promo popup via sessionStorage `reatiss-promo-service` / `reatiss-toast-closed`).
  Since Nov 16 the block is edited in WP only (the markup is no longer the source for it).
  Client edits (Dec 2): the die layers' final spots are solved against the last shot's camera
  (`dieLayout()` — equal gaps on screen, left edges in line); hover dots brighter (`lit` / `swell` in
  app-stats.js AREAS, no chip hole in 3D); mobile list without illustrations; block field «Scroll
  animation» = standard | fast (half the length) | steps (three stops, each scroll glides to the next
  with Lenis locked) — class `home-solutions--{mode}`, preview any with `?solscroll=`.
- `js/app-solutions.js`: reads optional `data-zoom` (`[[in, out], …]` seconds of the layers clip,
  one pair per item) from the section — the block's videos and zoom timings are editable; empty
  = the theme's `video/chip1|2.mp4` and the measured `ZOOM`.
- `app-select.js` (as delivered) never hides the closed list — `_wp.scss` makes `.select__list:not(.is-open)`
  hidden + unclickable.
- `js/app-wp.js`: editor links to `#consultation` / `#reports` open those popups.
- Consent checkbox (client, not in the markup): CF7 `[acceptance]` inside `div.field-check field--full`,
  form setting `acceptance_as_validation: on`; unticked → not sent, red + nudge (`app-cf7.js`). Link the
  text to `#privacy-policy` — `RTS_Forms::privacy_link()` swaps in the Privacy Policy page URL.
  `RTS_Consent_Migration` (forms.php, once) adds it to every `[rts_submit]` form lacking it on a server.
- Header (client): one background, `.header::before`, always edge to edge — transparent over the hero,
  white glass at the top of inner pages (`header--light`), `#04041ce8` (blur 8) once scrolled; only its
  colour fades. `.header__inner` has no background of its own (two layers showed).
- Title reveal = words rise in (`app-titles.js`); the markup's 0/1 "decode" is gone (titles + statement).
- Running lines: 1.3× faster than `data-duration` + a fading tail of dash copies (`app-lines.js`);
  "snail" trail (client, Dec 2 / 4): the dash drags a blue trail `TRAIL_LEN` px long — `TRAIL_PIECES`
  stacked translucent one-dash pieces on `pathLength="1"`, a smooth fade to its end (attr
  `stroke-dashoffset` — GSAP rounds the CSS px value) — breathing; after the lap it slides off the line's
  end the way it moves (no beads / dashes — client); built by
  the script, no markup. While app-animations.js "trace" wipes the line in, `.run-line.is-tracing`
  hides + pauses the dash and trail (events `rts:tracing` / `rts:traced`) — they set off together after.
- Video banner: optional title (h2 by default) + text over the video, left as on the home hero, above the
  centred button, own shade.
- Section partials take every text from fields; decorative run-lines (`.run-line` SVG paths)
  stay hardcoded in the block partials, as in the markup.
- Menus come from WP (`RTS_Nav_Walker` adds `.is-active` / `aria-current`); app-header.js's
  demo active-link code matches nothing on WP URLs and is harmless.

## Page builder
- ACF flexible content `page_builder` (group `group_rts_page_builder`) on pages and on
  service / lab / expertise singles. Layout `foo_bar` → `template-parts/blocks/foo-bar.php`
  with the row as `$args` (`functions/builder.php`). First sub-field `{layout}_hide`.
- Blocks print only what is filled: a block returns only when nothing at all is set; title, text,
  button, media and the list are each checked (block-level fields are not required in ACF). Section
  titles: `title_tag` select (h1–h6 / p, default = the markup's tag) → `rts_title( $args, 'h2', $class )`.
- Every `<a>` has an aria-label (visible text; “(opens in a new tab)” added): `rts_link_attrs( $link,
  $label )`, `rts_aria_label()`, menus via the walker, editor HTML via `rts_label_links()`.
- Every rendered row is followed by `.spacer-xl` (`seo` → `.spacer-sm`); hidden rows print
  nothing, so no gaps.
- A page whose first block is in `RTS_DARK_TOP_LAYOUTS` (hero, page_banner) keeps the
  transparent header and has no `.page-top`; otherwise `header--light` + breadcrumbs.
- Pages: default template (`page.php`) = text page (title + editor); **“Page builder” template**
  (`templates/builder.php`) = all builder blocks. The ACF builder group shows on the front page,
  that template and the service / lab / expertise singles; there the classic editor is hidden
  (`functions/admin-editor.php`).
- “Add block” menu shows a screenshot of the hovered block (`functions/admin-block-previews.php`,
  `js/admin-block-previews.js`): `img/admin/blocks/{layout-with-dashes}.webp`, 840 px wide.
  **A new block → add its screenshot there.**
- Cards: `template-parts/cards/{expertise,lab,news,event}.php`, lists via `rts_card_posts()`
  (`functions/cards.php`). Section list pages are found by themselves
  (`functions/sections.php` — breadcrumbs, active menu item): services / labs / expertise = the page
  whose `list_page` block shows that type, events = the «Події» template page, posts = the posts page
  (kept in the `rts_template_pages_v2` map, `functions/performance.php`).
- Service / lab / expertise singles use `single-builder.php` (`RTS_BUILDER_TYPES`); their list
  pages are ordinary pages with the `list_page` block.
- Editor inserts (`functions/shortcodes.php`): `[rts_cta]` → `.article-cta` — editors insert it with
  the toolbar's megaphone button (dialog + visual preview: `functions/admin-mce-cta.php`,
  `js/admin-mce-cta.js`); **video = a YouTube link
  on its own line** (WP oEmbed → plain iframe, switched to youtube-nocookie; the markup styles
  `.article-content iframe`; no poster facade — old `[rts_youtube]` was migrated to links); sliders (`.article-slider`) = WP galleries with “Display as:
  Slider” (`[gallery type="slider"]`, `post_gallery` filter) or the “Content” block's “Slider photos”
  field (`rts_slider_html()`). Old `[rts_slider ids]` still renders; `RTS_Slider_Migration` converted it. Print WYSIWYG that may
  hold them with `rts_editor_content()` (kses + strips the `<p>` wpautop puts around them).
- Lists (`functions/lists.php`): blog = posts page (`home.php`), categories / tags / event categories
  = `archive.php`, events = page template «Події» (`templates/events.php`, own `/events/page/N/`
  rule), author = `author.php`; all render `template-parts/lists/list.php` + `rts_pager()`.
  "Show more" = `js/app-load-more.js` → `wp_ajax_rts_load_more` (nonce `rts_nonce`).
- **rspanel sorts posts by menu_order** (its `pre_get_posts`): date-ordered post lists set
  `orderby=date` explicitly and use `rts_get_posts()` (WP_Query without `suppress_filters`).
- Articles / events: `single.php` → `template-parts/article/article.php` (+ related); tables are
  wrapped in `.article-table` by a `the_content` filter; author fields = ACF on users.
- On Shelf: `reports_list` block (CPT `rts_report`, 10 a page) — title + text, then a table
  (title = part number | `functionality`; the Figma "№" column dropped). A row opens the `reports`
  popup (Figma 8422:37147): `js/app-reports.js` switches the heading to Site Settings
  `reports_title_item` + the part number under it, shows `description` in a plate above the form
  (`.modal__note`, SEO-box look) and puts the part number into the CF7 hidden field `your-report`.
- Search (`functions/search.php`): post types `RTS_SEARCH_TYPES`, relevance order set explicitly
  (rspanel), `search.php` page + header dropdown `wp_ajax_rts_live_search` (`js/app-search.js`,
  `template-parts/global/search-live.php`); "Show more" type `search`.
- Contacts: offices + main address in Site Settings → Contacts (`rts_offices()`,
  `rts_contact_list()`); blocks `contacts` (left breadcrumbs) and `contacts_map` (Google Map with
  the key from Site Settings → Map, or an image centred on the office; no spacer after it).
  CF7 selects: `[select … first_as_label "…"]` inside `span.field__select` + chevron SVG — the
  placeholder option is turned into `selected disabled hidden` by a `wpcf7_form_elements` filter.
- ACF fields are edited straight in `acf-json/` now (deterministic `field_` keys = sha1 of the
  field path, first 16 hex). Translations: add to `languages/uk.po`, then
  `wp i18n make-mo uk.po . && wp i18n make-php uk.po .` in `languages/`.
- Scripts / Swiper CSS load only where needed: `RTS_Theme::conditions()` in `functions/init.php`
  maps builder layouts / templates to script groups. **A new block with JS → add it there.**
- Busy buttons (`.btn.is-loading`, CF7 send + "Show more") show a spinner in the tile (`_wp.scss`).
- Site Settings: `header_logo` / `footer_logo` (SVG inlined via `rts_logo()`, empty = `img/logo.svg`);
  header button = link group `header_cta` (`RTS_Header_Cta_Migration` moved the old text field);
  e-mail / phone “open in new tab” toggles → `rts_contact_link_attrs()`.
- `functions/articles.php` (related items, share buttons) is required by `single.php` only; the
  `.article-table` wrap is `rts_wrap_tables()` in `shortcodes.php`.
- Socials accept "Custom icon" (uploaded SVG/PNG, `rts_social_icon()`).
- Editor content: `_wp.scss` styles the elements `.rich-text` leaves out (h5/h6, alignleft/right,
  hr, code/pre, dl, sup/sub, mark, abbr, embeds).
- FAQ: questions are CPT `rts_faq` (title = question, editor = answer, «Order»); the `faq` block
  picks them (`questions` relationship, empty = all) + «Open on load» none/first/last —
  `functions/faq.php`. `RTS_Faq_Migration` (admin_init, once) moved the old Site Settings FAQ and
  the blocks' own rows into posts — runs by itself on a site imported from an older export.
- Admin lists of service / lab / expertise / report / team / faq are ordered by «Order».
- Admin list rows of pages, posts and every theme post type have **Duplicate** (draft copy with
  all fields, image, terms) — `functions/admin-duplicate.php`.
- Buttons / links: group { label, type: none|page|custom|modal, page, url, new_tab } →
  `rts_button()` / `rts_link()` + `rts_link_attrs()`.

## Build
`npm install` then `gulp` in the theme dir runs styles + img + BrowserSync (proxies
the local WP site) and watches. **Never edit `css/*.css` directly.**
`js/vendors/` is refreshed by `gulp updateJS` — never hand-edit those files.

## Prefixes and text domain
- Text domain: `reatiss`
- PHP functions/globals: `rts_`
- PHP classes: `RTS_` (e.g. `RTS_Theme`, `RTS_Nav_Walker`)
- Constants: `RTS_UPPER_SNAKE`
- CSS classes: come from the markup — **do not rename them**

## Language
- All code, comments, variable names, and commit messages in **English**
- Front-end strings are **English**, wrapped for translation: `esc_html_e( 'Read more', 'reatiss' )`
- Admin labels / ACF labels / instructions: English source (`__( '…', 'reatiss' )`) + Ukrainian in `languages/uk.po`

## Escaping ACF output — no exceptions
`get_field()` / `get_sub_field()` / `rts_option()` return unescaped data. Escape at
output: `esc_html()`, `esc_url()`, `esc_attr()`, `wp_kses_post()` for wysiwyg.

## PHP — checking variables before use
Prefer **`! empty( $var )`**; do not stack redundant `isset()` / type checks.

## PHP — no alternative control structure syntax
Always use curly braces `{}`. Never `:` / `endif` / `endforeach`.

## Team Back End checklist
Security (no registration, REST user/post insert blocked, XML-RPC off), `ABSPATH`
guard in every PHP file, local fonts, WebP, nonce on every AJAX call,
`update_post_meta_cache` / `update_post_term_cache` => false on custom queries
that don't need them, removable/hideable blocks, no empty gaps, everything
editable from the admin.

## No debug code in commits
Remove all `var_dump()`, `console.log()`, `error_log()` before committing.

---

## Additional rules
- [PHP Standards](.claude/php-standards.md)
- [JavaScript Standards](.claude/js-standards.md)
- [Security](.claude/security.md)
- [ACF Flexible Content](.claude/acf-flexible-content.md)
