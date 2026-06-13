#!/usr/bin/env bash

set -euo pipefail

echo "----------------------"
echo "Running post-processor"
echo "----------------------"

# Make the output docs dir
mkdir -p ../docs/builders

# Process the builder .mdx doc files
shopt -s nullglob
files=(processors/builders/scratch/*.mdx)

if [ ${#files[@]} -eq 0 ]; then
  echo "No builder mdx files found in processors/builders/scratch"
  exit 1
fi

for file in "${files[@]}"; do
  # echo "$file"

  # echo "output_for_$file" >"../../../../docs/builders/$file"
  ./json_from_mdx.rb --mdx-file "$file"
done
