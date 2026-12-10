# Versioned package artifacts

CI uses GitVersion 6.4.0 with full Git history and tags. Untagged main commits
produce `dev` prereleases (normally the next patch after the last release);
branch and pull request builds also require prerelease SemVer. GitVersion's
commit-message increment rules can change the next version. The checked-in
package version is not the release authority.

A stable release is identified by a `vX.Y.Z` tag. After reviewing the intended
commit on main and choosing a version, an authorized maintainer creates and
pushes that tag explicitly. CI does not create or move tags. Tag builds fail if
the tag is not exactly `vX.Y.Z` or GitVersion's SemVer does not match it.
Review existing tags before selecting a new version; protect tags according to
your repository policy.

CI tests the checked-out commit, then changes the package and lockfile versions
only in its disposable workspace. `npm pack` runs the existing prepack build
once, and CI checks its JSON file list, all declared exports, and tarball
integrity before uploading the `.tgz` and `pack.json` as the `npm-package`
workflow artifact. The workflow run, commit/ref and GitVersion output provide
the build provenance; this is not a signed provenance attestation. Pull requests
use GitHub's merge checkout and receive no publishing secrets.

The package remains private and its name is unchanged. `private: true` permits
local packing but prohibits npm publication. A registry choice (GitHub Packages
or npmjs), package identity, access policy, credentials and a separate release
workflow are still pending. No artifact is published by this pipeline.
