# RI Research Lab: Research Crash Course

A bilingual (English and Bangla) learning website with 148 sections, built with
React, Vite, React Router, Tailwind CSS and react-i18next. All content and
interface text lives in JSON files. There is no backend, database or login.

## 1. Run it on your computer

You need **Node.js 22.22 or newer** (check with `node -v`).

```bash
npm install        # once, downloads the libraries
npm run dev        # starts the site; open the address it prints (http://localhost:5173)
```

Press `Ctrl + C` to stop. Changes to files appear in the browser automatically.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run validate` | Checks all JSON files (run it after every edit) |
| `npm run validate -- --verbose` | Same, listing every warning |
| `npm run build` | Builds the final website into `dist/` |
| `npm run preview` | Shows the built website locally |

## 2. Folder structure

```
src/
  data/                  ALL course content
    site.json            lab name, descriptions, contact email, links
    modules.json         module order, titles and section ids
    sections/            one file per section (001-home.json ... 148-...)
    focus/               topics.json + one folder per topic
      <topic>/           case-studies.json, research.json
    venues/              conferences.json, journals.json (journals is empty)
    directory/           labs.json, grants.json
    quizzes/             one file per lesson, such as q-005.json
    glossary.json team.json projects.json publications.json blog.json
    faq.json resources.json search-words.json
  locales/               en.json, bn.json (buttons, labels, messages)
  components/            reusable pieces of the page
  pages/                 one file per page
  hooks/ utils/          small helper functions
plugins/                 builds the menu data, search data and sitemap automatically
schemas/                 the allowed structure of each JSON file
scripts/                 validate-data.mjs
public/downloads/        templates and checklists readers can download
.github/workflows/       deploy.yml publishes the site on GitHub Pages
vercel.json              hosting settings for Vercel
```

## 3. Edit content

You never need to touch a component to change content. Save the JSON file, then
run `npm run validate`.

Every text field has two languages:

```json
{ "en": "Abstract", "bn": "সারসংক্ষেপ (Abstract)" }
```

If `"bn"` is empty, readers see the English text with the note
"অনুবাদ শীঘ্রই আসছে". Save files as UTF-8 (the default in VS Code).

### Write a lesson

1. Open the section file, for example `src/data/sections/005-what-is-research.json`.
2. Fill in `summary`, `readingMinutes`, `blocks`, `related` and `updated` (`YYYY-MM-DD`).
3. Create `src/data/quizzes/q-005.json` (copy `q-061.json`) with 3 to 5 questions.
   `answer` is the position of the correct option, **starting at 0**.
4. Set `"quizId": "q-005"` and `"status": "ready"`.
5. Run `npm run validate`.

`061-abstract.json` is the model lesson. Its order is: Overview, Why it matters,
Step-by-step guide, Worked example, Common mistakes, Checklist, Further reading.

### Block types

| type | fields |
|---|---|
| `heading` | `text` (appears in "On this page") |
| `paragraph` | `text` |
| `list`, `steps`, `checklist` | `items`: array of text |
| `table` | `caption`, `headers`, `rows` (one cell per header) |
| `example` | `title`, `text` |
| `callout` | `tone` (`info`, `tip`, `warning`), `title`, `text` |
| `code` | `language`, `code`, optional `caption` (code is not translated) |
| `download` | `label`, `file` such as `/downloads/abstract-template.txt` |
| `links` | `items`: `label`, `url`, optional `note` |
| `glossary` | no fields; shows every term in `glossary.json` |
| `venues` | `list` (`conferences` or `journals`), optional `field`; shows matching entries from `data/venues/` |
| `labs`, `grants` | no fields; shows `data/directory/labs.json` or `grants.json` with filters |

In `links`, a `url` that starts with `/` points inside this site, without the
language: `/sections/061-abstract`, `/roadmap`, `/focus/rag`.

### Renaming or adding sections

A section id is its three-digit number plus the English title in lower case with
hyphens (`&` becomes `and`). If you change an English title, also change the file
name, the `id`, `modules.json`, and any `related`, quiz, topic or link entries
that use the old id. The validator lists anything you missed. The expected total
(148) is set at the top of `scripts/validate-data.mjs`.

### Add a download

1. Put the file in `public/downloads/`.
2. Add an entry to `resources.json` (`id`, `title`, `description`, `file`, `section`).
3. To show a button inside a lesson, add a `download` block.

### Conference and journal lists

Each entry in `data/venues/` needs a name, field, publisher and link. If you give
a `rank` (or quartile), you must also give `rankSource` and `lastChecked`; the
page shows both to readers. Ranks change, so recheck them from time to time.
`journals.json` is empty: add journals only after checking each one.

### Research labs and grants

Sections 147 and 148 show `data/directory/labs.json` and `grants.json`.

- Add a lab: copy one object in `"items"` and change its values. Give it a new
  `id` starting with `lab-`. `country` and `fields` must use ids from the lists at
  the top of the same file (add a new country there first if needed).
- Add a grant: the same, with an `id` starting with `grant-`. `region`, `type` and
  `levels` must use ids from the lists at the top.
- `url` is the official page you checked; `lastChecked` is the date you checked it.
- Deadlines and amounts change. Open the official page, update the text and
  `lastChecked`, and say in `"note"` when a call is closed.
- Then run `npm run validate`.

### Contact email, team and publications

- Email and links: `"email"` and `"links"` in `site.json`. They appear on the
  FAQ and Contact page.
- Research terms: `glossary.json`, shown in section 10. Each term needs an `id`
  starting with `term-`.
- Join the Lab text: `"join"` in `site.json`. Change it to match how your lab
  really accepts new members.
- Add people to `team.json`:
  `{ "id": "member-1", "name": "...", "role": { "en": "...", "bn": "..." }, "bio": { "en": "...", "bn": "..." } }`
- `team.json`, `projects.json`, `publications.json` and `blog.json` are empty on
  purpose. The pages show a short notice until you add real entries. See the
  matching file in `schemas/` for the fields, then run `npm run validate`.
- The structure of every file is described in `schemas/`.

## 4. Search, progress and quizzes

**Search** opens as a popup over the current page: press the search button in the
header, `⌘ K` on a Mac, or `Ctrl K` on other computers. Arrow keys choose a
result, Enter opens it and Esc closes the popup. A full results page is also
available at `/en/search?q=word` and `/bn/search?q=word`, so a search can be
shared.

It runs in the browser (no server and no search library) and looks at English and
Bangla text together: sections, Focus Area entries, FAQ, glossary, research labs
and grants. It finds:

| The reader types | It also finds |
| --- | --- |
| `abstr`, `tation` | parts of words: abstract, citation |
| `paper`, `citing` | other word forms: papers, citation |
| `plagarism`, `recieve` | typing mistakes: plagiarism, receive |
| `resume`, `বৃত্তি` | related words: CV, scholarship |

- **Related words** are listed in `src/data/search-words.json`. Add a new group
  such as `["viva", "defence", "ভাইভা"]` under `related`. Common words that should
  not matter ("how", "the", "কী") are under `ignore`.
- Titles count more than lesson text. The scores are at the top of
  `src/utils/search.js`.
- How many typing mistakes are allowed is set in `allowedMistakes` in
  `src/utils/searchMatch.js`. Mistakes are only looked for when nothing matches
  the word as typed.
- The search data is rebuilt from `src/data` automatically, so new content is
  searchable without extra steps.

**Progress** (`/en/progress`) keeps completed sections, bookmarks, checklist ticks
and quiz scores in the reader's own browser (`localStorage`, name `rcc-progress`).

- It is not shared between devices or browsers, and clearing site data deletes it.
- Only written lessons (`"status": "ready"`) can be marked complete. Unwritten
  lessons can be bookmarked.
- Progress is remembered by section id and quiz id, and checklist ticks by the
  item's English text. If you change one of these, readers lose that saved mark.

**Quizzes** (`/en/quizzes`) lists every file in `src/data/quizzes/` that belongs to
a section. A new quiz appears there automatically. There is no certificate and
nothing is uploaded.

**Research filters.** Research pages can be filtered by year and "Verified only".
The Research library (`/en/research`) shows every Focus Area and adds a topic
filter. Verified entries have a **Copy citation** button; it makes a plain
citation that must still be adjusted to the venue's style.

## 5. Accuracy rules

- Never invent papers, authors, DOIs, links, findings, rankings, impact factors,
  deadlines, lab members or publications. Leave unknown fields empty.
- Research entries start with `"verified": false`. To verify one, check it against
  its DOI, arXiv or publisher page, fill in `authors`, `url` or `doi`, then set
  `"verified": true` and `"lastChecked": "YYYY-MM-DD"`.
- Add `findings` and `limitations` only after the paper has been read.
- Case studies are teaching scenarios. Do not add invented results.
- Every conference rank or journal quartile needs `rankSource` and `lastChecked`.
- Write summaries in your own words.

## 6. What is done, and what still needs a person

Done: all 148 sections in English and Bangla, quizzes, downloads, five Focus
Areas (12 case studies and 12 papers each), search, progress, research filters,
citation copy, page titles and descriptions, sitemap and Vercel settings.

Still to do by the lab:

- **Review the content and the Bangla wording** before sharing the site widely.
  Many general facts and official links in lessons have not been checked one by one.
- **Verify the remaining research entries.** `npm run validate` shows how many are
  left in each topic. Read each paper before filling `findings` and `limitations`.
- **Check conference ranks and publishers** on the official ranking portal.
- **Extend and recheck the lab and grant lists.** They are selected lists, not
  complete ones. Recheck grant rules before each application season.
- Add university-specific rules where students need them.
- Add real team members, projects, publications, news and journals.

## 7. Put the site online

### GitHub Pages

`.github/workflows/deploy.yml` checks the content, builds the site and publishes
it after every push to `main`.

1. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Commit and push to `main`.
3. Follow the run in the **Actions** tab. The site address is
   `https://riresearchlab.github.io/research-crash-course/`.

If the first run started before step 1, open it and choose **Re-run all jobs**.

GitHub Pages cannot rewrite addresses, so the workflow copies `index.html` to
`404.html`. Links such as `/bn/roadmap` open normally, but the server answers them
with status 404, which can keep search engines and link previews from using them.

To try the GitHub Pages build on your computer:

```bash
BASE_PATH=/research-crash-course npm run build
BASE_PATH=/research-crash-course npm run preview
```

**Your own domain.** Add it in **Settings > Pages**, then run the workflow again.
The folder part of the address is picked up automatically. If `"siteUrl"` in
`src/data/site.json` is filled in, update it to the same address.

### Vercel

1. Create an empty repository on GitHub, then run these in this folder
   (replace the address with yours):

   ```bash
   git init
   git add .
   git commit -m "Research Crash Course website"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

2. Sign in at <https://vercel.com>, choose **Add New > Project** and import the
   repository.
3. Keep the detected settings (`vercel.json` already holds them). In the project
   settings, the Node.js version must be 22.x or newer.
4. Press **Deploy**. Later, every `git push` publishes the new version.

Each build runs `npm run validate` first, so a broken JSON file stops the
deployment and the old site stays online.

`vercel.json` also sends every address to `index.html`, so links such as
`/bn/roadmap` open directly.

**Your own domain.** Add it in Vercel, then set `"siteUrl"` in
`src/data/site.json` (for example `"https://crashcourse.example.org"`, with no
slash at the end). The sitemap and the page addresses for search engines use it.
Without it, Vercel builds use the project's Vercel address.

**Before publishing**, open the preview and check a few pages on a phone:

```bash
npm run validate
npm run build
npm run preview
```

Hosting anywhere else needs two things: serve the `dist/` folder, and return
`index.html` for unknown addresses. For a sub-folder, set `BASE_PATH` when
building.

**Search engines.** Page titles and descriptions are set in the browser after the
page loads. Some search engines and link previews do not run that code and will
show the general title from `index.html`.
