# The Minimal theme

[![.github/workflows/ci.yaml](https://github.com/notweerdmonk/minimal/actions/workflows/ci.yaml/badge.svg)](https://github.com/notweerdmonk/minimal/actions/workflows/ci.yaml) [![Gem Version](https://badge.fury.io/rb/jekyll-theme-minimal.svg)](https://badge.fury.io/rb/jekyll-theme-minimal)

*Minimal is a Jekyll theme for GitHub Pages. You can [preview the theme to see what it looks like](https://notweerdmonk.github.io/minimal), or even [use it today](#usage).*

![Thumbnail of Minimal](thumbnail.png)

## Usage

To use the Minimal theme:

1. Add the following to your site's `_config.yml`:

    ```yml
    remote_theme: notweerdmonk/minimal@v0.3.0
    plugins:
    - jekyll-remote-theme # add this line to the plugins list if you already have one
    ```

2. Optionally, if you'd like to preview your site on your computer, add the following to your site's `Gemfile`:

    ```ruby
    gem "github-pages", group: :jekyll_plugins
    ```

## Customizing

### Configuration variables

Minimal will respect the following variables, if set in your site's `_config.yml`:

```yml
title: [The title of your site]
description: [A short description of your site's purpose]
```

Additionally, you may choose to set the following optional variables:

```yml
show_downloads: ["true" or "false" (unquoted) to indicate whether to provide a download URL]
google_analytics: [Your Google Analytics tracking ID]
```

### Stylesheet

If you'd like to add your own custom styles:

1. Create a file called `/assets/css/style.scss` in your site
2. Add the following content to the top of the file, exactly as shown:
    ```scss
    ---
    ---

    @import "{{ site.theme }}";
    ```
3. Add any custom CSS (or Sass, including imports) you'd like immediately after the `@import` line

*Note: If you'd like to change the theme's Sass variables, you must set new values before the `@import` line in your stylesheet.*

### Layouts

If you'd like to change the theme's HTML layout:

1. For some changes such as a custom `favicon`, you can add custom files in your local `_includes` folder. The files [provided with the theme](https://github.com/notweerdmonk/minimal/tree/master/_includes) provide a starting point and are included by the [original layout template](https://github.com/notweerdmonk/minimal/blob/master/_layouts/default.html).
2. For more extensive changes, [copy the original template](https://github.com/notweerdmonk/minimal/blob/master/_layouts/default.html) from the theme's repository<br />(*Pro-tip: click "raw" to make copying easier*)
3. Create a file called `/_layouts/default.html` in your site
4. Paste the default layout content copied in the first step
5. Customize the layout as you'd like

### Customizing Google Analytics code

Google has released several iterations to their Google Analytics code over the years since this theme was first created. If you would like to take advantage of the latest code, paste it into `_includes/head-custom-google-analytics.html` in your Jekyll site.

### Overriding GitHub-generated URLs

Templates often rely on URLs supplied by GitHub such as links to your repository or links to download your project. If you'd like to override one or more default URLs:

1. Look at [the template source](https://github.com/notweerdmonk/minimal/blob/master/_layouts/default.html) to determine the name of the variable. It will be in the form of `{{ site.github.zip_url }}`.
2. Specify the URL that you'd like the template to use in your site's `_config.yml`. For example, if the variable was `site.github.url`, you'd add the following:
    ```yml
    github:
      zip_url: http://example.com/download.zip
      another_url: another value
    ```
3. When your site is built, Jekyll will use the URL you specified, rather than the default one provided by GitHub.

*Note: You must remove the `site.` prefix, and each variable name (after the `github.`) should be indent with two space below `github:`.*

For more information, see [the Jekyll variables documentation](https://jekyllrb.com/docs/variables/).

## Roadmap

See the [open issues](https://github.com/notweerdmonk/minimal/issues) for a list of proposed features (and known issues).

## Project philosophy

The Minimal theme is intended to make it quick and easy for GitHub Pages users to create their first (or 100th) website. The theme should meet the vast majority of users' needs out of the box, erring on the side of simplicity rather than flexibility, and provide users the opportunity to opt-in to additional complexity if they have specific needs or wish to further customize their experience (such as adding custom CSS or modifying the default layout). It should also look great, but that goes without saying.

## Sidebar Navigation

The Minimal theme includes a sidebar navigation feature that displays page headings in the left header column.

The headings belonging to the set of the highest level of headings in the document are automatically added to the sidebar navigation links columns. Additional section headings can be selected by adding specific Markdown cross-reference syntax inside each heading.

### Usage

Adding a `[minimal-sidebar](#anchor-id)` cross-reference and an explicit id with `{#anchor-id}` to any heading will inlcude it in the sidebar navigation link.

```markdown
## My Section [minimal-sidebar](#my-section) {#my-section}

Content goes here...
```

### How It Works

1. **Heading Scanning:** The script scans all headings (`h1`–`h6`) within `<section>` content.
2. **Heading Precedence:** The first heading level that contains elements is used for sidebar links; those headings are automatically added to the sidebar navigation links columns.
3. **Cross-Reference:** Headings containing `[minimal-sidebar](#anchor-id)` links are added to the sidebar, allowing you to promote specific sections regardless of heading level.
4. **Automatic IDs:** Headings without an `id` attribute are assigned one based on their text content.


## Development

### Minification

The sidebar script includes a minified version at `assets/js/sidebar.min.js`, generated with [terser](https://terser.org/) for production deployment.

#### Install terser

```bash
npm install -g terser
```

#### Minify sidebar script

```bash
terser assets/js/sidebar.js --compress --mangle --output assets/js/sidebar.min.js
```

**Basic terser usage:**

```
terser [input files] [options]
```

**Common options:**
- `--compress` — Enable compression (dead code removal, etc.)
- `--mangle` — Rename variables to shorter names (obfuscation)
- `--output <file>` — Write output to file (default: stdout)
- `--comments` — Keep copyright comments

**Example:**

```bash
terser assets/js/sidebar.js --compress --mangle --output assets/js/sidebar.min.js
```

This produces a minified, obfuscated version of `assets/js/sidebar.js` suitable for production deployment.

### npm Scripts

Convenient npm scripts are available in `package.json`:

```bash
# Minify sidebar script for production
npm run minify:js

# Run Playwright E2E tests
npm run test

# Run tests with headed browser
npm run test:headed

# Build (minify + test)
npm run build
```

### Pre-push git hook

The repository ships a pre-push hook at `git-hooks/pre-push` (activated via `git config core.hooksPath git-hooks`). The hook runs the CI steps (`script/bootstrap --local` followed by `script/cibuild`) before a push is sent, so local pushes are validated. To dry-run the hook without pushing:

```bash
git push --dry-run
```

## Contributing

Interested in contributing to Minimal? We'd love your help. Minimal is an open source project, built one contribution at a time by users like you. See [the CONTRIBUTING file](docs/CONTRIBUTING.md) for instructions on how to contribute.

### Previewing the theme locally

If you'd like to preview the theme locally (for example, in the process of proposing a change):

1. Clone down the theme's repository (`git clone https://github.com/notweerdmonk/minimal`)
2. `cd` into the theme's directory
3. Run `script/bootstrap` (add `-l|--local` to skip the `gem install bundler` step) to install the necessary dependencies
4. Run `bundle exec jekyll serve` to start the preview server
5. Visit [`localhost:4000`](http://localhost:4000) in your browser to preview the theme

### Running tests

The theme contains a minimal test suite, to ensure a site with the theme would build successfully. To run the tests, simply run `script/cibuild`. You'll need to run `script/bootstrap` once before the test script will work.
