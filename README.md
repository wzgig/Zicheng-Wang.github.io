# Personal portal

This Jekyll site uses [al-folio v1.2](https://github.com/alshedivat/al-folio/tree/v1.2) and its official demo content. See [LICENSE.al-folio](LICENSE.al-folio) for the upstream license.

## Preview locally

Install Ruby 3.3 with Bundler, Node.js, and Python. Keep the Python `Scripts` directory on your `PATH` on Windows.

```sh
python -m pip install nbconvert==7.17.0
bundle install
bundle exec jekyll serve
```

Open [the local preview](http://127.0.0.1:4000/Zicheng-Wang.github.io/). The GitHub Pages workflow builds pull requests to `main` and deploys commits on `main`.

## Replace the examples

| To edit | Source |
| --- | --- |
| Site name, navigation, bio, and profile image | `_config.yml`, `_pages/`, `assets/img/` |
| Contact links, featured repositories, and the public repository directory | `_data/socials.yml`, `_data/repositories.yml` |
| Blog articles | `_posts/YYYY-MM-DD-slug.md` |
| Publications page | `_bibliography/publications.bib` |
| Sample citations and the About page's sample publications | `_bibliography/papers.bib` |
| Online CV and downloadable CV | `_data/cv.yml`, `_pages/cv.md`, `_data/socials.yml`, `assets/pdf/` |
| Projects, teaching, books, and news | `_projects/`, `_teachings/`, `_books/`, `_news/` |

The site interface uses English. Post titles and Markdown bodies can be written in Chinese. For Chinese posts, set `lang: zh-CN` in the front matter and use a stable filename slug. The Persian right-to-left demo also uses a per-post language setting.

GitHub statistics, embeds, and imported posts use their original external services. Giscus requires you to configure your own repository and discussion category.
