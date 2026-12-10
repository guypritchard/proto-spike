# Downloadable versioned releases

CI uses GitVersion 6.4.0 with full history. Untagged main builds normally receive
the next patch `dev` prerelease; other branches and pull requests also require
prerelease SemVer. Commit messages can affect increments. The checked-in package
version is not the release authority.

After reviewing and merging the intended commit on main, an authorized maintainer
chooses a new stable version, checks existing tags and releases, then runs:

```sh
git switch main
git pull --ff-only
git tag vX.Y.Z
git push origin vX.Y.Z
```

Replace `X.Y.Z` with the chosen numeric version. Protect release tags according
to repository policy. CI does not create or move tags. A tag build fails unless
the tag is stable `vX.Y.Z`, agrees with GitVersion, and points to a commit on
the current main lineage. Do not retag an existing version.

The normal CI checks run first. They stamp the version in a disposable workspace,
pack once, verify the tarball and its manifest, and upload `npm-package`. The
release job downloads that same run's artifact, rechecks its integrity and tag,
creates a draft with generated notes, attaches the exact `.tgz` and `pack.json`,
and publishes it. Workflow/run and commit metadata are useful provenance, but
this is not a signed attestation. Pull requests and ordinary branch builds never
run the release job or receive its write permission. Only the release job has
`contents: write` and uses the built-in `GITHUB_TOKEN`; no registry secret or PAT
is needed. Repository Actions settings must permit this token permission.

If interrupted, rerun the failed tag workflow from Actions. Existing identical
assets are retained, missing assets attached, and a draft completed. Different
assets or a changed tag fail rather than being overwritten. Investigate such
conflicts manually; never move a published release tag. Tag serialization does
not prevent external actors changing releases or tags: restrict their permissions.

Once a release exists, download its tarball from
[GitHub Releases](https://github.com/guypritchard/proto-spike/releases/latest)
and install it locally:

```sh
npm install ./proto-spike-X.Y.Z.tgz
```

The package remains `private: true`; there is no npm registry publication.
