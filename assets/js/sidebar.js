/*
 * Sidebar Navigation Script for jekyll-theme-minimal
 *
 * This script adds a sidebar navigation feature to the Minimal Jekyll theme.
 * It scans heading elements (h1-h6) within the page content and builds a
 * navigation list in the left sidebar header area.
 *
 * Two-pass architecture:
 *   First pass: heading-precedence enumeration
   *     - Scans h1-h6 elements inside <section> content area
   *     - Uses the first heading level that contains elements
   *     - Generates ID attributes for headings that lack them
   *     - Builds anchor links in the sidebar
   *
   *   Second pass: cross-reference augmentation
   *   - Scans all headings (h1-h6) across the entire document
   *   - Finds inline links of the form [minimal-sidebar](#anchor-id)
   *   - Appends new sidebar entries for targets not already added
   *   - Allows authors to opt-in extra sections beyond heading hierarchy
   *
   * Usage:
 *   Add [minimal-sidebar](#section-id) links inside any heading to
   *   opt-in that section to the sidebar navigation.
   *
 * Dependencies:
   *   - Requires <header> element with .sidebar-nav-wrapper
   *   - Requires <section> element for heading scanning
   *   - Requires <ul class="sidebar-nav"> inside .sidebar-nav-wrapper
   *
 * License: CC0-1.0 (same as jekyll-theme-minimal)
 */

/*
 * IIFE (Immediately Invoked Function Expression) to encapsulate
 * all sidebar logic and avoid polluting the global namespace.
 */
(function () {
  /* Configuration: Define heading levels to scan, in priority order.
   * The first level found with elements will be used for sidebar links. */
  var levels = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

  /* State Variables
   * heads: Array to store heading elements found in first pass
   * level: The heading level tag name selected (e.g., 'h2')
   * addedIds: Object used as a set to track added heading IDs
   *            Prevents duplicate sidebar entries
   */
  var heads = [];
  var level = null;
  var addedIds = {};

  /* First pass: heading-precedence enumeration
   * Scan h1 through h6 elements inside <section> to find the first
   * heading level that contains elements. This establishes a consistent
   * heading level for sidebar navigation.
   */
  for (var i = 0; i < levels.length; i++) {
    heads = Array.prototype.slice.call(document.querySelectorAll('section ' + levels[i]));
    if (heads.length) {
      level = levels[i];
      break;
    }
  }

  /* If no headings were found in any level, exit early — nothing to display */
  if (!level || heads.length === 0) return;

  /* Get reference to the sidebar navigation <ul> element */
  var ul = document.querySelector('.sidebar-nav-wrapper .sidebar-nav');

  /* First pass: Build sidebar entries from heading elements
   * Iterate through found headings, assign IDs to those without one,
   * and create list items with anchor links for the sidebar.
   */
  heads.forEach(function (h) {
    /* Assign an ID to the heading if it doesn't have one yet
     * ID is generated from the heading text content:
     *   1. Trim whitespace
     *   2. Convert to lowercase
     *   3. Replace whitespace sequences with hyphens
     *   4. Remove non-alphanumeric characters except hyphens
     */
    if (!h.id) {
      h.id = h.textContent.trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
    }

    /* Skip if this heading ID has already been added (deduplication) */
    if (addedIds[h.id]) return;

    /* Mark this ID as added */
    addedIds[h.id] = true;

    /* Create list item element */
    var li = document.createElement('li');

    /* Create anchor element with link to the heading */
    var a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent.trim();

    /* Append anchor to list item, list item to unordered list */
    li.appendChild(a);
    ul.appendChild(li);
  });

  /* Second pass: Cross-reference augmentation
   * Scan ALL headings (h1-h6) across the entire document for inline
   * links of the form [minimal-sidebar](#anchor-id). This allows
   * authors to opt-in extra sections beyond the heading-precedence
   * rule established in first pass.
   */
  var allHeads = Array.prototype.slice.call(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));

  allHeads.forEach(function (h) {
    /* Find all <a> elements within this heading */
    var links = h.querySelectorAll('a');

    links.forEach(function (link) {
      /* Only process links whose text content is exactly 'minimal-sidebar' */
      if (link.textContent.trim() !== 'minimal-sidebar') return;

      /* Extract the href attribute */
      var href = link.getAttribute('href');

      /* Skip if href is missing or doesn't start with '#' */
      if (!href || !href.startsWith('#')) return;

      /* Extract the target ID (remove the leading '#') */
      var target = href.slice(1);

      /* Skip empty targets */
      if (target === '') return;

      /* Ensure the heading has an ID using the same generation logic as first pass */
      if (!h.id) {
        h.id = h.textContent.trim()
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '');
      }

      /* Use the heading's ID as the sidebar target (not the raw href target)
       * This ensures consistency with first pass ID generation */
      var sidebarTarget = h.id;

      /* Skip if this target has already been added (deduplication) */
      if (addedIds[sidebarTarget]) return;

      /* Mark this ID as added */
      addedIds[sidebarTarget] = true;

      /* Mark the link as a sidebar link for CSS hiding */
      link.classList.add('minimal-sidebar-link');

      /* Create list item element */
      var li = document.createElement('li');

      /* Create anchor element */
      var a = document.createElement('a');
      a.href = '#' + sidebarTarget;

      /* Display text is the heading text with 'minimal-sidebar' removed */
      a.textContent = h.textContent.replace(/minimal-sidebar/g, '').trim();

      /* Append to sidebar */
      li.appendChild(a);
      ul.appendChild(li);
    });
  });
})();
