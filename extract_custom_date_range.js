const ElisDocumentExtractor = require("./elis_document_extraction.js");

/**
 * Extraction script using custom date range filter
 * Filters documents from November 1, 2024 to August 31, 2025
 */

async function main() {
  const extractor = new ElisDocumentExtractor();

  try {
    console.log(" Starting ELIS extraction with custom date range...");
    console.log(" Date range: November 1, 2024 to August 31, 2025");
    console.log(" Filtering for incomplete documents");
    console.log("=".repeat(60));

    // Use custom date range filter
    await extractor.run(true, "2024-11-01", "2025-08-31");

    console.log("=".repeat(60));
    console.log(" Custom date range extraction completed successfully!");
  } catch (error) {
    console.error(" Script failed:", error.message);
    process.exit(1);
  }
}

// Run the extraction
if (require.main === module) {
  main();
}

module.exports = main;
