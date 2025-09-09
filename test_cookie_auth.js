const { chromium } = require("playwright");

/**
 * Test script to verify cookie-based authentication
 * This script will test cookie authentication and access to the validation page
 */

async function testCookieAuth() {
  console.log(" Testing Cookie-Based Authentication...");

  const browser = await chromium.launch({
    headless: false, // Keep visible to see what's happening
    slowMo: 1000,
  });

  const page = await browser.newPage();

  try {
    // Step 1: Set session cookies
    console.log("🍪 Setting session cookies...");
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

    console.log(" Session cookies set successfully");

    // Step 2: Test access to validation page
    console.log(" Testing access to validation page...");
    const validationUrl =
      "http://khouritipaza.ddns.net/eLIS/Validation_speed.aspx";
    await page.goto(validationUrl, { waitUntil: "networkidle" });

    const currentUrl = page.url();
    console.log(`Current URL: ${currentUrl}`);

    // Step 3: Check if we're authenticated (not redirected to login)
    if (currentUrl.includes("Login.aspx")) {
      console.log("❌ Authentication failed - redirected to login page");
      console.log("This might mean the session cookies have expired");
    } else if (currentUrl.includes("Validation_speed.aspx")) {
      console.log(" Authentication successful! Accessed validation page");

      // Step 4: Check for key page elements
      console.log("🔍 Checking for key page elements...");

      try {
        // Check for date dropdown
        await page.waitForSelector(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate",
          { timeout: 5000 }
        );
        console.log(" Date dropdown found");

        // Get the available options
        const dateOptions = await page.$$eval(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate option",
          (options) =>
            options.map((option) => ({
              value: option.value,
              text: option.textContent.trim(),
            }))
        );
        console.log(" Date filter options:", dateOptions);
      } catch (e) {
        console.log("  Date dropdown not found");
      }

      try {
        // Check for completion dropdown
        await page.waitForSelector(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet",
          { timeout: 5000 }
        );
        console.log(" Completion dropdown found");

        // Get the available options
        const completOptions = await page.$$eval(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet option",
          (options) =>
            options.map((option) => ({
              value: option.value,
              text: option.textContent.trim(),
            }))
        );
        console.log(" Completion filter options:", completOptions);
      } catch (e) {
        console.log("  Completion dropdown not found");
      }

      try {
        // Check for document grid
        await page.waitForSelector(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_RadGridDossier",
          { timeout: 5000 }
        );
        console.log(" Document grid found");

        // Count existing documents
        const documentRows = await page.$$eval(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_RadGridDossier tbody tr:not(.rgHeader)",
          (rows) => rows.length
        );
        console.log(` Found ${documentRows} document rows currently displayed`);
      } catch (e) {
        console.log("  Document grid not found");
      }

      // Step 5: Test filter functionality
      console.log("\n Testing filter functionality...");

      try {
        // Test 1: "Ce Mois" filter
        console.log("\n Testing 'Ce Mois' filter...");
        await page.selectOption(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate",
          "Ce Mois"
        );
        console.log(" Successfully set 'Ce Mois' filter");
        await page.waitForTimeout(2000);

        // Test setting incomplete documents filter
        await page.selectOption(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet",
          "False"
        );
        console.log(" Successfully set 'Non completer' filter");
        await page.waitForTimeout(3000);

        // Check for Select buttons after filtering
        let selectButtons = await page.$$('a[href*="Select"]');
        console.log(
          ` Found ${selectButtons.length} Select buttons with 'Ce Mois' filter`
        );

        // Test 2: Custom date range filter
        console.log(
          "\n Testing custom date range filter (Nov 1, 2024 - Aug 31, 2025)..."
        );

        // Select "Période" option to enable custom date range
        await page.selectOption(
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate",
          "Période"
        );
        console.log(' Selected "Période" option');
        await page.waitForTimeout(1000);

        // Set start date
        const startDateField =
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_TextBox_Date_A_dateInput";
        const endDateField =
          "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_TextBox_Date_B_dateInput";

        try {
          await page.waitForSelector(startDateField, { timeout: 5000 });
          await page.fill(startDateField, "");
          await page.fill(startDateField, "2024-11-01");
          console.log(" Set start date: 2024-11-01");
          await page.waitForTimeout(500);

          await page.waitForSelector(endDateField, { timeout: 5000 });
          await page.fill(endDateField, "");
          await page.fill(endDateField, "2025-08-31");
          console.log(" Set end date: 2025-08-31");

          // Apply the filter
          await page.press(endDateField, "Enter");
          console.log(" Applied custom date range filter");
          await page.waitForTimeout(3000);

          // Keep incomplete documents filter
          await page.selectOption(
            "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet",
            "False"
          );
          await page.waitForTimeout(2000);

          // Check for Select buttons after custom date filtering
          selectButtons = await page.$$('a[href*="Select"]');
          console.log(
            ` Found ${selectButtons.length} Select buttons with custom date range`
          );

          if (selectButtons.length > 0) {
            console.log(
              " Page is ready for document extraction with both filters!"
            );
          } else {
            console.log(
              "  No incomplete documents found in the specified date range"
            );
          }
        } catch (dateError) {
          console.log("  Date input fields not found or not accessible");
          console.log(
            "This might be normal if 'Période' option doesn't enable date inputs"
          );
        }
      } catch (error) {
        console.log("  Error testing filters:", error.message);
      }
    } else {
      console.log(" Unexpected redirect:", currentUrl);
    }

    // Step 6: Wait for manual inspection
    console.log("\n Waiting 10 seconds for manual inspection...");
    await page.waitForTimeout(10000);
  } catch (error) {
    console.error(" Test failed:", error.message);
  } finally {
    await browser.close();
    console.log(" Test completed!");
  }
}

// Run the test
if (require.main === module) {
  testCookieAuth().catch(console.error);
}

module.exports = testCookieAuth;
