const { chromium } = require("playwright");

/**
 * Simplified example script for ELIS document extraction
 * This demonstrates the basic workflow for your specific requirements
 *
 * @param {boolean} useCustomDateRange - If true, uses custom date range instead of "Ce mois"
 * @param {string} startDate - Start date in YYYY-MM-DD format (default: 2024-11-01)
 * @param {string} endDate - End date in YYYY-MM-DD format (default: 2025-08-31)
 */

async function runElisExtraction(
  useCustomDateRange = false,
  startDate = "2024-11-01",
  endDate = "2025-08-31"
) {
  console.log("Starting ELIS Document Extraction...");

  // Launch browser
  const browser = await chromium.launch({
    headless: false, // Set to true for production
    slowMo: 1000,
  });

  const page = await browser.newPage();

  try {
    // Step 1: Set session cookies for authentication
    console.log("Setting session cookies...");
    await page.goto("http://khouritipaza.ddns.net", {
      waitUntil: "domcontentloaded",
    });

    await page.context().addCookies([
      {
        name: ".ASPXAUTH",
        value:
          "71E7DA944436EB737DC4AA5411EA5D0B2C6F97F405ACC6C7CE5BF4FEE2ADA9592E6A6AB88B6A5DB480797325A2999738725CE3778DB87AC1716EAD1BA7726BE74F04B63894461BB2CFF31244B52094445AEA210B10BFA60B9F58EC4AC360578595034C54AF7E183E9B00B0A6910664CD58124152035A4C07A7F7CB3145BF6012",
        domain: "khouritipaza.ddns.net",
        path: "/",
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
      },
      {
        name: "ASP.NET_SessionId",
        value: "ogqscmgemiqktchffyxwpafn",
        domain: "khouritipaza.ddns.net",
        path: "/",
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
      },
    ]);
    console.log("Session cookies set");

    // Step 2: Navigate to validation page
    console.log("Navigating to validation page...");
    const validationUrl =
      "http://khouritipaza.ddns.net/eLIS/Validation_speed.aspx";
    await page.goto(validationUrl);

    // Step 3: Apply date filter (either "Ce mois" or custom range)
    if (useCustomDateRange) {
      console.log(`Setting custom date range: ${startDate} to ${endDate}...`);

      // Try to set custom dates directly in the date fields
      try {
        // Look for date input fields
        const startDateField =
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_TextBox_Date_A";
        const endDateField =
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_TextBox_Date_B";

        // Alternative selectors to try
        const startDateFieldAlt =
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_TextBox_Date_A_dateInput";
        const endDateFieldAlt =
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_TextBox_Date_B_dateInput";

        let startField = null;
        let endField = null;

        // Try to find the start date field
        try {
          await page.waitForSelector(startDateField, { timeout: 3000 });
          startField = startDateField;
          console.log("Found start date field (main)");
        } catch {
          try {
            await page.waitForSelector(startDateFieldAlt, { timeout: 3000 });
            startField = startDateFieldAlt;
            console.log("Found start date field (alternative)");
          } catch {
            console.log("Start date field not found - using Ce Mois instead");
            throw new Error("Date fields not available");
          }
        }

        // Try to find the end date field
        try {
          await page.waitForSelector(endDateField, { timeout: 3000 });
          endField = endDateField;
          console.log("Found end date field (main)");
        } catch {
          try {
            await page.waitForSelector(endDateFieldAlt, { timeout: 3000 });
            endField = endDateFieldAlt;
            console.log("Found end date field (alternative)");
          } catch {
            console.log("End date field not found - using Ce Mois instead");
            throw new Error("Date fields not available");
          }
        }

        // If we found both fields, set the dates
        if (startField && endField) {
          await page.fill(startField, "");
          await page.fill(startField, startDate);
          console.log(`Set start date: ${startDate}`);
          await page.waitForTimeout(500);

          await page.fill(endField, "");
          await page.fill(endField, endDate);
          console.log(`Set end date: ${endDate}`);

          // Try to trigger the filter
          await page.press(endField, "Enter");
          console.log("Applied custom date range filter");
          await page.waitForTimeout(3000);
        }
      } catch (error) {
        console.log(
          "Custom date range not available, falling back to 'Ce Mois' filter"
        );
        // Fall back to "Ce Mois" if custom date range is not available
        await page.selectOption(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate",
          "Ce Mois"
        );
        console.log('Selected "Ce Mois" filter (fallback)');
        await page.waitForTimeout(2000);
      }
    } else {
      console.log('Setting date filter to "Ce mois"...');
      await page.selectOption(
        "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate",
        "Ce Mois"
      );
      console.log('Selected "Ce Mois" filter');
      await page.waitForTimeout(2000);
    }

    // Step 4: Filter for incomplete documents ("non completer")
    console.log("Filtering for incomplete documents...");
    await page.selectOption(
      "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet",
      "False"
    );
    await page.waitForTimeout(3000);

    // Step 5: Get all documents with Select links
    console.log("Finding documents with Select buttons...");
    const selectButtons = await page.$$('a[href*="Select"]');
    console.log(`Found ${selectButtons.length} documents to process`);

    const extractedData = [];

    // Step 6: Process each document
    for (let i = 0; i < selectButtons.length; i++) {
      console.log(`\nProcessing document ${i + 1}/${selectButtons.length}`);

      try {
        // Click the Select button
        await selectButtons[i].click();
        await page.waitForTimeout(3000);

        // Extract analysis information
        const analysisData = await page.evaluate(() => {
          const results = [];

          // Look for analysis data in tables and grids
          const tables = document.querySelectorAll('table, [class*="Grid"]');

          tables.forEach((table) => {
            const rows = table.querySelectorAll("tr");

            rows.forEach((row) => {
              const cells = row.querySelectorAll("td, th");
              if (cells.length >= 2) {
                const analysisName = cells[0]?.textContent?.trim() || "";
                const range = cells[1]?.textContent?.trim() || "";
                const value = cells[2]?.textContent?.trim() || "";

                // Get background color
                const computedStyle = window.getComputedStyle(row);
                const backgroundColor = computedStyle.backgroundColor;

                // Determine color status
                let colorStatus = "neutral";
                if (
                  backgroundColor.includes("green") ||
                  row.style.backgroundColor.includes("green")
                ) {
                  colorStatus = "green";
                } else if (
                  backgroundColor.includes("red") ||
                  row.style.backgroundColor.includes("red")
                ) {
                  colorStatus = "red";
                } else if (row.querySelector('img[src*="rouge"]')) {
                  colorStatus = "red";
                }

                if (analysisName && (range || value)) {
                  results.push({
                    analysisName: analysisName,
                    range: range,
                    value: value,
                    backgroundColor: backgroundColor,
                    colorStatus: colorStatus,
                    hasGreenBackground: colorStatus === "green",
                    hasRedBackground: colorStatus === "red",
                  });
                }
              }
            });
          });

          return results;
        });

        extractedData.push({
          documentIndex: i + 1,
          analysisCount: analysisData.length,
          analyses: analysisData,
        });

        console.log(`Extracted ${analysisData.length} analysis items`);

        // Navigate back (you may need to adjust this based on your UI)
        await page.goBack();
        await page.waitForTimeout(2000);

        // Re-apply filters after going back
        await page.selectOption(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate",
          "Ce Mois"
        );
        await page.waitForTimeout(1000);
        await page.selectOption(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet",
          "False"
        );
        await page.waitForTimeout(2000);

        // Update the select buttons list as the page may have changed
        const updatedSelectButtons = await page.$$('a[href*="Select"]');
        selectButtons.length = 0;
        selectButtons.push(...updatedSelectButtons);
      } catch (error) {
        console.error(`Error processing document ${i + 1}:`, error.message);
      }
    }

    // Step 7: Save results
    console.log("\nSaving extraction results...");
    const fs = require("fs");
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `elis_extraction_simple_${timestamp}.json`;

    const results = {
      extractionDate: new Date().toISOString(),
      totalDocuments: extractedData.length,
      totalAnalyses: extractedData.reduce(
        (sum, doc) => sum + doc.analysisCount,
        0
      ),
      data: extractedData,
    };

    fs.writeFileSync(filename, JSON.stringify(results, null, 2));
    console.log(`Results saved to ${filename}`);

    // Create summary
    console.log("\nExtraction Summary:");
    console.log(`Documents processed: ${results.totalDocuments}`);
    console.log(`Total analyses extracted: ${results.totalAnalyses}`);

    extractedData.forEach((doc, index) => {
      console.log(`  Document ${index + 1}: ${doc.analysisCount} analyses`);
      doc.analyses.forEach((analysis) => {
        console.log(
          `    - ${analysis.analysisName}: ${analysis.value} (${analysis.range}) [${analysis.colorStatus}]`
        );
      });
    });
  } catch (error) {
    console.error("Script error:", error);
  } finally {
    await browser.close();
    console.log("Extraction completed!");
  }
}

// Usage examples
if (require.main === module) {
  // Option 1: Use "Ce mois" filter (default)
  console.log("Running with 'Ce mois' filter...");
  runElisExtraction().catch(console.error);

  // Option 2: Use custom date range (uncomment to use instead)
  // console.log("Running with custom date range (Nov 1, 2024 - Aug 31, 2025)...");
  // runElisExtraction(true, "2024-11-01", "2025-08-31").catch(console.error);
}

module.exports = runElisExtraction;
