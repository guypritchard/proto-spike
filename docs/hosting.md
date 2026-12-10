# Gallery hosting

The gallery can be built as static files with `npm run build:gallery`, separately
from the npm package in `site-dist/`. The configured base is `/proto-spike/`;
the configured Pages URL is
`https://guypritchard.github.io/proto-spike/gallery/`. The root redirects there.
The repository is public, and the gallery is deployed on GitHub Pages. Check
[Pages workflow runs](https://github.com/guypritchard/proto-spike/actions/workflows/pages.yml)
for deployment history.

The repository source is public; public visibility does not grant an open-source
license. Anyone with access to the site can see its published assets.
Review the built output and example content before approving publication. It
contains the gallery and its bundled dependencies, not the repository or CI
package artifacts. Notes are local to each visitor's browser; exports may contain
sensitive text and selectors.

The owner has approved public visibility. The workflow is **manual only**, runs
only on `main` and requires the `public_gallery_approved` checkbox. It does not
enable Pages. Confirm any environment protection rules and review the content
before each publication; a dispatched run is not proof of deployment.

For a local production check, run `npm run build:gallery` followed by
`npm run test:gallery` (install Playwright Chromium first). The test uses a
loopback preview and exercises the repository subpath; it does not deploy.
