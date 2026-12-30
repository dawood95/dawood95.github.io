---
# Copy this file to content/writing/<slug>.md to start a post. The file name is the URL:
# content/writing/cocoa.md is /writing/cocoa/. Files that start with _ are never published.
title: The title of the post
date: 2021-05-28 # or only a year, such as 2020
summary: One sentence for the Writing list.
draft: true # shows only in `npm run dev`; delete this line to publish
# art: title-molecule # a painting from public/media beside the title; leave out for the gold koi
---

Write in Markdown. A blank line starts a new paragraph.

## A section

### A subsection

Inline math goes in single dollars, like $\log p(z)$. An equation on its own line goes in double dollars:

$$
L = L_{\text{rec}} + \alpha \, D_{\mathrm{KL}}
$$

An image on its own line becomes a figure. Put it in public/media. The words in brackets describe the image
for people who can't see it. The words in quotes, if any, become a caption under it. Images 1000 px or
wider spread wider than the text.

![What the image shows](/media/logp.webp "An optional caption")

| Column | Number |
| --- | --: |
| A row | 1.0 |

A [link](https://example.com), **bold**, *italic*, and `code`.

> A note, such as who the work was done with.
