# Editing the website

You can maintain the entire site from GitHub without installing anything.

## Profile and About page

- Edit `_config.yml` to change your name, tagline, email, location, social links, portrait, or résumé link.
- Edit `index.md` to change the About text.
- Upload a portrait to `assets/images/`, then set `portrait: /assets/images/your-photo.jpg` in `_config.yml`.
- Upload a PDF résumé to `assets/files/`, then set `resume_url: /assets/files/your-resume.pdf`.

## CV

Edit `_data/cv.yml`. Copy an existing section or item, preserve its indentation, and change the values. Sections and entries appear in the same order as the file.

## Science posts

1. Open `_science` and choose **Add file → Create new file**.
2. Name it `YYYY-MM-DD-short-title.md`.
3. Copy the front matter from the example science post, including `layout: science-post`, and write beneath it using Markdown.
4. To use a cover image, upload it to `assets/images/` and add these lines between the `---` markers:

```yaml
cover_image: /assets/images/my-cover.jpg
cover_alt: A useful description of the image
```

5. Commit the file to publish it.

## Extras posts

Follow the same process inside `_extras`, but begin each post with:

```yaml
---
layout: extras-post
title: Your post title
date: YYYY-MM-DD
excerpt_text: A short description for the Extras page.
---
```

Science and Extras are completely separate collections. A file added to `_science` appears only under Science; a file added to `_extras` appears only under Extras.

To keep an unpublished draft, store it outside `_science` and `_extras` until it is ready.

## CV summary pages (hidden)

Each CV entry with a `post:` value in `_data/cv.yml` links to a summary page in `_cv_posts/` (e.g. `post: pfas-upholstery-finishes` → `_cv_posts/pfas-upholstery-finishes.md`). These pages are reachable only from the CV; they never appear on the Science or Extras pages. Title, authors, dates and the DOI/link come from `cv.yml`; write the summary in the post body.

To attach a paper, slides or poster: upload the file to `assets/files/cv/`, then list it in the post's front matter. PDFs get an inline viewer plus Open/Download buttons; other file types get a download button.

```yaml
files:
  - label: Paper
    path: /assets/files/cv/pfas-upholstery-finishes.pdf
  - label: Slides
    path: /assets/files/cv/aatcc-2022-slides.pdf
```

`related:` lists other CV post names to link at the bottom of the page.

## Education photo galleries

The Education entries link to photo pages: `_cv_posts/stanford.md`, `harvard.md` and `central-valley-high-school.md` (`layout: gallery`). The photos for each are listed in `_data/galleries.yml`. To add a photo, resize it to about 1800px on the long side (plus a ~720px copy in `thumbs/`), remove its location metadata, put it in `assets/images/gallery/<set>/`, and add a line to `galleries.yml`.

## Preview and publishing

After each commit, open the repository's **Actions** tab to watch the Pages build. Published changes may take several minutes to appear. For an unpublished preview, create a branch, make your edits there, and merge it into `main` when ready.

## CV PDF

`assets/files/LaPier_CV.pdf` (the CV page's "Download PDF" link) is generated from `_data/cv.yml`, so it always matches the website. After editing `cv.yml`, rebuild it on a Mac with Microsoft Office installed (for the Cambria font):

```
pip install reportlab pyyaml
python tools/build_cv_pdf.py
```

The name and contact line at the top of the PDF are set in `tools/build_cv_pdf.py`.
