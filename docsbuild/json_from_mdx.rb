#!/usr/bin/env ruby

# frozen_string_literal: true

require "json"
require "optparse"

def extract_match(text:, pattern:, fallback: "")
  match = pattern.match(text)
  return fallback if match.nil?

  match[1].to_s.strip
end

def get_first_paragraph(text:)
  # Grab the introductory paragraph right after the title.
  desc = extract_match(
    text: text,
    pattern: /#\s+`[^`]+`\s+builder\s*\n\n(.+?)(?:\n\nArtifact\s+`BuilderId`|\n\n##\s+)/m
  )

  desc.gsub(/\s+/, " ").strip
end

def get_example(text:)
  example = {}

  section = extract_match(
    text: text,
    pattern: /##\s+.*Example\s*\n\n(.+?)(?:\n\n##\s+Configuration\s+Reference|\z)/m
  )

  description = section.sub(/\n\n<Tabs>[\s\S]*/m, "").strip
  code = extract_match(text: section, pattern: /```hcl\s*\n(.+?)\n```/m)

  example[:description] = description
  example[:code] = code

  example
end

def get_required_raw(text:)
  extract_match(
    text: text,
    pattern: /###\s+Required:?\s*\n\n(.+?)(?:\n\n###\s+Optional:?\s*\n\n|\z)/m
  )
end

def get_optional_raw(text:)
  extract_match(text: text, pattern: /###\s+Optional:?\s*\n\n(.+)\z/m)
end

# rubocop:disable Metrics/MethodLength
# rubocop:disable Metrics/AbcSize
def parse_packer_args(raw_args_text:)
  raw_args_text_split = raw_args_text
    .gsub(/\n\s+\n/, "\n\n")
    .split("\n\n")
    .map(&:strip)
    .reject(&:empty?)

  args = {}

  # Shared description for the args
  until raw_args_text_split.empty?
    break if raw_args_text_split.first.start_with?("- `")

    args[:shared_description] ||= ""
    args[:shared_description] += raw_args_text_split.shift
  end
  # rubocop:disable Style/IfUnlessModifier
  if args[:shared_description]
    args[:shared_description] = args[:shared_description].gsub("\n", " ").strip
  end
  # rubocop:enable Style/IfUnlessModifier

  # Group trailing paragraphs onto the previous bullet item.
  grouped = []
  raw_args_text_split.each do |chunk|
    if chunk.start_with?("- `")
      grouped << chunk
    elsif grouped.empty?
      args[:shared_description] ||= ""
      args[:shared_description] += " #{chunk}"
    else
      grouped[-1] += "\n\n#{chunk.gsub(/\s+/, " ")}"
    end
  end

  args[:items] = grouped.filter_map do |raw|
    item = {}

    name = /^-\s+`([^`]+)`/m.match(raw)
    next nil if name.nil?

    type = /\(([^)]+)\)/m.match(raw)
    description = / - (.+)$/m.match(raw)

    item[:name] = name[1]
    item[:type] = type ? type[1] : ""
    item[:description] = description ? description[1].gsub("\n", " ").gsub(/\s+/, " ") : ""

    item
  end

  args
end

# rubocop:enable Metrics/MethodLength
# rubocop:enable Metrics/AbcSize

# Parse CLI args
options = {}
OptionParser.new do |parser|
  parser.banner = "Usage: json_from_mdx.rb [options]"

  parser.on("-f [filename]", "--mdx-file", "File path for the Packer mdx doc file") do |value|
    options[:filename] = value
  end
end.parse!

# Get the filename
filename = options[:filename]

# Read the file
file = File.open(filename, "r")
contents = file.read

# New document
doc = {}

# Type
doc[:type] = extract_match(text: contents, pattern: /#\s+`([^`]+)`\s+builder/m)

# Artifact Builder ID
doc[:artifact_builder_id] = extract_match(
  text: contents,
  pattern: /Artifact\s+`BuilderId`:\s+`([\w.]+)`/m
)

# Description
doc[:description] = get_first_paragraph(text: contents)

# Example
doc[:hcl_example] = get_example(text: contents)

# Required args
required_raw = get_required_raw(text: contents)
doc[:required] = parse_packer_args(raw_args_text: required_raw)

# Optional args
optional_raw = get_optional_raw(text: contents)
doc[:optional] = parse_packer_args(raw_args_text: optional_raw)

output_path = filename.gsub("processors/", "").gsub("/scratch", "").gsub(".mdx", ".json")

output_path = File.join(__dir__, "..", "src", "docs", output_path)

File.open(output_path, "wb") do |f|
  f.puts JSON.pretty_generate(doc)
end
