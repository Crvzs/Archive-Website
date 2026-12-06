---
name: web-design-guidelines
description: Audit UI code against Vercel's Web Interface Guidelines for design and accessibility compliance. Fetches the latest guidelines from a remote source before each review, ensuring rules stay current. Accepts file paths or patterns as arguments; prompts for files if none provided. Outputs findings in a terse file:line format for quick scanning and remediation. Covers design, accessibility, and UX best practices as defined in the guidelines repository.
source: vercel-labs/agent-skills
---

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## How It Works

Read the bundled guidelines at references/command.md
Read the specified files (or prompt user for files/pattern)
Check against all rules in the guidelines
Output findings in the terse file:line format

## Guidelines Source

The rules are bundled with this skill in the references/command.md file. Read that file before each review. Do not fetch rules from the network.

The snapshot is pinned to a specific upstream commit:

Source: https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md
