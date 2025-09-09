const { chromium } = require("playwright");

/**
 * Test script to verify login functionality
 * This script will only test the login process without doing extraction
 */

async function testLogin() {
  console.log("🧪 Testing ELIS Login Process...");

  const browser = await chromium.launch({
    headless: false, // Keep visible to see what's happening
    slowMo: 1000,
  });

  const page = await browser.newPage();

  try {
    // Step 1: Navigate to login page
    console.log("📱 Navigating to login page...");
    const loginUrl = "http://khouritipaza.ddns.net/eLIS/Login.aspx";
    await page.goto(loginUrl, { waitUntil: "networkidle" });

    // Step 2: Wait for login form to be ready
    console.log("⏳ Waiting for login form...");
    await page.waitForSelector("#ctl00_ContentPlaceHolder1_txtusername", {
      timeout: 10000,
    });
    await page.waitForSelector("#ctl00_ContentPlaceHolder1_txtpwd", {
      timeout: 10000,
    });
    await page.waitForSelector("#ctl00_ContentPlaceHolder1_btnLogin", {
      timeout: 10000,
    });

    console.log("Login form is ready");

    // Step 3: Fill credentials
    console.log("🔑 Filling credentials...");
    await page.fill("#ctl00_ContentPlaceHolder1_txtusername", "");
    await page.fill("#ctl00_ContentPlaceHolder1_txtusername", "ILYES");
    console.log("Username entered: ILYES");

    await page.fill("#ctl00_ContentPlaceHolder1_txtpwd", "");
    await page.fill("#ctl00_ContentPlaceHolder1_txtpwd", "ILYES*123");
    console.log("Password entered");

    // Step 4: Submit login
    console.log("🚀 Submitting login...");
    await page.click("#ctl00_ContentPlaceHolder1_btnLogin");

    // Step 5: Wait for response
    console.log("⏳ Waiting for login response...");
    await page.waitForTimeout(5000);
    await page.waitForLoadState("networkidle");

    // Step 6: Check login result
    const currentUrl = page.url();
    console.log(`Current URL after login: ${currentUrl}`);

    if (currentUrl.includes("Login.aspx")) {
      console.log(" Login failed - still on login page");

      // Check for error messages
      try {
        const errorElements = await page.$$eval(
          ".alert, .error, [class*='error'], [class*='alert']",
          (elements) => elements.map((el) => el.textContent.trim())
        );
        if (errorElements.length > 0) {
          console.log("Error messages found:", errorElements);
        }
      } catch (e) {
        console.log("No error messages found on page");
      }
    } else {
      console.log("Login successful!");
      console.log(`Redirected to: ${currentUrl}`);

      // Step 7: Try to navigate to validation page
      try {
        console.log("📋 Testing navigation to validation page...");
        const validationUrl =
          "http://khouritipaza.ddns.net/eLIS/Validation.aspx";
        await page.goto(validationUrl, { waitUntil: "networkidle" });

        const validationPageUrl = page.url();
        console.log(`Validation page URL: ${validationPageUrl}`);

        if (validationPageUrl.includes("Validation.aspx")) {
          console.log("Successfully accessed validation page!");

          // Look for key elements that should be present
          try {
            await page.waitForSelector(
              "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate",
              { timeout: 5000 }
            );
            console.log("Date dropdown found");
          } catch (e) {
            console.log(" Date dropdown not found");
          }

          try {
            await page.waitForSelector(
              "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet",
              { timeout: 5000 }
            );
            console.log("Completion dropdown found");
          } catch (e) {
            console.log(" Completion dropdown not found");
          }

          try {
            await page.waitForSelector(
              "#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_RadGridDossier",
              { timeout: 5000 }
            );
            console.log("Document grid found");
          } catch (e) {
            console.log(" Document grid not found");
          }
        } else {
          console.log(" Could not access validation page");
        }
      } catch (error) {
        console.error(" Error accessing validation page:", error.message);
      }
    }

    // Step 8: Wait a bit for manual inspection
    console.log("⏳ Waiting 10 seconds for manual inspection...");
    await page.waitForTimeout(10000);
  } catch (error) {
    console.error("💥 Test failed:", error.message);
  } finally {
    await browser.close();
    console.log("🎉 Test completed!");
  }
}

// Run the test
if (require.main === module) {
  testLogin().catch(console.error);
}

module.exports = testLogin;
