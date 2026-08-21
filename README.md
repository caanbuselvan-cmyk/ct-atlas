# CT Atlas — UAE Corporate Tax

A self-contained learning site covering Federal Decree-Law 47 of 2022 as amended, in 20 modules.
Static HTML. **No database, no login, no backend, nothing to configure.** Put the files in a
repository, switch Pages on, and share the link.

Law stated to **21 August 2026**. Educational material, not tax advice.

Suggested repository name: **`ct-atlas`**, giving you `https://YOURNAME.github.io/ct-atlas/`.
Any name works — see *Choosing a different name* below for the one place it matters.

---

## What you are publishing

| Path | What it is | Required? |
|---|---|---|
| `index.html` | The whole course — 20 modules, mind maps, decision maps, 194 questions | **Yes** |
| `app/progress.js` | Remembers quiz answers in the visitor's own browser | Optional |
| `app/progress.css` | Styling for the progress bar and badges | Optional |
| `check.html` | One-page setup check you can open after deploying | Optional |
| `pdf/` | The six printable companions | Optional |
| `.github/workflows/deploy.yml` | Publishes automatically on every push | **Yes** |
| `.nojekyll` | Stops GitHub mangling paths that begin with an underscore | **Yes** |
| `.gitignore` | Keeps OS junk out of the repository | Optional |

`index.html` alone is a working course. Everything else is additive — if you delete `app/`, the
course still runs, it just stops remembering answers.

---

## Roadmap — six steps, about ten minutes

### 1 · Create the repository

On GitHub, **New repository**.

- **Name** — `ct-atlas`. This becomes part of the URL.
- **Visibility** — **Public**. Pages on a private repository needs a paid plan, and you want the
  link to open for anyone you send it to.
- Do **not** tick "Add a README" — you already have one, and an extra file causes a merge conflict
  on your first push.

### 2 · Upload the files

**Add file → Upload files**, then drag everything in. Two things people get wrong:

- **Upload the folder contents, not the folder.** `index.html` must sit at the repository root, not
  inside `ct-atlas/index.html`. If you see a folder name above `index.html` in the file list, drag the
  files out and re-upload.
- **The dotted files matter.** `.nojekyll` and the `.github` folder are easy to miss because some
  systems hide them. If the drag-and-drop box refuses them, create them by hand:
  **Add file → Create new file**, name it `.nojekyll`, leave it empty, commit. Then create
  `.github/workflows/deploy.yml` the same way — typing the `/` characters in the filename box makes
  the folders for you — and paste the workflow contents in.

Commit to the `main` branch.

### 3 · Turn Pages on

**Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**.

Not "Deploy from a branch". That older option ignores the workflow file and is the single most
common reason a deploy silently does nothing.

### 4 · Watch the first deploy

Open the **Actions** tab. A run named *Deploy to GitHub Pages* starts within a few seconds and
takes about a minute. Green tick means live.

If it never appears, the workflow file is not where GitHub expects it. The path must be exactly
`.github/workflows/deploy.yml` — check for a stray folder or a `.yaml` extension.

### 5 · Open the check page

Visit `https://YOURNAME.github.io/ct-atlas/check.html`. It confirms HTTPS, that browser storage works,
that `index.html` and the progress files resolve, and whether the PDFs uploaded. Everything green
means you are done.

### 6 · Share it

Send `https://YOURNAME.github.io/ct-atlas/`.

Individual PDFs are directly linkable too, which is useful when you only want to send one thing:

```
https://YOURNAME.github.io/ct-atlas/pdf/UAE_CT_04_Question_Bank.pdf
```

Every push to `main` redeploys automatically. To update the course, replace `index.html` and commit.

---

## Choosing a different name

The site uses only relative paths, so the repository can be called anything and nothing breaks —
with one exception worth understanding.

**All GitHub Pages project sites on your account share a single origin**, `YOURNAME.github.io`.
Browser storage is scoped to the origin, not the folder, so two courses published from two
repositories on the same account would read and overwrite each other's saved answers.

To avoid that, `app/progress.js` namespaces its storage key. If you rename the repository, change
it to match:

```js
var KEY = "ct-atlas-progress-v1";      // -> "your-repo-name-progress-v1"
```

Then update the example URLs in this README. Nothing else refers to the name.

If you are replacing an earlier deployment, changing this key also means visitors start with a
clean slate rather than inheriting half-finished progress from the old site — usually what you
want, but worth deciding deliberately.

---

## How progress tracking works

There is no account and no server. When someone answers a question, the answer is written to
`localStorage` **in their own browser** and never transmitted. Consequences worth knowing:

- Progress is **per browser and per device**. The same person on a laptop and a phone has two
  separate sets of answers.
- **Clearing site data erases it.** The Progress dialog has *Download backup*, which saves a small
  JSON file, and *Restore backup*, which reads it back — including on a different device.
- **Private browsing may block storage entirely.** The course still works; the bar shows a warning
  and answers simply are not kept.
- You cannot see anyone's results. Nothing reaches you, which is the trade for having no backend.
  If you need to collect scores, the honest answer is that you need a backend, and this setup is
  deliberately not that.

The first answer to each question is the one that sticks — clicking again does not overwrite it.

---

## Custom domain, optionally

**Settings → Pages → Custom domain**, enter the domain, save. GitHub writes a `CNAME` file to the
repository. Then at your DNS provider:

- **Subdomain** such as `ct.example.com` — one `CNAME` record pointing to `YOURNAME.github.io`
- **Apex** such as `example.com` — four `A` records to `185.199.108.153`, `185.199.109.153`,
  `185.199.110.153`, `185.199.111.153`

Wait for the certificate to issue, then tick **Enforce HTTPS**. DNS changes can take up to a day.

A custom domain also gives the site its **own origin**, which removes the shared-storage problem
described above entirely.

---

## If something is wrong

| Symptom | Cause | Fix |
|---|---|---|
| 404 at the site URL | `index.html` is inside a subfolder | Move it to the repository root |
| Page loads unstyled or half-broken | `.nojekyll` missing | Create it, empty, at the root |
| No Actions run appears | Source still set to "Deploy from a branch" | Settings → Pages → Source → **GitHub Actions** |
| Workflow fails on permissions | Workflow file edited | The `permissions:` block needs `pages: write` and `id-token: write` |
| Answers not remembered | Storage blocked, or `app/` not uploaded | Open `check.html` — it says which |
| Old progress appears on a new site | Another repo on the same account shares the origin | Change the `KEY` string in `app/progress.js` |
| Changes not showing | Browser cache | Hard refresh: Ctrl/Cmd + Shift + R |
| PDF link 404s | Filename case | GitHub Pages is case-sensitive; match it exactly |

---

## The PDFs

| File | Pages | Contents |
|---|---|---|
| `UAE_CT_01_Full_Course.pdf` | 83 | All 20 modules in full |
| `UAE_CT_02_Mind_Maps.pdf` | 22 | Every chapter map in one place |
| `UAE_CT_03_Roadmaps_Scenarios.pdf` | 32 | Decision maps and worked scenarios |
| `UAE_CT_04_Question_Bank.pdf` | 62 | 194 questions, answer key at the end |
| `UAE_CT_05_Articles_and_Instruments.pdf` | 34 | All 71 articles and the 46-instrument register |
| `UAE_CT_06_Cheat_Sheets.pdf` | 9 | Rates, thresholds, deadlines |

The interactive features — collapsible mind maps, popup decision maps, clickable articles — exist
only in the HTML. The PDFs are the reading and printing copy.

---

## Keeping it current

This area moves. Ministerial Decision 229 of 2025 replaced MD 265 of 2023 **retroactively to
1 June 2023**, so a position taken correctly in 2024 can be wrong today for that same 2024 period.
Check against the primary registers before relying on anything here:

- Ministry of Finance — <https://mof.gov.ae/en/financial-legislation/>
- Federal Tax Authority — <https://tax.gov.ae/en/legislation/corporate.tax.aspx>
- FTA guides and public clarifications — <https://tax.gov.ae/en/taxes/corporate.tax/corporate.tax.guides.references.aspx>

Statutory text in the course follows the MoF consolidated English translation of Federal
Decree-Law 47 of 2022 and its amendments, which states on its face that it is unofficial. The
Arabic text governs.
