---
description: Release a new version of the application
---

1. **Analyze Changes**:
   - Check the git history since the last tag to understand the changes.
   - Command: `git log $(git describe --tags --abbrev=0)..HEAD --oneline`

2. **Determine Version Bump**:
   - Based on the analysis, decide which version number to increment:
     - **Major**: Breaking changes.
     - **Minor**: New features (non-breaking).
     - **Patch**: Bug fixes, chores, style updates.

3. **Bump Version**:
   - Execute the version bump without creating a tag or commit yet.
   - Command: `npm version <major|minor|patch> --no-git-tag-version`

4. **Update Changelog**:
   - Read `CHANGELOG.md` to see the current format.
   - Add a new entry at the top of the changelog (below the header) for the new version.
   - Include the date (format: `YYYY-MM-DD`).
   - Group changes by type (Added, Changed, Fixed, Removed).
   - Use the git log summary to populate the entries.

5. **Commit and Tag**:
   - Stage the changes: `git add package.json package-lock.json CHANGELOG.md`
   - Commit: `git commit -m "chore(release): v<new_version>"` (Replace `<new_version>` with the actual number).
   - Create Tag: `git tag v<new_version>`

6. **Push**:
   - Push the commit and tags to the remote repository.
   - Command: `git push && git push --tags`

7. **Sync Develop**:
   - Update main and rebase develop locally onto it to ensure it's up to date.
   - Command: `git checkout main && git pull && git checkout develop && git rebase main`