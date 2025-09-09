const { chromium } = require("playwright");
const fs = require("fs");

class ElisDocumentExtractor {
  constructor() {
    this.browser = null;
    this.page = null;
    this.extractedData = [];
  }

  async initialize() {
    console.log("🚀 Initializing browser...");
    this.browser = await chromium.launch({
      headless: false, // Set to true for headless mode
      slowMo: 1000, // Slow down for better visibility
    });
    this.page = await this.browser.newPage();

    // Set viewport and user agent
    await this.page.setViewportSize({ width: 1920, height: 1080 });
    await this.page.setExtraHTTPHeaders({
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    });
  }

  async navigateToPage(url) {
    console.log("🌐 Navigating to ELIS page...");
    await this.page.goto(url, { waitUntil: "networkidle" });
    await this.page.waitForLoadState("domcontentloaded");
  }

  async setSessionCookies() {
    console.log("🍪 Setting session cookies for authentication...");

    try {
      // Set the domain context first
      await this.page.goto("http://khouritipaza.ddns.net", {
        waitUntil: "domcontentloaded",
      });

      // Add the session cookies
      await this.page.context().addCookies([
        {
          name: ".ASPXAUTH",
          value:
            "A7789F6579D3AC82E51A759696A07EA0AFD4C3E8EA92A55BA4103C7B670F995D8F7C841C6F339AA95183BCF7DBE1FBB8AF331A150FF182FE11A3058F7A94E8DEA5DF448A16146480A245E49B8C1249DC77DA1255F44FA11E8354057D7FBADC4CED2679BE81E459F12D7F601C560DBA9FFC6B9896FD874CCAA57E40E11E11AEA5",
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

      console.log(" Session cookies set successfully");
    } catch (error) {
      console.error("❌ Error setting session cookies:", error.message);
      throw error;
    }
  }

  async navigateToValidationPage() {
    console.log("📋 Navigating to validation page...");

    try {
      // Navigate to the correct validation/document page
      const validationUrl =
        "http://khouritipaza.ddns.net/eLIS/Validation_speed.aspx";
      await this.page.goto(validationUrl, { waitUntil: "networkidle" });
      await this.page.waitForLoadState("domcontentloaded");

      console.log(" Successfully navigated to validation page");
    } catch (error) {
      console.error("❌ Error navigating to validation page:", error.message);
      throw error;
    }
  }

  async filterByCeMois() {
    console.log('📅 Filtering by "Ce mois"...');

    try {
      // Wait for and click the date dropdown
      const dateDropdown =
        "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate";
      await this.page.waitForSelector(dateDropdown, { timeout: 10000 });

      console.log("Clicking date dropdown...");
      await this.page.click(dateDropdown);

      // Select "Ce Mois" option
      await this.page.selectOption(dateDropdown, "Ce Mois");
      console.log(' Selected "Ce Mois" filter');

      // Wait for the page to reload/update after selection
      await this.page.waitForTimeout(2000);
      await this.page.waitForLoadState("networkidle");
    } catch (error) {
      console.error("❌ Error filtering by Ce mois:", error.message);
      throw error;
    }
  }

  async filterByCustomDateRange(
    startDate = "2024-11-01",
    endDate = "2025-08-31"
  ) {
    console.log(
      `📅 Filtering by custom date range: ${startDate} to ${endDate}...`
    );

    try {
      // Try to set custom dates directly in the date fields
      // Look for date input fields with different possible selectors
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
        await this.page.waitForSelector(startDateField, { timeout: 10000 });
        startField = startDateField;
        console.log(" Found start date field (main)");
      } catch {
        try {
          await this.page.waitForSelector(startDateFieldAlt, {
            timeout: 10000,
          });
          startField = startDateFieldAlt;
          console.log(" Found start date field (alternative)");
        } catch {
          console.log(" Start date field not found - using Ce Mois instead");
          throw new Error("Date fields not available");
        }
      }

      // Try to find the end date field
      try {
        await this.page.waitForSelector(endDateField, { timeout: 10000 });
        endField = endDateField;
        console.log(" Found end date field (main)");
      } catch {
        try {
          await this.page.waitForSelector(endDateFieldAlt, { timeout: 10000 });
          endField = endDateFieldAlt;
          console.log(" Found end date field (alternative)");
        } catch {
          console.log(" End date field not found - using Ce Mois instead");
          throw new Error("Date fields not available");
        }
      }

      // If we found both fields, set the dates
      if (startField && endField) {
        await this.page.fill(startField, "");
        await this.page.fill(startField, startDate);
        console.log(` Set start date: ${startDate}`);
        await this.page.waitForTimeout(500);

        await this.page.fill(endField, "");
        await this.page.fill(endField, endDate);
        console.log(` Set end date: ${endDate}`);

        // Try to trigger the filter
        await this.page.press(endField, "Enter");
        console.log(" Applied custom date range filter");

        // Wait for the page to reload/update after date selection
        await this.page.waitForTimeout(10000);
        await this.page.waitForLoadState("networkidle");
      }
    } catch (error) {
      console.log(
        " Custom date range not available, falling back to 'Ce Mois' filter"
      );
      // Fall back to "Ce Mois" if custom date range is not available
      console.log("📅 Using 'Ce Mois' filter as fallback...");
      await this.filterByCeMois();
    }
  }

  async filterIncompleteDocuments() {
    console.log(" Filtering for incomplete documents...");

    try {
      // Wait for and click the "Complet?" dropdown
      const completDropdown =
        "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet";
      await this.page.waitForSelector(completDropdown, { timeout: 10000 });

      console.log("Clicking completion status dropdown...");
      await this.page.click(completDropdown);

      // Select "False" (Non) for incomplete documents
      await this.page.selectOption(completDropdown, "False");
      console.log(" Selected incomplete documents filter");

      // Wait for the page to reload/update after selection
      await this.page.waitForTimeout(10000);
      await this.page.waitForLoadState("networkidle");
    } catch (error) {
      console.error("❌ Error filtering incomplete documents:", error.message);
      throw error;
    }
  }

  async extractDocumentList() {
    console.log("📖 Extracting document list...");

    try {
      // Wait for the document grid to be present
      const gridSelector =
        "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_RadGridDossier";
      await this.page.waitForSelector(gridSelector, { timeout: 10000 });

      // Extract all document rows with enhanced metadata
      const documentRows = await this.page.$$eval(
        `${gridSelector} tbody tr:not(.rgHeader)`,
        (rows) => {
          return rows
            .map((row, index) => {
              const cells = row.querySelectorAll("td");
              if (cells.length < 5) return null;

              // Find the Select link
              const selectLink = row.querySelector('a[href*="Select"]');

              // Extract enhanced metadata
              const rowClass = row.className || "";
              const rowStyle = window.getComputedStyle(row);
              const backgroundColor = rowStyle.backgroundColor;

              // Extract all available cell data (adjust indices based on actual table structure)
              const extractedData = {
                rowIndex: index,
                documentId: cells[0]?.textContent?.trim() || "",
                orderNumber: cells[1]?.textContent?.trim() || "",
                priority: cells[2]?.textContent?.trim() || "",
                date: cells[3]?.textContent?.trim() || "",
                patient: cells[4]?.textContent?.trim() || "",
                idp: cells[5]?.textContent?.trim() || "",
                sampleType: cells[6]?.textContent?.trim() || "",
                parameters: cells[7]?.textContent?.trim() || "",
                realized: cells[8]?.textContent?.trim() || "",
                resultDate: cells[9]?.textContent?.trim() || "",
                status: cells[10]?.textContent?.trim() || "",
                technician: cells[11]?.textContent?.trim() || "",

                // Visual indicators
                rowClass,
                backgroundColor,
                hasSelectLink: !!selectLink,
                selectHref: selectLink?.getAttribute("href") || "",

                // Extract any hidden fields or data attributes
                hiddenData: {},
              };

              // Look for hidden inputs or data attributes in the row
              const hiddenInputs = row.querySelectorAll('input[type="hidden"]');
              hiddenInputs.forEach((input) => {
                if (input.name && input.value) {
                  extractedData.hiddenData[input.name] = input.value;
                }
              });

              // Extract data attributes
              for (let attr of row.attributes) {
                if (attr.name.startsWith("data-")) {
                  extractedData.hiddenData[attr.name] = attr.value;
                }
              }

              // Priority detection based on visual cues
              if (
                backgroundColor.includes("red") ||
                rowClass.includes("urgent") ||
                rowClass.includes("priority")
              ) {
                extractedData.priorityLevel = "high";
              } else if (
                backgroundColor.includes("yellow") ||
                rowClass.includes("medium")
              ) {
                extractedData.priorityLevel = "medium";
              } else {
                extractedData.priorityLevel = "normal";
              }

              return extractedData;
            })
            .filter((doc) => doc !== null && doc.hasSelectLink);
        }
      );

      console.log(` Found ${documentRows.length} documents with Select links`);

      // Log sample document structure for debugging
      if (documentRows.length > 0) {
        console.log(
          "📋 Sample document structure:",
          JSON.stringify(documentRows[0], null, 2)
        );
      }

      return documentRows;
    } catch (error) {
      console.error("❌ Error extracting document list:", error.message);
      throw error;
    }
  }

  async clickSelectAndExtractDetails(documentInfo, retryCount = 0) {
    const maxRetries = 3;
    console.log(
      `🔍 Processing document for patient: ${documentInfo.patient} (attempt ${
        retryCount + 1
      }/${maxRetries + 1})`
    );

    try {
      // Enhanced link detection and clicking
      const selectLinkSelector = `a[href*="Select"]`;

      // Wait for links to be present and clickable
      await this.page.waitForSelector(selectLinkSelector, { timeout: 10000 });
      const selectLinks = await this.page.$$(selectLinkSelector);

      if (selectLinks[documentInfo.rowIndex]) {
        // Store current URL for navigation verification
        const currentUrl = this.page.url();
        console.log(` Current URL: ${currentUrl}`);

        // Enhanced click with multiple strategies
        try {
          // Strategy 1: Direct click
          await selectLinks[documentInfo.rowIndex].click();
          console.log(" Clicked Select link (direct)");
        } catch (clickError) {
          console.log(" Direct click failed, trying JavaScript click...");
          // Strategy 2: JavaScript click
          await this.page.evaluate((index) => {
            const links = document.querySelectorAll('a[href*="Select"]');
            if (links[index]) {
              links[index].click();
            }
          }, documentInfo.rowIndex);
          console.log(" Clicked Select link (JavaScript)");
        }

        // Enhanced loading verification
        await this.waitForPageTransition(currentUrl);

        // Verify we're on the correct page
        const newUrl = this.page.url();
        console.log(` New URL: ${newUrl}`);

        if (newUrl === currentUrl) {
          throw new Error("Page did not navigate after clicking Select link");
        }

        // Wait for analysis content with multiple strategies
        await this.waitForAnalysisContent();

        // Extract analysis details from the loaded content
        const extractionStartTime = Date.now();
        const analysisDetails = await this.extractAnalysisDetails();
        const extractionTime = Date.now() - extractionStartTime;

        console.log(` Analysis extraction took ${extractionTime}ms`);

        // Enhanced navigation back to document list
        const navigationSuccess = await this.navigateBackToDocumentList();

        return {
          documentInfo: {
            ...documentInfo,
            processingTime: extractionTime,
            navigationSuccess,
          },
          analysisDetails,
          extractionMetadata: {
            timestamp: new Date().toISOString(),
            processingTime: extractionTime,
            retryCount: retryCount,
            url: newUrl,
          },
        };
      } else {
        throw new Error(
          `Select link not found at index ${documentInfo.rowIndex}`
        );
      }
    } catch (error) {
      console.error(
        ` Error processing document (attempt ${retryCount + 1}):`,
        error.message
      );

      // Retry logic
      if (retryCount < maxRetries) {
        console.log(
          `Retrying document processing... (${retryCount + 1}/${maxRetries})`
        );

        // Wait before retry
        await this.page.waitForTimeout(2000 * (retryCount + 1));

        // Try to recover to document list
        await this.recoverToDocumentList();

        // Recursive retry
        return await this.clickSelectAndExtractDetails(
          documentInfo,
          retryCount + 1
        );
      } else {
        console.error(
          ` Failed to process document after ${maxRetries + 1} attempts`
        );
        return {
          documentInfo,
          analysisDetails: [],
          error: error.message,
          extractionMetadata: {
            timestamp: new Date().toISOString(),
            failed: true,
            retryCount: retryCount,
            error: error.message,
          },
        };
      }
    }
  }

  async waitForPageTransition(originalUrl, timeout = 15000) {
    console.log("Waiting for page transition...");

    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const currentUrl = this.page.url();

      if (currentUrl !== originalUrl) {
        console.log(" Page transition detected");
        await this.page.waitForLoadState("networkidle", { timeout: 10000 });
        return true;
      }

      await this.page.waitForTimeout(500);
    }

    throw new Error("Page transition timeout");
  }

  async waitForAnalysisContent(timeout = 15000) {
    console.log("⏳ Waiting for analysis content to load...");

    const possibleSelectors = [
      '[id*="Grid"]',
      'table[class*="RadGrid"]',
      ".rgMasterTable",
      '[id*="Analysis"]',
      '[id*="Result"]',
      '[id*="Parametre"]',
      '[id*="Parameter"]',
    ];

    for (const selector of possibleSelectors) {
      try {
        await this.page.waitForSelector(selector, { timeout: 5000 });
        console.log(` Found analysis content: ${selector}`);
        return true;
      } catch (e) {
        console.log(` Analysis selector ${selector} not found, trying next...`);
      }
    }

    // If no specific selectors found, wait for general content
    console.log(
      " Specific analysis selectors not found, waiting for general content..."
    );
    await this.page.waitForTimeout(3000);
    return false;
  }

  async navigateBackToDocumentList() {
    console.log(" Navigating back to document list...");

    try {
      // Strategy 1: Look for back button
      const backButtonSelectors = [
        'input[value*="Retour"]',
        'input[value*="Back"]',
        'a[href*="back"]',
        ".back-button",
        'button[class*="back"]',
        '[onclick*="back"]',
      ];

      for (const selector of backButtonSelectors) {
        try {
          const backButton = await this.page.$(selector);
          if (backButton) {
            await backButton.click();
            console.log(` Clicked back button: ${selector}`);
            await this.page.waitForTimeout(2000);
            await this.page.waitForLoadState("networkidle");
            return true;
          }
        } catch (e) {
          console.log(` Back button ${selector} not working, trying next...`);
        }
      }

      // Strategy 2: Browser back navigation
      console.log(" Using browser back navigation...");
      await this.page.goBack({ waitUntil: "networkidle" });
      await this.page.waitForTimeout(2000);
      return true;
    } catch (error) {
      console.error(" Error navigating back:", error.message);
      return false;
    }
  }

  async recoverToDocumentList() {
    console.log("🔧 Attempting to recover to document list...");

    try {
      // Strategy 1: Try back navigation first
      await this.navigateBackToDocumentList();

      // Strategy 2: Check if we're already on the right page
      const currentUrl = this.page.url();
      if (currentUrl.includes("Validation_speed.aspx")) {
        console.log(" Already on validation page");
        return true;
      }

      // Strategy 3: Navigate to validation page directly
      console.log(" Navigating directly to validation page...");
      await this.navigateToValidationPage();

      // Strategy 4: Reapply filters
      console.log(" Reapplying filters...");
      await this.filterByCeMois();
      await this.filterIncompleteDocuments();

      return true;
    } catch (error) {
      console.error(" Recovery failed:", error.message);
      return false;
    }
  }

  async extractAnalysisDetails() {
    console.log(" Extracting comprehensive analysis details...");

    try {
      // Wait for analysis content to be present with multiple strategies
      await this.page.waitForTimeout(3000);

      // Wait for various possible analysis containers
      const possibleSelectors = [
        '[id*="Grid"]',
        'table[class*="RadGrid"]',
        ".rgMasterTable",
        '[id*="Analysis"]',
        '[id*="Result"]',
      ];

      let analysisContainer = null;
      for (const selector of possibleSelectors) {
        try {
          await this.page.waitForSelector(selector, { timeout: 5000 });
          analysisContainer = selector;
          console.log(` Found analysis container: ${selector}`);
          break;
        } catch (e) {
          console.log(` Container ${selector} not found, trying next...`);
        }
      }

      // Extract comprehensive analysis information
      const analysisData = await this.page.evaluate(() => {
        const results = [];

        // Enhanced analysis extraction function
        function extractAnalysisFromRow(row, context = "grid") {
          const cells = row.querySelectorAll("td, th");
          if (cells.length < 2) return null;

          const rowStyle = window.getComputedStyle(row);
          const rowClass = row.className || "";

          // Extract comprehensive data with flexible cell mapping
          const analysisItem = {
            // Core analysis data
            analysisName: cells[0]?.textContent?.trim() || "",
            value: cells[1]?.textContent?.trim() || "",
            range: cells[2]?.textContent?.trim() || "",
            units: cells[3]?.textContent?.trim() || "",
            method: cells[4]?.textContent?.trim() || "",
            referenceRange: cells[5]?.textContent?.trim() || "",

            // Additional metadata from extra columns
            qualityFlag: cells[6]?.textContent?.trim() || "",
            validationStatus: cells[7]?.textContent?.trim() || "",
            technician: cells[8]?.textContent?.trim() || "",
            equipment: cells[9]?.textContent?.trim() || "",
            comments: cells[10]?.textContent?.trim() || "",
            timestamp: cells[11]?.textContent?.trim() || "",

            // Visual and status indicators
            backgroundColor: rowStyle.backgroundColor,
            textColor: rowStyle.color,
            rowClass: rowClass,
            context: context,

            // Critical value indicators
            isCritical: false,
            isDeltaCheck: false,
            isOutOfRange: false,

            // Quality control
            qcFlags: [],
            validationErrors: [],

            // Links and references
            hasDetailsLink: !!row.querySelector('a[href*="detail"]'),
            hasEditLink: !!row.querySelector('a[href*="edit"]'),

            // Hidden data
            hiddenData: {},
          };

          // Extract hidden inputs and data attributes
          const hiddenInputs = row.querySelectorAll('input[type="hidden"]');
          hiddenInputs.forEach((input) => {
            if (input.name && input.value) {
              analysisItem.hiddenData[input.name] = input.value;
            }
          });

          // Extract data attributes
          for (let attr of row.attributes) {
            if (attr.name.startsWith("data-")) {
              analysisItem.hiddenData[attr.name] = attr.value;
            }
          }

          // Enhanced status determination
          let status = "neutral";
          const bgColor = analysisItem.backgroundColor.toLowerCase();

          if (bgColor.includes("rgb")) {
            const rgbMatch = bgColor.match(
              /rgb\\((\\d+),\\s*(\\d+),\\s*(\\d+)\\)/
            );
            if (rgbMatch) {
              const [, r, g, b] = rgbMatch.map(Number);
              if (g > r && g > b && g > 150) {
                status = "normal";
                analysisItem.isOutOfRange = false;
              } else if (r > g && r > b && r > 150) {
                status = "abnormal_high";
                analysisItem.isOutOfRange = true;
                analysisItem.isCritical = r > 200;
              } else if (b > r && b > g && b > 150) {
                status = "abnormal_low";
                analysisItem.isOutOfRange = true;
                analysisItem.isCritical = b > 200;
              } else if (r > 200 && g > 200 && b < 100) {
                status = "warning";
              }
            }
          }

          // Additional status indicators
          if (bgColor.includes("green") || rowClass.includes("normal")) {
            status = "normal";
          } else if (
            bgColor.includes("red") ||
            rowClass.includes("critical") ||
            row.querySelector('img[src*="rouge"], img[src*="critical"]')
          ) {
            status = "critical";
            analysisItem.isCritical = true;
          } else if (
            bgColor.includes("yellow") ||
            rowClass.includes("warning")
          ) {
            status = "warning";
          }

          analysisItem.status = status;

          // Extract quality flags from various indicators
          const flagElements = row.querySelectorAll(
            'img[src*="flag"], .flag, [class*="flag"]'
          );
          flagElements.forEach((flag) => {
            const flagType =
              flag.getAttribute("title") ||
              flag.getAttribute("alt") ||
              flag.className;
            if (flagType) {
              analysisItem.qcFlags.push(flagType);
            }
          });

          // Look for delta check indicators
          if (
            row.querySelector('[class*="delta"], img[src*="delta"]') ||
            analysisItem.comments.toLowerCase().includes("delta")
          ) {
            analysisItem.isDeltaCheck = true;
          }

          // Extract numerical ranges for comparison
          if (analysisItem.range && analysisItem.value) {
            const numericValue = parseFloat(
              analysisItem.value.replace(/[^\\d.-]/g, "")
            );
            if (!isNaN(numericValue)) {
              const rangeMatch = analysisItem.range.match(
                /(\\d+\\.?\\d*)\\s*-\\s*(\\d+\\.?\\d*)/
              );
              if (rangeMatch) {
                const [, min, max] = rangeMatch.map(parseFloat);
                analysisItem.numericValue = numericValue;
                analysisItem.rangeMin = min;
                analysisItem.rangeMax = max;
                analysisItem.isOutOfRange =
                  numericValue < min || numericValue > max;
              }
            }
          }

          return analysisItem;
        }

        // Main extraction logic for different container types

        // 1. Extract from analysis grids/tables
        const analysisGrids = document.querySelectorAll(
          '[id*="Grid"], table[class*="RadGrid"], .rgMasterTable, [id*="Analysis"], [id*="Result"]'
        );

        analysisGrids.forEach((grid, gridIndex) => {
          const rows = grid.querySelectorAll("tr:not(.rgHeader):not(.rgPager)");

          rows.forEach((row, rowIndex) => {
            const analysisItem = extractAnalysisFromRow(
              row,
              `grid_${gridIndex}`
            );
            if (
              analysisItem &&
              (analysisItem.analysisName || analysisItem.value)
            ) {
              analysisItem.gridIndex = gridIndex;
              analysisItem.rowIndex = rowIndex;
              results.push(analysisItem);
            }
          });
        });

        // 2. Extract from alternative parameter structures
        const parameterContainers = document.querySelectorAll(
          '[id*="Parametre"], [id*="Parameter"], .parameter, [class*="analysis"]'
        );

        parameterContainers.forEach((container, containerIndex) => {
          const parent = container.closest("tr, div, li");
          if (parent) {
            const analysisItem = {
              analysisName: container.textContent?.trim() || "",
              value:
                parent
                  .querySelector('[id*="Value"], [id*="Valeur"], .value')
                  ?.textContent?.trim() || "",
              range:
                parent
                  .querySelector('[id*="Range"], [id*="Norme"], .range')
                  ?.textContent?.trim() || "",
              units:
                parent
                  .querySelector('[id*="Unit"], .unit')
                  ?.textContent?.trim() || "",
              method:
                parent
                  .querySelector('[id*="Method"], .method')
                  ?.textContent?.trim() || "",
              comments:
                parent
                  .querySelector('[id*="Comment"], .comment')
                  ?.textContent?.trim() || "",
              backgroundColor: window.getComputedStyle(parent).backgroundColor,
              textColor: window.getComputedStyle(parent).color,
              context: `parameter_${containerIndex}`,
              status: "neutral",
              hiddenData: {},
            };

            if (analysisItem.analysisName) {
              results.push(analysisItem);
            }
          }
        });

        // 3. Extract document-level metadata
        const documentMetadata = {
          sampleInfo: {
            sampleId:
              document
                .querySelector('[id*="Sample"], [id*="Echantillon"]')
                ?.textContent?.trim() || "",
            collectionDate:
              document
                .querySelector('[id*="Collection"], [id*="Prelevement"]')
                ?.textContent?.trim() || "",
            receivedDate:
              document
                .querySelector('[id*="Received"], [id*="Recu"]')
                ?.textContent?.trim() || "",
            sampleType:
              document.querySelector('[id*="Type"]')?.textContent?.trim() || "",
          },
          qualityControl: {
            validated: !!document.querySelector(
              '[class*="validated"], [id*="validated"]'
            ),
            validator:
              document
                .querySelector('[id*="Validator"], [id*="Validateur"]')
                ?.textContent?.trim() || "",
            validationDate:
              document
                .querySelector('[id*="ValidationDate"]')
                ?.textContent?.trim() || "",
          },
          equipment: {
            analyzer:
              document
                .querySelector('[id*="Analyzer"], [id*="Analyseur"]')
                ?.textContent?.trim() || "",
            method:
              document
                .querySelector('[id*="MethodGlobal"]')
                ?.textContent?.trim() || "",
          },
        };

        // Add document metadata to first result or as separate entry
        if (results.length > 0) {
          results[0].documentMetadata = documentMetadata;
        } else {
          results.push({
            analysisName: "Document Metadata",
            documentMetadata: documentMetadata,
            context: "metadata",
          });
        }

        return results.filter(
          (item) => item.analysisName || item.value || item.documentMetadata
        );
      });

      console.log(
        ` Extracted ${analysisData.length} comprehensive analysis items`
      );

      // Log sample analysis structure for debugging
      if (analysisData.length > 0) {
        console.log(
          "🧪 Sample analysis structure:",
          JSON.stringify(analysisData[0], null, 2)
        );
      }

      return analysisData;
    } catch (error) {
      console.error("❌ Error extracting analysis details:", error.message);
      return [];
    }
  }

  async processAllDocuments(
    useCustomDateRange = false,
    startDate = "2024-11-01",
    endDate = "2025-08-31"
  ) {
    console.log(" Starting enhanced document processing workflow...");

    const processingStats = {
      startTime: Date.now(),
      totalDocuments: 0,
      processedSuccessfully: 0,
      processingErrors: 0,
      skippedDocuments: 0,
      averageProcessingTime: 0,
      errors: [],
    };

    try {
      // Step 1: Apply date filter (either "Ce mois" or custom range)
      if (useCustomDateRange) {
        await this.filterByCustomDateRange(startDate, endDate);
      } else {
        await this.filterByCeMois();
      }

      // Step 2: Filter for incomplete documents
      await this.filterIncompleteDocuments();

      // Step 3: Get list of documents
      const documents = await this.extractDocumentList();

      if (documents.length === 0) {
        console.log("ℹ  No incomplete documents found for this month");
        return;
      }

      console.log(` Processing ${documents.length} incomplete documents...`);
      // Step 4: Process each document
      for (let i = 0; i < documents.length; i++) {
        const document = documents[i];
        console.log(`\\n Processing document ${i + 1}/${documents.length}`);

        const extractedData = await this.clickSelectAndExtractDetails(document);

        if (extractedData) {
          this.extractedData.push(extractedData);
          console.log(
            ` Successfully processed document for ${document.patient}`
          );
        } else {
          console.log(`  Failed to process document for ${document.patient}`);
        }

        // Wait between documents to avoid overwhelming the server
        await this.page.waitForTimeout(2000);

        // Navigate back to the main list if needed
        try {
          const backButton = await this.page.$(
            'input[value*="Retour"], a[href*="back"], .back-button'
          );
          if (backButton) {
            await backButton.click();
            await this.page.waitForTimeout(2000);
          }
        } catch (e) {
          // If no back button, refresh to get back to the list
          await this.page.reload({ waitUntil: "networkidle" });
          await this.filterByCeMois();
          await this.filterIncompleteDocuments();
        }
      }
    } catch (error) {
      console.error(" Error in document processing workflow:", error.message);
      throw error;
    }
  }

  async saveResults() {
    console.log("💾 Saving extraction results...");

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `elis_extraction_${timestamp}.json`;

    const results = {
      extractionDate: new Date().toISOString(),
      totalDocuments: this.extractedData.length,
      data: this.extractedData,
    };

    fs.writeFileSync(filename, JSON.stringify(results, null, 2), "utf8");
    console.log(` Results saved to ${filename}`);

    // Also create a CSV summary
    const csvFilename = `elis_summary_${timestamp}.csv`;
    this.createCSVSummary(csvFilename);
  }

  createCSVSummary(filename) {
    console.log("Creating comprehensive CSV summary...");

    const csvHeader =
      [
        "Patient",
        "Date",
        "IDP",
        "Document ID",
        "Priority Level",
        "Sample Type",
        "Parameters",
        "Realized",
        "Result Date",
        "Status",
        "Technician",
        "Analysis Name",
        "Value",
        "Range",
        "Units",
        "Method",
        "Reference Range",
        "Quality Flag",
        "Validation Status",
        "Equipment",
        "Comments",
        "Timestamp",
        "Background Color",
        "Analysis Status",
        "Is Critical",
        "Is Out of Range",
        "Is Delta Check",
        "QC Flags",
        "Processing Time",
        "Extraction Timestamp",
        "Context",
      ].join(",") + "\\n";

    let csvContent = csvHeader;

    this.extractedData.forEach((item) => {
      const doc = item.documentInfo;
      const metadata = item.extractionMetadata || {};

      if (item.analysisDetails && item.analysisDetails.length > 0) {
        item.analysisDetails.forEach((analysis) => {
          const row = [
            `"${this.escapeCsvValue(doc.patient || "")}"`,
            `"${this.escapeCsvValue(doc.date || "")}"`,
            `"${this.escapeCsvValue(doc.idp || "")}"`,
            `"${this.escapeCsvValue(doc.documentId || "")}"`,
            `"${this.escapeCsvValue(doc.priorityLevel || "")}"`,
            `"${this.escapeCsvValue(doc.sampleType || "")}"`,
            `"${this.escapeCsvValue(doc.parameters || "")}"`,
            `"${this.escapeCsvValue(doc.realized || "")}"`,
            `"${this.escapeCsvValue(doc.resultDate || "")}"`,
            `"${this.escapeCsvValue(doc.status || "")}"`,
            `"${this.escapeCsvValue(doc.technician || "")}"`,
            `"${this.escapeCsvValue(analysis.analysisName || "")}"`,
            `"${this.escapeCsvValue(analysis.value || "")}"`,
            `"${this.escapeCsvValue(analysis.range || "")}"`,
            `"${this.escapeCsvValue(analysis.units || "")}"`,
            `"${this.escapeCsvValue(analysis.method || "")}"`,
            `"${this.escapeCsvValue(analysis.referenceRange || "")}"`,
            `"${this.escapeCsvValue(analysis.qualityFlag || "")}"`,
            `"${this.escapeCsvValue(analysis.validationStatus || "")}"`,
            `"${this.escapeCsvValue(analysis.equipment || "")}"`,
            `"${this.escapeCsvValue(analysis.comments || "")}"`,
            `"${this.escapeCsvValue(analysis.timestamp || "")}"`,
            `"${this.escapeCsvValue(analysis.backgroundColor || "")}"`,
            `"${this.escapeCsvValue(analysis.status || "")}"`,
            `"${analysis.isCritical ? "Yes" : "No"}"`,
            `"${analysis.isOutOfRange ? "Yes" : "No"}"`,
            `"${analysis.isDeltaCheck ? "Yes" : "No"}"`,
            `"${this.escapeCsvValue((analysis.qcFlags || []).join("; "))}"`,
            `"${doc.processingTime || metadata.processingTime || ""}"`,
            `"${this.escapeCsvValue(metadata.timestamp || "")}"`,
            `"${this.escapeCsvValue(analysis.context || "")}"`,
          ].join(",");

          csvContent += row + "\\n";
        });
      } else {
        // Document without analysis data
        const row = [
          `"${this.escapeCsvValue(doc.patient || "")}"`,
          `"${this.escapeCsvValue(doc.date || "")}"`,
          `"${this.escapeCsvValue(doc.idp || "")}"`,
          `"${this.escapeCsvValue(doc.documentId || "")}"`,
          `"${this.escapeCsvValue(doc.priorityLevel || "")}"`,
          `"${this.escapeCsvValue(doc.sampleType || "")}"`,
          `"${this.escapeCsvValue(doc.parameters || "")}"`,
          `"${this.escapeCsvValue(doc.realized || "")}"`,
          `"${this.escapeCsvValue(doc.resultDate || "")}"`,
          `"${this.escapeCsvValue(doc.status || "")}"`,
          `"${this.escapeCsvValue(doc.technician || "")}"`,
          `"No analysis data"`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `""`,
          `"No"`,
          `"No"`,
          `"No"`,
          `""`,
          `"${doc.processingTime || metadata.processingTime || ""}"`,
          `"${this.escapeCsvValue(metadata.timestamp || "")}"`,
          `"no_analysis"`,
        ].join(",");

        csvContent += row + "\\n";
      }
    });

    fs.writeFileSync(filename, csvContent, "utf8");
    console.log(` Comprehensive CSV summary saved to ${filename}`);

    // Also create a simplified summary
    this.createSimplifiedCSV(filename.replace(".csv", "_simple.csv"));
  }

  escapeCsvValue(value) {
    if (typeof value !== "string") {
      value = String(value || "");
    }
    // Escape quotes by doubling them and handle newlines
    return value.replace(/"/g, '""').replace(/\\n/g, " ").replace(/\\r/g, " ");
  }

  createSimplifiedCSV(filename) {
    console.log(" Creating simplified CSV summary...");

    const csvHeader =
      "Patient,Date,IDP,Analysis Name,Value,Range,Status,Is Critical,Processing Time\\n";
    let csvContent = csvHeader;

    this.extractedData.forEach((item) => {
      const doc = item.documentInfo;
      const metadata = item.extractionMetadata || {};

      if (item.analysisDetails && item.analysisDetails.length > 0) {
        item.analysisDetails.forEach((analysis) => {
          if (analysis.analysisName && analysis.value) {
            // Only include rows with meaningful data
            csvContent += `"${this.escapeCsvValue(
              doc.patient
            )}","${this.escapeCsvValue(doc.date)}","${this.escapeCsvValue(
              doc.idp
            )}","${this.escapeCsvValue(
              analysis.analysisName
            )}","${this.escapeCsvValue(analysis.value)}","${this.escapeCsvValue(
              analysis.range
            )}","${this.escapeCsvValue(analysis.status)}","${
              analysis.isCritical ? "Yes" : "No"
            }","${doc.processingTime || metadata.processingTime || ""}"\\n`;
          }
        });
      }
    });

    fs.writeFileSync(filename, csvContent, "utf8");
    console.log(` Simplified CSV summary saved to ${filename}`);
  }

  async cleanup() {
    console.log("🧹 Cleaning up...");
    if (this.browser) {
      await this.browser.close();
    }
  }

  async run(
    useCustomDateRange = false,
    startDate = "2024-11-01",
    endDate = "2025-08-31"
  ) {
    try {
      await this.initialize();

      // Step 1: Set session cookies for authentication
      await this.setSessionCookies();

      // Step 2: Navigate to validation page
      await this.navigateToValidationPage();

      // Step 3: Process documents with chosen date filter
      await this.processAllDocuments(useCustomDateRange, startDate, endDate);
      await this.saveResults();

      console.log("\\nExtraction completed successfully!");
      console.log(`Total documents processed: ${this.extractedData.length}`);

      if (useCustomDateRange) {
        console.log(` Date range used: ${startDate} to ${endDate}`);
      } else {
        console.log(` Date filter used: Ce mois`);
      }
    } catch (error) {
      console.error(" Fatal error:", error.message);
      throw error;
    } finally {
      await this.cleanup();
    }
  }
}

// Usage examples
async function main() {
  const extractor = new ElisDocumentExtractor();

  try {
    // Option 1: Use "Ce mois" filter (default)
    console.log(" Starting extraction with 'Ce mois' filter...");
    await extractor.run();

    // Option 2: Use custom date range (Nov 1, 2024 to Aug 31, 2025)
    // Uncomment the line below to use custom date range instead:
    // await extractor.run(true, "2024-11-01", "2025-08-31");
  } catch (error) {
    console.error("Script failed:", error);
    process.exit(1);
  }
}

// Alternative function for custom date range extraction
async function extractWithCustomDateRange() {
  const extractor = new ElisDocumentExtractor();

  try {
    console.log(
      " Starting extraction with custom date range (Nov 1, 2024 - Aug 31, 2025)..."
    );
    await extractor.run(true, "2024-11-01", "2025-08-31");
  } catch (error) {
    console.error("Script failed:", error);
    process.exit(1);
  }
}

// Export the class for use in other scripts
module.exports = ElisDocumentExtractor;

// Run the script if called directly
if (require.main === module) {
  main();
}
