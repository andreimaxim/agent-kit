#!/usr/bin/env bash
set -euo pipefail

# Exercise repository discovery without writing to either client or contacting GitHub.
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
export HOME="$scratch/home" CLAUDE_CONFIG_DIR="$scratch/home/.claude"
export GIT_ALLOW_PROTOCOL=file GIT_CONFIG_GLOBAL="$scratch/gitconfig"
export PATH="$PWD/node_modules/.bin:$PATH"
mkdir -p "$HOME"
repo="$scratch/repo"
url=https://github.com/andreimaxim/agent-kit
git init -q -b main "$repo"
git config --global url."file://$repo".insteadOf "$url.git"
cp -R .claude-plugin plugins "$repo/"
git -C "$repo" add .
git -C "$repo" -c user.name=Test -c user.email=test@example.invalid commit --no-gpg-sign -qm package
version=$(node -p 'require("./package.json").version')

claude plugin install agent-kit --marketplace "$url.git"
installed=$(claude plugin list --json | jq -er --arg v "$version" '.[] | select(.id == "agent-kit@andreimaxim" and .enabled and .version == $v) | .installPath')
diff -r -x .in_use plugins/claude/agent-kit "$installed"

agy plugin validate plugins/antigravity --strict
agy plugin install "$url" </dev/null
installed=$(agy plugin list --json | jq -er --arg v "$version" '.[] | select(.name == "agent-kit" and .enabled and .version == $v) | .path')
diff -r plugins/antigravity "$installed"
touch "$installed/agents/obsolete.md"
agy plugin install "$url" </dev/null
diff -r plugins/antigravity "$installed"
