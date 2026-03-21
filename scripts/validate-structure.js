#!/usr/bin/env node

/**
 * Validation script for awesome-n8n-templates repository
 * Checks for:
 * - Required files (README.md)
 * - Template file naming conventions
 * - Duplicate files
 */

const fs = require("fs");
const path = require("path");

const errors = [];
const warnings = [];

// Check if README exists
if (!fs.existsSync("README.md")) {
  errors.push("README.md is missing");
}

// Get all directories (excluding hidden and node_modules)
const categories = fs
  .readdirSync(".", { withFileTypes: true })
  .filter((dirent) => dirent.isDirectory())
  .filter((dirent) => !dirent.name.startsWith(".") && dirent.name !== "node_modules" && dirent.name !== "scripts")
  .map((dirent) => dirent.name);

console.log(`Found ${categories.length} categories\n`);

// Track all template files
const allTemplates = new Map();

categories.forEach((category) => {
  const categoryPath = path.join(".", category);
  const files = fs.readdirSync(categoryPath);
  
  console.log(`📁 ${category}: ${files.length} templates`);
  
  files.forEach((file) => {
    // Check for duplicate filenames across categories
    if (allTemplates.has(file)) {
      warnings.push(`Duplicate filename: ${file} exists in both ${allTemplates.get(file)} and ${category}`);
    } else {
      allTemplates.set(file, category);
    }
    
    // Check file extension
    if (!file.endsWith(".txt") && !file.endsWith(".md")) {
      warnings.push(`Unexpected file extension in ${category}/${file}`);
    }
  });
});

console.log(`\n✅ Total templates: ${allTemplates.size}`);

// Report results
if (errors.length > 0) {
  console.error("\n❌ Errors:");
  errors.forEach((err) => console.error(`  - ${err}`));
}

if (warnings.length > 0) {
  console.warn("\n⚠️  Warnings:");
  warnings.forEach((warn) => console.warn(`  - ${warn}`));
}

if (errors.length === 0) {
  console.log("\n✅ Validation passed!");
  process.exit(0);
} else {
  console.error("\n❌ Validation failed");
  process.exit(1);
}
