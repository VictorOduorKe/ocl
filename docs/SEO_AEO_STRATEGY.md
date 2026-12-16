# SEO, AEO, and AI-Agent Discoverability Strategy

## 1. Purpose and status

This strategy describes the React/Vite frontend, Laravel SEO settings API, and static prerender pipeline. It does not claim that search engines or AI systems will index, quote, or cite OCL.

Status terms:

- **Implemented**: present in the repository and verified with local checks.
- **Not implemented**: no corresponding frontend SEO feature or deployment asset was found.
- **Gate**: a content, privacy, or deployment condition to resolve before indexing.
- **Recommendation**: future work; this document does not modify application code.

## 2. Current implementation

- **Rendering — Implemented:** the production frontend build runs `scripts/prerender.mjs` after Vite. It writes static route HTML for approved fixed pages and active thematic areas, programmes, and published alerts. The existing React app hydrates these snapshots and continues to use `BrowserRouter`. If the public API is unavailable, the build logs warnings, uses the documented default metadata, and omits unavailable records; set `SEO_REQUIRE_REMOTE_CONFIG=1` to make missing SEO config fail the build.
- **Metadata — Implemented:** the build writes route-specific title, description, canonical, robots, Open Graph/Twitter tags, and JSON-LD into generated HTML. Client navigation updates these values using the same metadata rules. An unknown/unmatched static route uses a safe noindex shell.
- **Admin-managed metadata — Implemented:** global and fixed-page metadata/content settings are stored in Laravel and are editable at `/admin/seo`. The public configuration endpoint exposes only the intended SEO settings and page metadata. Insights is forced non-indexable, and arbitrary page keys cannot be added to the sitemap allowlist.
- **Crawler files — Implemented:** the frontend build generates `dist/robots.txt` and a canonical-only `dist/sitemap.xml`. The API returns `X-Robots-Tag: noindex, nofollow, noarchive`; this is an indexing directive, not access control.
- **Route refresh — Deployment-dependent:** generated public routes are served from their static directories, while known client-only routes use the SPA shell. Apache returns 404 for missing thematic-area, programme, and alert detail routes. The host must preserve the included `.htaccess` rules; verify them after deployment.
- **Public fact-check pages — Not implemented:** `/verify` is a verification tool, while verification history/details call API routes protected by `auth:sanctum`. There is no public, published fact-check report route suitable for `ClaimReview`.
- **API documentation — Not implemented:** the API returns JSON and has public read routes, but routes are not versioned under `/api/v1` and no public OpenAPI/Swagger documentation endpoint was found.

The generic `dist/index.html` is a safe noindex fallback. Approved public URLs receive route-specific HTML during the production build; crawlers must be able to fetch those generated files directly from the deployed frontend host.

## 3. Public page inventory and index policy

The following inventory distinguishes frontend routes from API endpoints. “Current H1” is the visible React heading, not a title tag. Titles, descriptions, canonicals, robots directives, social metadata, and JSON-LD are generated from saved Admin settings or documented defaults.

| Frontend route | Current primary H1/content | Current public data/access | Indexing and canonical recommendation |
|---|---|---|---|
| `/` | “Sovereign Civic Intelligence. Rooted in Public Trust.” Homepage sections, including OCL information. | Public route. Main content is rendered by React. | **Index candidate.** Canonical to the HTTPS homepage. Use an OCL/CivicWatch title and a concise description of the platform's actual work. |
| `/thematic-areas` | “Article 4: Thematic Areas & Programmes” | Public API returns active thematic areas and active focus areas. | **Index candidate** once prerendered. Canonical to this route; describe the constitutional/thematic programme catalogue. |
| `/thematic-areas/:slug` | The active thematic area's name | Public API resolves an active area by slug or ID and returns active related content. | **Index candidate** for active, substantive records only. Use the record name in the title, visible H1, description, and self-canonical URL. Prefer the stable slug, not an ID URL. |
| `/programmes` | “Programmes & Operational Initiatives” | Public API lists active programmes. | **Index candidate** once prerendered. Canonical to the unfiltered listing; do not create indexable URLs for arbitrary filter/search combinations. |
| `/programmes/:slug` | The programme title | Public API resolves active programmes by slug or ID. | **Index candidate** for active, substantive records only. Use the programme's verified title and summary; self-canonicalize the stable slug URL. |
| `/alerts` | “Civic Alerts & Notices” | Public API lists alerts whose status is `PUBLISHED` or `ACTIVE`; supports filters and pagination. | Index only if OCL intends alerts as durable public notices. Canonical to the clean feed or a curated category page; exclude query filters and low-value pages. |
| `/alerts/:id` | The published alert title | Public API detail also restricts results to `PUBLISHED` or `ACTIVE`. | **Index candidate** for current, published notices with useful lasting information. Use the alert title/summary/date and a self-canonical URL. Remove or update expired/withdrawn alerts deliberately. |
| `/participate/petitions` | “Civic Petitions” | Anonymous list defaults to `PUBLISHED`, `QUORUM_REACHED`, and `CLOSED`, but the public API accepts a requested status without restricting it to those values. | **Gate:** do not make this a crawl target until the API enforces the public status policy. Then index the clean listing only if it has useful editorial context. |
| `/participate/petitions/:id` | The petition title | Public detail endpoint currently retrieves a petition by ID without checking its publication status. | **Blocked from indexing** until server-side publication filtering and response privacy are fixed. Afterwards, index only approved public records and use each record's stable URL. |
| `/participate/hearings` | “County Budget Hearing Schedules” | Public list/detail APIs do not enforce a published-status filter by default. | **Gate:** only publish and index verified public hearings. Filter drafts/cancelled/private content server-side; use a stable detail route if one is added. |
| `/participate/legislative` | “Citizen Legislative Memoranda” | Public list/detail APIs do not enforce an approved/publication status by default. The feedback endpoint returns approved feedback to anonymous requests. | **Gate:** do not index records until publication status and response fields are enforced server-side. Do not index individual feedback or filtered/search variants. |
| `/sources` | “Canonical Sources & Provenance Registry” | Public API lists active sources; there is no corresponding public source-detail HTML route. | **Index candidate** as a curated source directory after content review. Canonical to `/sources`; do not treat raw API detail responses as pages. |
| `/insights` | “Civic Insights & Spatial Intelligence” | Public analytics endpoints aggregate report counts/trends and other civic metrics. | Index only if the page provides stable context, definitions, methodology, and privacy-reviewed aggregate values. Do not index raw analytics APIs or arbitrary date/filter URLs. |
| `/roadmap` | No public route; administrator roadmap remains at `/admin/roadmap`. | Roadmap management is behind the administrator route and API authorization. | Do not expose or index a public roadmap route. |
| `/contact` | “Get in Touch with Open Civic AI Lab” | Public contact details/social links plus an enquiry form. | **Index candidate.** Use `ContactPage`/`WebPage` metadata and canonical URL. Include only contact details that have been verified for publication. |
| `/health` | Redirects to the protected `/admin/system-health` route. | Health information is available only through administrator-protected pages and APIs. | **Noindex; never sitemap.** The redirect does not grant access. |
| `/verify` | Verification tool UI | Verification submission API requires authentication. | **Noindex** as a user tool, unless a separate public explainer page is created. |
| `/verify/history`, `/verify/:id` | Verification history/detail UI | History and detail API routes require authentication. | **Noindex.** There is no public fact-check article here; do not publish `ClaimReview` for these records. |
| `/login`, `/register`, `/auth-success` | Authentication/callback UI | Login and registration are public actions; callback is an application flow. | **Noindex**; never include in the sitemap. |
| `/subscriptions/verify/:token`, `/subscriptions/manage/:token` | Token-dependent confirmation/preferences UI | URLs contain subscription verification or management tokens. | **Noindex; never sitemap.** Avoid leaking tokens in referrers, third-party resources, analytics, or logs. |
| `/participate`, `/petitions`, `/petitions/:id`, `/hearings`, `/legislative`, `/citizen/petitions`, `/citizen/hearings`, `/citizen/legislative` | React `Navigate` aliases to participation routes | Client-side redirects; they are not configured as server-side 301 redirects. | Do not list aliases in the sitemap. Use server redirects where the host permits, and canonicalize to the `/participate/...` routes. |
| `/dashboard`, `/profile`, `/reports/*`, `/notifications`, `/settings/notifications` | Citizen account/workspace pages | Frontend route guard and authenticated API data. | **Noindex; never sitemap.** API authorization remains the actual security control. |
| `/admin/*`, `/moderator/*`, `/analyst/*`, `/county-liaison/*` | Staff workspaces | Frontend role guards and authenticated/role-gated API routes. | **Noindex; never sitemap.** Do not rely on robots rules or client-side guards to protect API data. |

There is no dedicated `/about`, `/news`, `/publications`, or public fact-check article route in the current React route table. OCL background material appears on the homepage/contact experience; do not describe non-existent article pages as live.
No password-reset frontend route was found; if one is added, keep it out of the sitemap and apply a `noindex` policy.

### Public API inventory (not an HTML sitemap)

`backend/routes/api.php` exposes unauthenticated GET routes for thematic areas/focus areas/programmes; organisation/contact/social links; subscription categories and token-based subscription actions; report categories; published/active alerts; trust sources and verification dossiers; participation petitions, hearings, legislative items, feedback, signatures, statistics and audits; and public analytics. These are JSON resources, not indexable web pages. Health and milestone-management endpoints are protected by existing administrator authorization.

The API also exposes unauthenticated POST endpoints for registration/login, contact submissions/enquiries, and subscription workflows. They are actions, not sitemap entries. Petition creation/signing and legislative feedback submission are authenticated. Report lists/details, verification history/details, notifications, and workspace APIs are protected by authentication; administrative APIs add role middleware. Confirm actual response authorization whenever routes change.

### Publication and privacy gates in current API behavior

Do not equate “route is GET/public” with “record is safe to index.”

1. `GET /api/participation/petitions` defaults to public statuses for anonymous requests, but a caller-supplied `status` is used directly. The detail endpoint returns a petition by ID without a publication-status check. Filter and authorize records on the server before publishing HTML or building a sitemap.
2. `GET /api/participation/petitions/{id}/signatures` is unauthenticated and eager-loads each signer's `id`, `full_name`, and `county`. The response also includes the signature model. This must receive a privacy review and server-side response correction before crawler discovery; `robots.txt` cannot protect the data.
3. Public participation hearing and legislative list/detail endpoints do not consistently restrict records to a published status. The public audit endpoint eager-loads actors. Review fields and statuses before using these responses for public pages.
4. Public analytics aggregate report data. Review small-cell and sensitive geographic disclosures before making the figures more discoverable.
5. The public trust verification dossier includes verification records, references, and audit relations. Confirm every returned field is intended for anonymous publication.

These are application/API publication gates, not problems a sitemap, `noindex`, or robots file can fix. Petition, hearing, legislative, and other unapproved records remain excluded from prerendering and the sitemap. Public alert endpoints serialize approved tracking fields and omit author/verifier identities and internal relations. Continue to review these gates before adding further public record families.

## 4. Metadata and social sharing requirements

The prerender pipeline generates metadata and structured data for each approved route, and the client `SeoManager` keeps the document head synchronized during client-side navigation. Metadata is persisted through the Admin-only SEO settings API. Fixed page defaults and the default social image are used when no saved values exist.

For each indexable page, provide:

- A unique, descriptive `<title>` (approximately 50-60 characters is a writing guideline, not a ranking guarantee).
- A unique, accurate meta description derived from visible page content; do not stuff keywords or claim unsupported facts.
- One absolute HTTPS canonical URL that matches the public URL and preferred domain.
- An appropriate `index,follow` or `noindex,follow` directive. Do not mark tokenized or private pages indexable.
- Open Graph title, description, URL, image, and image alt text; equivalent `twitter:card`, title, description, image, and image alt metadata.
- A meaningful, absolute social image for pages where an image is appropriate. The default preview image is copied from the bundled OCL logo; Admins can set a site-relative or public HTTPS image URL. Review the crop and branding on social platforms before deployment.
- A visible, page-specific H1 matching the page topic. Keep one primary H1, then use ordered H2/H3 headings.
- Descriptive internal anchor text, meaningful image alternatives, and links to original public sources.

Recommended title/description patterns:

| Page type | Title pattern | Description source |
|---|---|---|
| Homepage | `CivicWatch AI Kenya \| Open Civic AI Lab` | A concise, factual description of the civic platform and its active public functions. |
| Thematic area | `{Area name} \| Open Civic AI Lab` | The published area description and its public focus areas. |
| Programme | `{Programme title} \| Open Civic AI Lab` | The approved programme summary; do not copy hidden admin fields. |
| Alert | `{Alert title} \| Civic Alert \| Open Civic AI Lab` | Published alert summary, authority, jurisdiction, and relevant date. |
| Petition | `{Petition title} \| Civic Petition \| Open Civic AI Lab` | Approved summary and target authority, only after the API publication gate is resolved. |
| Contact | `Contact Open Civic AI Lab \| CivicWatch AI Kenya` | Public enquiry and partnership channels confirmed by the organisation. |

Canonical URLs should use the selected frontend hostname, HTTPS, a stable path/slug, and no tracking or filter parameters. Treat legacy aliases as redirects to the canonical route. For pagination, expose crawlable links; do not generate sitemap entries for arbitrary search/filter combinations. Give query-filtered views a deliberate canonical/noindex policy rather than copying the listing metadata to every URL.

The document language defaults to English (`lang="en"`) and is configurable. Add `hreflang` only if real localized pages are maintained. The bundled logo is used as the favicon/social preview; add correctly sized app/touch icons and a manifest only if the product needs them. Audit image alternatives: `"Logo"` is too generic when the image conveys the OCL/CivicWatch identity; decorative images should have empty alt text.

## 5. Rendering strategy for cPanel

### Implemented build-time prerender

The Vite build runs `frontend/scripts/prerender.mjs` using Vite's SSR loader to render the existing React route components. It fetches the public SEO configuration and only the active/public thematic areas, programmes, sources, and alerts. Detail routes are emitted only after the corresponding public detail API confirms the record remains active/published. The script writes individual route `index.html` files, copies the configured social image, and generates the sitemap and robots file.

The static output must be rebuilt and redeployed after Admin metadata changes or publication changes so crawlers receive current HTML. API failures are reported in the build output; dynamic records that cannot be verified are omitted. By default, unavailable global SEO config uses explicit built-in defaults with a warning; production CI/deployment can set `SEO_REQUIRE_REMOTE_CONFIG=1` to fail instead.

The prerendered route hydrates into the existing React application for filters and interactions. No persistent Node server is required. Apache serves generated public route directories before applying the fallback and returns 404 for missing dynamic detail routes. Unknown routes outside the known SPA route patterns return 404 under the included frontend `.htaccess`.

Important public content must exist in the returned HTML, not only after a click, login, or API call. Googlebot's JavaScript rendering is not an adequate guarantee for every crawler. Keep routes out of the sitemap if their build-time data or metadata is unavailable.

The React catch-all route redirects unknown paths to `/`. The included Apache rules serve generated files first, route known client-only paths to the SPA, and return 404 for other paths including missing thematic/programme/alert details. Vite preview does not execute Apache rules; verify the deployed behavior on cPanel.

## 6. Structured data (Schema.org)

The prerenderer emits JSON-LD alongside the visible content:

- **Homepage:** `Organization` and `WebSite`, using the public SEO settings, canonical URL, and configured social image.
- **General public pages:** `WebPage`; `ContactPage` on `/contact`; `BreadcrumbList` on hierarchical detail pages; `FAQPage` only when FAQ content is configured and visible.
- **Thematic areas/programmes:** use `WebPage`/`CollectionPage` or another type only when the content genuinely satisfies its definition. Do not mark every programme as an `Article`.
- **Alerts and public participation records:** use a suitable `WebPage` or `Report` only when the published record merits it and its dates, author, and visible content are accurate. `NewsArticle` is only for genuine editorial news articles, not every alert or civic record.
- **Claim review:** not currently applicable because there is no public verification-report page. If a reviewed claim is later published, use `ClaimReview` only when the record contains the claim, originator where known, reviewer organisation, review date, rating with a documented scale, evidence/explanation, and canonical review URL. Derive fields from the actual public record; omit unknown values rather than inventing them.

Validate JSON-LD with Google's Rich Results Test when the type is eligible for a Google rich result, and with Schema.org Validator for general vocabulary/structure. Structured data does not guarantee a rich result or ranking.

## 7. Sitemap and robots policy

### Current state

- The frontend build generates a sitemap and `robots.txt` in `dist/`.
- `backend/public/robots.txt` currently contains `User-agent: *` and an empty `Disallow`, which allows crawling of the Laravel public root. If the API domain uses that document root, it is the API host's robots file, not the frontend's.
- The frontend and Laravel API use separate document roots/domains in the cPanel example. Keep the frontend sitemap limited to canonical HTML pages; never list API URLs.

### Production behavior

- `robots.txt` is generated during prerender and points to the canonical frontend sitemap when sitemap generation is enabled:

  ```text
  User-agent: *
  Allow: /
  Sitemap: https://<FRONTEND_DOMAIN>/sitemap.xml
  ```

- If crawl-budget controls are needed, add `Disallow` rules for workspace and tokenized route families only as supplementary crawl preferences (for example `/admin/`, `/moderator/`, `/analyst/`, `/county-liaison/`, `/dashboard`, `/profile`, `/reports/`, `/notifications`, `/settings/`, `/subscriptions/manage/`, and `/subscriptions/verify/`). Do not treat these rules as a privacy control. Crawlers blocked by `robots.txt` cannot read a page's `noindex`; if an unwanted URL is already indexed, allow crawling long enough to process a `noindex` or use the search engine's removal workflow before disallowing it.
- `sitemap.xml` is generated during the production build. It contains only absolute canonical URLs for pages marked indexable and included in the sitemap. Petition, hearing, legislative, report, health-check, admin, auth, and tokenized pages are excluded.
- Dynamic thematic/programme/alert routes are emitted only from active/public API records. Build-time output is a snapshot and must be regenerated when those records or metadata change.
- Use `lastmod` only from a reliable content modification timestamp. Do not use the build date as a substitute for the record's update date.
- Exclude `/health`, auth/callback routes, tokenized subscription routes, workspace/private routes, internal API paths, user reports, verification history, search/filter result variants, and aliases. Do not include noncanonical or unpublished records.
- `robots.txt` is a crawl preference, not access control. For pages that must not appear in results, serve `noindex` in HTML or an `X-Robots-Tag` response header and allow crawlers to fetch that directive where deindexing depends on it. Do not rely on `Disallow` to remove an already indexed URL. Keep authentication/authorization on all private APIs and files.
- If an API hostname is separate, keep it out of the frontend sitemap. Consider `X-Robots-Tag: noindex` for raw API responses so JSON endpoints do not become search results, but do not block the API from crawlers that need it to render public pages. Test the final browser/rendering behavior after any host-level rule.
- Use DNS verification for Google Search Console/Bing Webmaster Tools where possible. Store verification values in the provider/DNS account, not in Git or public `VITE_` variables.

## 8. AEO and editorial content structure

For each important public page, lead with a clear summary and a descriptive H1. Use meaningful H2/H3 sections, define civic/technical terms, identify the source and publication/update date, and link to original documents where permitted. Make the conclusion and supporting evidence easy to distinguish from opinion or analysis.

For any future public fact-check/review article, use a consistent editorial template:

1. Claim being investigated and exact wording.
2. Origin of the claim and originator, if known.
3. Verification question and relevant context.
4. Evidence examined and sources consulted.
5. Analysis, including limitations and conflicting evidence.
6. Final assessment/rating and the defined rating scale.
7. Reviewer and publishing organisation, plus publication/update dates.
8. References and related public records.

Clearly label original claims, independently verified facts, unverified statements, evidence, and editorial interpretation. Never fabricate citations, evidence, publication dates, ratings, or reviewer identities to improve discoverability.

## 9. AI-agent and public API discoverability

Current unauthenticated GET APIs provide JSON for some public civic content, but they are not a documented, versioned public-content API. Before promoting them to agents:

- Define a stable, read-only contract for **published** records only, with stable public IDs/slugs, explicit publication state, timestamps, source references, pagination, and consistent response/error formats.
- Publish accessible API documentation (for example OpenAPI) and document rate limits, licensing, attribution, update cadence, and data/privacy boundaries.
- Do not expose private reports, subscription tokens, personal signatures, moderation notes, unpublished records, or internal audit data.
- Keep API versioning separate from browser page URLs. The public SEO configuration endpoint is for frontend metadata only, not a general civic-content API. A stable versioned public content API remains a future enhancement.

`llms.txt` is not present. It may be added later as a small optional directory linking only to canonical, public, human-readable pages. It is not a standard access-control mechanism and does not replace HTML, metadata, structured data, robots.txt, or a sitemap. Do not promise that AI systems will ingest or cite its contents.

## 10. Crawler access and privacy

- Allow legitimate search crawlers to fetch approved public HTML, assets, and the public API data needed to render those pages. Avoid blanket bot blocks without an operational reason.
- Keep admin, authentication, user, internal document, and private upload data protected by server-side authentication/authorization. A React route guard, `robots.txt`, or `noindex` is not a security boundary.
- Do not publish private API payloads to improve crawlability. The public participation API findings in section 3 must be reviewed independently of search configuration.
- Keep subscription tokens out of sitemaps, analytics, external links, and referrers. Use restrictive referrer behavior on token pages and avoid third-party resources there.
- Do not place application secrets or private runtime values in Vite environment variables; anything prefixed with `VITE_` is public build output.
- Use HTTPS for the frontend, API, canonical links, and all social images. Configure security headers at the host only after verifying they do not break the application.

## 11. Performance and Core Web Vitals

No production Core Web Vitals, PageSpeed, Lighthouse, or CrUX measurements are present in the repository. Do not claim that thresholds have been met.

The verified build for this change contains a JavaScript asset of about 1.57 MB uncompressed, CSS of about 85 KB, and a logo JPEG of about 103 KB; transfer compression and field performance are not established. The route table statically imports many page components. Consider route-level code splitting/lazy loading and reducing unused chart or page code after measuring production behavior.

Recommended cPanel-compatible work:

- Enable Brotli or gzip and HTTP/2/HTTP/3 if the host supports them. Cache hashed Vite assets for a long time with `immutable`; keep `index.html`, sitemap, and robots updates revalidatable.
- Compress/resize large content images, use modern formats where supported, set width/height to limit layout shift, lazy-load below-the-fold media, and avoid lazy-loading the LCP/hero image.
- Minimize render-blocking CSS/font work. No external font import or font-face declaration was found in the current frontend source.
- Measure mobile and desktop LCP, INP, and CLS after deployment. Optimize the largest content element, reduce main-thread JavaScript, and reserve space for asynchronous content.
- Preserve the existing responsive breakpoints and test real devices/viewports. A responsive class in source is not proof of good mobile usability.

Use Google PageSpeed Insights on representative public URLs and repeat after major content, asset, or framework changes. Field data may be unavailable for low-traffic pages; report that limitation rather than inventing metrics.

## 12. Deployment and verification checklist

### Build/deployment

- [ ] Resolve the remaining publication/privacy gates in section 3 before adding new dynamic record families to crawler output.
- [ ] Choose the canonical frontend hostname and HTTPS policy; redirect aliases and alternate host/protocol variants.
- [x] Generate route-specific prerendered HTML for approved public pages and active/published detail records.
- [x] Generate frontend `robots.txt` and canonical-only `sitemap.xml` in the build output; do not copy the backend API's robots file over the frontend one.
- [ ] Rebuild and redeploy after page metadata or public record publication changes.
- [ ] Verify `dist` contains the expected HTML, metadata, images, robots, and sitemap files before upload.
- [ ] Configure production cache/compression headers without caching tokenized or personalized pages.
- [ ] Keep Search Console/Bing verification secrets out of the repository and browser bundle.

### URL and content checks

- [ ] Homepage and every intended public URL return HTTP 200 over HTTPS and show useful content in fetched HTML without requiring login or a user interaction.
- [ ] Verify on the deployed Apache host that missing dynamic detail URLs return a real 404, not the generic SPA shell with HTTP 200.
- [ ] Every indexable route has a unique title, useful description, one appropriate H1, an absolute self-canonical, and correct robots directive.
- [ ] Dynamic records generate metadata from the same approved visible content and publication state shown on the page.
- [ ] Direct refresh of each route works; client-side aliases resolve to the canonical route without becoming duplicate sitemap entries.
- [ ] Images have meaningful alt text (or empty alt for decoration); internal links and heading levels are meaningful.
- [ ] Sitemap loads, contains only canonical approved HTML URLs, has valid XML, and uses reliable `lastmod` values.
- [ ] `robots.txt` loads and declares the frontend sitemap. Confirm it does not accidentally block assets/API calls required to render public HTML.
- [ ] Admin, auth, token, personal, and private-upload resources are absent from the sitemap and remain protected by server-side authorization.
- [ ] API raw JSON is not presented as an indexable page; public API data is still available to the rendered frontend where required.
- [ ] No app key, SMTP secret, database password, AI key, access token, or private response is present in HTML, JS bundles, sitemap, robots file, or public logs.
- [ ] Test Open Graph/social previews for the homepage and representative dynamic page.
- [ ] Test mobile usability and record actual PageSpeed/Lighthouse/Core Web Vitals results without claiming unmeasured thresholds.

### External verification tools

- **Google Search Console:** verify the frontend domain (prefer DNS verification), submit the sitemap, inspect the live URL, check indexed/canonical status, and monitor page indexing/security reports.
- **Bing Webmaster Tools:** verify the domain, submit the sitemap, and inspect crawl/index reports.
- **Google Rich Results Test:** test structured data for Google-supported result types.
- **Schema.org Validator:** validate JSON-LD vocabulary and syntax, including types that do not produce Google rich results.
- **Google PageSpeed Insights:** measure mobile/desktop lab and available field data for homepage and representative detail routes.
- **URL Inspection:** fetch representative URLs as a crawler and compare rendered HTML with the visible page.
- **Social preview inspectors:** validate Open Graph image/title/description for the homepage and dynamic pages after deployment.

Re-run these checks when route definitions, content publication rules, API response fields, canonical hosts, or the frontend rendering strategy changes.
