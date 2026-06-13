#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# TODO: add the option to delete existing repos and download fresh ones
# with a command line flag

# Change into scratch dir
cd scratch || exit

# Create a dir to store git repos of docs
mkdir -p git
cd git || exit

# Clone the Packer repo
if [ ! -d packer ]; then
  git clone --depth=1 https://github.com/hashicorp/packer.git packer
else
  git -C packer pull --ff-only
fi

# Get a list of all builder doc repos if the manifest exists
lines=""
manifest_file="packer/website/data/plugins-manifest.json"

if [ -f "$manifest_file" ] && [ "$(jq 'length' "$manifest_file")" -gt 0 ]; then
  lines=$(jq --raw-output 'map(.repo) | unique | join("\n")' "$manifest_file")
else
  # Docs have moved to web-unified-docs and packer's manifest can be empty.
  if [ ! -d web-unified-docs ]; then
    git clone --depth=1 https://github.com/hashicorp/web-unified-docs.git web-unified-docs
  else
    git -C web-unified-docs pull --ff-only
  fi

  latest_manifest=$(
    find web-unified-docs/content/packer -type f -path "*/data/plugins-manifest.json" \
      | sed -E 's|.*/(v[0-9]+\.[0-9]+\.[x0-9]+)/data/plugins-manifest.json|\1\t&|' \
      | sort -V \
      | tail -n1 \
      | cut -f2-
  )

  if [ -n "${latest_manifest:-}" ] && [ -f "$latest_manifest" ]; then
    lines=$(jq --raw-output 'map(.repo) | unique | join("\n")' "$latest_manifest")
  fi
fi

# Change into the builders dir where we still store the builder doc repos
mkdir -p builders
cd builders || exit

# Downlaad each builder repo
for line in $lines; do
  # Extract the plugin name from the repo path,
  # for example "hashicorp/packer-plugin-qemu" -> "qemu"
  plugin_name=$(echo "${line}" | cut -d "-" -f3)

  # Download the repo
  [ -d "$plugin_name" ] || git clone --depth=1 "https://github.com/$line" "$plugin_name"
done

# Change back into main docsbuild folder
cd "$SCRIPT_DIR" || exit

# Create an output dir to store the docs
mkdir -p scratch/output

# Change into the processors dir for builders
mkdir -p processors/builders
cd processors/builders || exit

# Run each builder doc processor
for file in *.sh; do
  echo "Running ./$file"
  "./$file"
done

cd ../../ || exit

# Run post-processor
./post-processor.sh
