#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read the org file
const orgContent = fs.readFileSync('sse-ex.org', 'utf8');

// Parse code blocks with tangle directives
const codeBlockRegex = /#+BEGIN_SRC\s+\w+\s+:tangle\s+([^\n]+)\n([\s\S]*?)#+END_SRC/g;

let match;
const files = new Map();

while ((match = codeBlockRegex.exec(orgContent)) !== null) {
  const filePath = match[1].trim();
  const code = match[2];

  // Resolve relative paths (remove ../sse-chat/ prefix as we're already in that dir)
  const cleanPath = filePath.replace(/^\.\.\/sse-chat\//, '');

  files.set(cleanPath, code);
}

// Write all files
files.forEach((content, filePath) => {
  const dir = path.dirname(filePath);

  // Create directory if it doesn't exist
  if (dir !== '.' && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Write the file
  fs.writeFileSync(filePath, content);
  console.log(`✓ Created: ${filePath}`);
});

console.log(`\n✓ Extracted ${files.size} files from sse-ex.org`);
