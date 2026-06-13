#!/usr/bin/env bash

set -euo pipefail

echo "---- Processing file builder doc"
pwd | cat

# Create scratch directory if it doesn't exist
mkdir -p scratch

# Copy the file for processing. Prefer the path in the Packer repo and
# fall back to web-unified-docs when docs are moved out of /website.
SOURCE_MDX="../../scratch/git/packer/website/content/docs/builders/file.mdx"

if [ ! -f "$SOURCE_MDX" ]; then
	if [ ! -d ../../scratch/git/web-unified-docs ]; then
		git clone --depth=1 https://github.com/hashicorp/web-unified-docs.git ../../scratch/git/web-unified-docs
	else
		git -C ../../scratch/git/web-unified-docs pull --ff-only
	fi

	# Current location in web-unified-docs for Packer builder docs.
	SOURCE_MDX="../../scratch/git/web-unified-docs/content/packer/docs/builders/file.mdx"
fi

if [ ! -f "$SOURCE_MDX" ]; then
	echo "Could not find builder docs at expected paths."
	exit 1
fi

cp "$SOURCE_MDX" scratch/file.mdx

# Delete extra stuff from the file
# sed -e '1,14d;22,40d;52,62d' -i '' ./scratch/file.mdx
