---
title: Git & GitHub
---

Git records changes to a project so a team can inspect its history, work in parallel, and recover earlier committed versions. GitHub hosts Git repositories and provides tools for sharing and reviewing changes. This guide introduces the concepts behind a typical team workflow.

## Git and GitHub

| Tool | Purpose | Where it works |
| --- | --- | --- |
| **Git** | Tracks versions of files and integrates changes through commits, branches, and merges. | In a local repository, with optional remote repositories for sharing. The command line and graphical clients use the same Git concepts. |
| **GitHub** | Hosts Git repositories and adds collaboration tools such as Pull Requests and code reviews. | On GitHub. A local Git repository can work independently of GitHub. |

## Core concepts

- **Repository and history.** A repository stores the project's recorded history. Compared with exchanging ZIP archives or copying folders, it gives the team a shared way to inspect differences and find earlier versions.
- **Commit and snapshot.** A commit records a snapshot of the staged project state and includes author information and a message. Compare snapshots to see what changed and write a useful commit message to explain why. Edits in the working tree are outside the commit history until recorded.
- **Branch and merge.** A branch is a movable reference to a commit. A feature branch lets you record changes separately from the default branch, commonly named `main`. A merge integrates changes from another branch. Git can automatically combine compatible changes. When changes conflict, review the competing versions and resolve the conflict.
- **Tag and recovery.** A tag can identify a particular commit, for example a known-good release. You can inspect a previous commit or recover a file from it. To undo an already shared change while preserving history, `git revert` creates a new commit. Git cannot reliably recover work that was never recorded.
- **Pull Request.** A Pull Request proposes changes from a branch for review on GitHub. Push the branch to the hosted repository and target the branch that should receive the changes. The team can inspect the diff and discuss it before merging. The merge is a Git operation, while the Pull Request organizes the review on GitHub.

## Example: record and share one change

Start on the default branch of a local repository that already has a commit. Create a feature branch and edit `README.md` before staging it.

```bash
git switch -c docs/update-readme
# Edit README.md before staging it.
git add README.md
git diff --staged
git commit -m "Clarify project setup instructions"
git log -1 --stat
```

`git diff --staged` shows what will go into the commit. `git log -1 --stat` shows the latest commit and which files it changed. If the GitHub repository is already configured as `origin`, publish the branch with `git push -u origin docs/update-readme`, then open a Pull Request against the default branch on GitHub.

[Back to the learning path](index.md)
