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

/**
 * Validates the repository structure
 * @param {string} rootPath - Root path of the repository
 * @returns {{errors: string[], warnings: string[], stats: {categories: number, templates: number}}}
 */
function validateStructure(rootPath = ".") {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];

  // Check if README exists
  if (!fs.existsSync(path.join(rootPath, "README.md"))) {
    errors.push("README.md is missing");
  }

  // Get all directories (excluding hidden and node_modules)
  const categories = fs
    .readdirSync(rootPath, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .filter(
      (dirent) =>
        !dirent.name.startsWith(".") &&
        dirent.name !== "node_modules" &&
        dirent.name !== "scripts" &&
        dirent.name !== "__tests__"
    )
    .map((dirent) => dirent.name);

  // Track all template files
  /** @type {Map<string, string>} */
  const allTemplates = new Map();

  categories.forEach((category) => {
    const categoryPath = path.join(rootPath, category);
    const files = fs.readdirSync(categoryPath);

    files.forEach((file) => {
      // Check for duplicate filenames across categories
      if (allTemplates.has(file)) {
        warnings.push(
          `Duplicate filename: ${file} exists in both ${allTemplates.get(file)} and ${category}`
        );
      } else {
        allTemplates.set(file, category);
      }

      // Check file extension
      if (!file.endsWith(".txt") && !file.endsWith(".md")) {
        warnings.push(`Unexpected file extension in ${category}/${file}`);
      }
    });
  });

  return {
    errors,
    warnings,
    stats: {
      categories: categories.length,
      templates: allTemplates.size,
    },
  };
}

/**
 * Main CLI execution
 */
function main() {
  const result = validateStructure(".");

  console.log(`Found ${result.stats.categories} categories\n`);

  // Print category details
  const categories = fs
    .readdirSync(".", { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .filter(
      (dirent) =>
        !dirent.name.startsWith(".") &&
        dirent.name !== "node_modules" &&
        dirent.name !== "scripts" &&
        dirent.name !== "__tests__"
    )
    .map((dirent) => dirent.name);

  categories.forEach((category) => {
    const files = fs.readdirSync(path.join(".", category));
    console.log(`📁 ${category}: ${files.length} templates`);
  });

  console.log(`\n✅ Total templates: ${result.stats.templates}`);

  // Report results
  if (result.errors.length > 0) {
    console.error("\n❌ Errors:");
    result.errors.forEach((err) => console.error(`  - ${err}`));
  }

  if (result.warnings.length > 0) {
    console.warn("\n⚠️  Warnings:");
    result.warnings.forEach((warn) => console.warn(`  - ${warn}`));
  }

  if (result.errors.length === 0) {
    console.log("\n✅ Validation passed!");
    process.exit(0);
  } else {
    console.error("\n❌ Validation failed");
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

// Export for testing
module.exports = { validateStructure };
