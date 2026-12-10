# Gallery hosting (prepared, not activated)

The gallery can be built as static files with `npm run build:gallery`, separately
from the npm package in `site-dist/`. The configured base is `/proto-spike/`;
the intended URL, if an owner chooses to publish, is
`https://guypritchard.github.io/proto-spike/gallery/`. The root redirects there.
No hosted site or deployment is implied by this preparation.

**A GitHub Pages site can be public even when its repository is private.**
Private-repository Pages availability depends on the GitHub plan and repository
settings; check [GitHub's current Pages availability and visibility documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
before proceeding. Anyone with access to the site can see its published assets.
Review the built output and example content before approving publication. It
contains the gallery and its bundled dependencies, not the repository or CI
package artifacts. Notes are local to each visitor's browser; exports may contain
sensitive text and selectors.

Only after explicit owner approval of public visibility should a maintainer
enable Pages, select GitHub Actions as the source, and confirm any environment
protection rules. The prepared workflow is **manual only**, runs only on `main`
and requires the `public_gallery_approved` checkbox. It does not enable Pages.
No workflow dispatch, Pages enablement, environment creation, visibility change
or deployment has been performed by this preparation.

For a local production check, run `npm run build:gallery` followed by
`npm run test:gallery` (install Playwright Chromium first). The test uses a
loopback preview and exercises the repository subpath; it does not deploy.
