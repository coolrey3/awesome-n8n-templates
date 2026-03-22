const fs = require("fs");
const path = require("path");
const os = require("os");
const { validateStructure } = require("../validate-structure");

describe("validateStructure", () => {
  let testDir;

  beforeEach(() => {
    // Create a temporary test directory
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), "n8n-test-"));
  });

  afterEach(() => {
    // Clean up test directory
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  describe("README validation", () => {
    it("should error when README.md is missing", () => {
      const result = validateStructure(testDir);
      expect(result.errors).toContain("README.md is missing");
    });

    it("should pass when README.md exists", () => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
      const result = validateStructure(testDir);
      expect(result.errors).not.toContain("README.md is missing");
    });
  });

  describe("category counting", () => {
    it("should count valid categories", () => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
      fs.mkdirSync(path.join(testDir, "Category1"));
      fs.mkdirSync(path.join(testDir, "Category2"));

      const result = validateStructure(testDir);
      expect(result.stats.categories).toBe(2);
    });

    it("should exclude hidden directories", () => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
      fs.mkdirSync(path.join(testDir, ".git"));
      fs.mkdirSync(path.join(testDir, ".github"));
      fs.mkdirSync(path.join(testDir, "ValidCategory"));

      const result = validateStructure(testDir);
      expect(result.stats.categories).toBe(1);
    });

    it("should exclude node_modules and scripts directories", () => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
      fs.mkdirSync(path.join(testDir, "node_modules"));
      fs.mkdirSync(path.join(testDir, "scripts"));
      fs.mkdirSync(path.join(testDir, "__tests__"));
      fs.mkdirSync(path.join(testDir, "ValidCategory"));

      const result = validateStructure(testDir);
      expect(result.stats.categories).toBe(1);
    });
  });

  describe("template counting", () => {
    beforeEach(() => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
    });

    it("should count templates in categories", () => {
      const category = path.join(testDir, "TestCategory");
      fs.mkdirSync(category);
      fs.writeFileSync(path.join(category, "template1.txt"), "content");
      fs.writeFileSync(path.join(category, "template2.txt"), "content");

      const result = validateStructure(testDir);
      expect(result.stats.templates).toBe(2);
    });

    it("should warn about unexpected file extensions", () => {
      const category = path.join(testDir, "TestCategory");
      fs.mkdirSync(category);
      fs.writeFileSync(path.join(category, "template.json"), "{}");

      const result = validateStructure(testDir);
      expect(result.warnings).toContainEqual(
        expect.stringContaining("Unexpected file extension in TestCategory/template.json")
      );
    });

    it("should allow .txt and .md extensions", () => {
      const category = path.join(testDir, "TestCategory");
      fs.mkdirSync(category);
      fs.writeFileSync(path.join(category, "template.txt"), "content");
      fs.writeFileSync(path.join(category, "readme.md"), "# Readme");

      const result = validateStructure(testDir);
      expect(result.warnings).toHaveLength(0);
    });
  });

  describe("duplicate detection", () => {
    beforeEach(() => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
    });

    it("should warn about duplicate filenames across categories", () => {
      const category1 = path.join(testDir, "Category1");
      const category2 = path.join(testDir, "Category2");
      fs.mkdirSync(category1);
      fs.mkdirSync(category2);
      fs.writeFileSync(path.join(category1, "duplicate.txt"), "content1");
      fs.writeFileSync(path.join(category2, "duplicate.txt"), "content2");

      const result = validateStructure(testDir);
      expect(result.warnings).toContainEqual(
        expect.stringContaining("Duplicate filename: duplicate.txt")
      );
    });

    it("should not warn about unique filenames", () => {
      const category1 = path.join(testDir, "Category1");
      const category2 = path.join(testDir, "Category2");
      fs.mkdirSync(category1);
      fs.mkdirSync(category2);
      fs.writeFileSync(path.join(category1, "template1.txt"), "content1");
      fs.writeFileSync(path.join(category2, "template2.txt"), "content2");

      const result = validateStructure(testDir);
      expect(result.warnings).toHaveLength(0);
    });
  });

  describe("return structure", () => {
    it("should return proper structure with all fields", () => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
      fs.mkdirSync(path.join(testDir, "Category1"));

      const result = validateStructure(testDir);
      expect(result).toHaveProperty("errors");
      expect(result).toHaveProperty("warnings");
      expect(result).toHaveProperty("stats");
      expect(result.stats).toHaveProperty("categories");
      expect(result.stats).toHaveProperty("templates");
      expect(Array.isArray(result.errors)).toBe(true);
      expect(Array.isArray(result.warnings)).toBe(true);
    });
  });

  describe("edge cases", () => {
    it("should handle empty repository gracefully", () => {
      const result = validateStructure(testDir);
      expect(result.stats.categories).toBe(0);
      expect(result.stats.templates).toBe(0);
      expect(result.errors).toContain("README.md is missing");
    });

    it("should handle categories with no templates", () => {
      fs.writeFileSync(path.join(testDir, "README.md"), "# Test");
      fs.mkdirSync(path.join(testDir, "EmptyCategory"));

      const result = validateStructure(testDir);
      expect(result.stats.categories).toBe(1);
      expect(result.stats.templates).toBe(0);
    });

    it("should handle multiple warnings and errors", () => {
      const category1 = path.join(testDir, "Category1");
      const category2 = path.join(testDir, "Category2");
      fs.mkdirSync(category1);
      fs.mkdirSync(category2);
      fs.writeFileSync(path.join(category1, "duplicate.txt"), "content");
      fs.writeFileSync(path.join(category2, "duplicate.txt"), "content");
      fs.writeFileSync(path.join(category1, "bad.json"), "{}");

      const result = validateStructure(testDir);
      expect(result.errors.length).toBeGreaterThan(0); // Missing README
      expect(result.warnings.length).toBeGreaterThan(1); // Duplicate + bad extension
    });
  });
});
