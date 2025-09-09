# ELIS Document Extraction Script

This Playwright automation script extracts analysis data from ELIS .NEXT software documents, specifically targeting incomplete documents from the current month.

## 📋 System Overview

This is a comprehensive **automated document scraping system** built with Playwright that extracts medical laboratory analysis data from the ELIS web application. The system processes documents by clicking "Select" links and extracting detailed analysis information including test results, quality control data, and metadata.

### 🎯 Core Functionality

#### **1. Authentication & Setup**

- Launches Chromium browser with predefined session cookies
- Authenticates using `.ASPXAUTH` and `ASP.NET_SessionId` cookies
- Navigates to the ELIS validation page (`Validation_speed.aspx`)

#### **2. Document Filtering & Discovery**

- Applies date filters (either "Ce mois" or custom date ranges)
- Filters for incomplete documents only using completion status dropdown
- Extracts comprehensive list of all documents matching criteria

#### **3. Document Processing Workflow**

For each document found, the system:

- **Clicks the "Select" link** to open document details
- **Extracts comprehensive analysis data** including test names, values, ranges, and quality indicators
- **Captures metadata** such as equipment info, technician data, and timestamps
- **Navigates back** to the document list with error recovery
- **Continues to next document** with robust retry mechanisms

#### **4. Advanced Data Extraction**

**Document-level data:**

- Patient information, dates, IDP numbers
- Document IDs, priority levels, sample types
- Processing metadata and visual status indicators

**Analysis-level data (per test):**

- Test names, results, reference ranges, units
- Methods, equipment used, technician information
- Quality flags, validation status, critical indicators
- Background color analysis for status determination
- Comments, timestamps, and processing metadata

#### **5. Export & Reporting**

- **JSON export**: Complete raw data with extraction metadata
- **Comprehensive CSV**: 30+ columns with all extracted fields
- **Simplified CSV**: Essential data for quick analysis
- **Processing statistics**: Success rates, timing metrics, error logs

### 🏗 System Architecture

```
ElisDocumentExtractor Class
├── Authentication (cookies, session setup)
├── Navigation (page routing, URL handling)
├── Filtering (date ranges, document status)
├── Document Discovery (list extraction with metadata)
├── Document Processing (click select, extract comprehensive data)
├── Analysis Extraction (20+ parameters per test)
├── Error Recovery (retry logic, navigation fallbacks)
├── Data Export (JSON, comprehensive CSV, simplified CSV)
└── Statistics & Logging (real-time progress, performance metrics)
```

### ⚙ Key Processing Methods

- **`run()`**: Main execution orchestrator
- **`processAllDocuments()`**: Manages the entire document processing workflow
- **`extractDocumentList()`**: Discovers and catalogs all matching documents
- **`clickSelectAndExtractDetails()`**: Processes individual documents with retry logic
- **`extractAnalysisDetails()`**: Extracts comprehensive analysis data (20+ fields per test)
- **`navigateBackToDocumentList()`**: Handles navigation between document views
- **`recoverToDocumentList()`**: Advanced error recovery mechanisms

### 🎯 Use Cases

This system is designed for:

- **Laboratory data extraction** from ELIS systems at scale
- **Quality control monitoring** of incomplete laboratory analyses
- **Batch processing** of medical laboratory documents
- **Data migration** or backup from legacy laboratory systems
- **Compliance reporting** with detailed audit trails and statistics

### 🚀 Processing Output

The system produces comprehensive data exports:

1. **Raw JSON file**: Complete extracted data with processing metadata
2. **Detailed CSV**: All 30+ fields for comprehensive laboratory analysis
3. **Simple CSV**: Key fields for quick review and reporting
4. **Processing report**: Success statistics, error logs, performance metrics

**Example workflow**: Process 100 incomplete lab documents → Extract 2000+ individual test results → Generate comprehensive reports with quality indicators, processing statistics, and detailed error tracking.

## Features

- ✅ **Authentication**: Cookie-based session authentication
- ✅ **Flexible Date Filtering**:
  - "Ce mois" (This month) filter
  - Custom date range (Nov 1, 2024 - Aug 31, 2025)
- ✅ **Status Filtering**: Filters for "non completer" (incomplete) documents
- ✅ **Document Processing**: Reads all document information from the main grid
- ✅ **Analysis Extraction**: Clicks "Select" buttons and extracts detailed analysis data
- ✅ **Color Detection**: Detects background colors (green, red, neutral) for result status
- ✅ **Data Export**: Saves results in JSON and CSV formats
- ✅ **Error Handling**: Robust error handling and logging

## Extracted Data

For each document, the script extracts:

### Document Information

- Date
- Patient name
- IDP (Patient ID)
- Number of parameters
- Number realized
- Result date

### Analysis Details

- Analysis name
- Range/Norm values
- Actual values
- Background color status (green/red/neutral)
- Raw background color values

## Setup

1. **Install Node.js** (version 16 or higher)

2. **Install dependencies**:

   ```bash
   npm install
   npm run install-playwright
   ```

3. **Test the authentication**: Before running the full extraction, test the cookie authentication:

   ```bash
   npm run test-cookies
   ```

## Usage

### Option 1: Test Cookie Authentication (Recommended)

```bash
npm run test-cookies
```

### Option 2: Simple Extraction with "Ce mois" filter

```bash
npm run extract-simple
```

### Option 3: Full-Featured Extraction with "Ce mois" filter

```bash
npm run extract
```

### Option 4: Custom Date Range Extraction (Nov 1, 2024 - Aug 31, 2025)

```bash
npm run extract-custom-range        # Full-featured with custom date range
npm run extract-simple-custom       # Simple version with custom date range
```

### Option 5: Run directly with Node

```bash
node simple_extraction_example.js          # Ce mois filter
node extract_custom_date_range.js          # Custom date range
```

## Configuration

### Authentication

The scripts use session cookies for authentication, eliminating the need for login:

- **Authentication Method**: Session cookies (`.ASPXAUTH` and `ASP.NET_SessionId`)
- **Validation URL**: `http://khouritipaza.ddns.net/eLIS/Validation_speed.aspx`

**Cookie Values (pre-configured):**

- `.ASPXAUTH`: `71E7DA944436...` (truncated for security)
- `ASP.NET_SessionId`: `ogqscmgemiqktchffyxwpafn`

⚠️ **Note**: If cookies expire, you'll need to update them with fresh session values.

### Browser Settings

- **Headless Mode**: Set `headless: true` for background execution
- **Speed**: Adjust `slowMo` value (in milliseconds) for slower/faster execution
- **Viewport**: Default is 1920x1080, adjust as needed

## Output Files

The script generates:

1. **JSON file**: `elis_extraction_TIMESTAMP.json`

   - Complete structured data
   - Includes all extracted information
   - Machine-readable format

2. **CSV file**: `elis_summary_TIMESTAMP.csv`
   - Spreadsheet-compatible format
   - One row per analysis item
   - Easy to open in Excel

## Key Selectors

The script uses these CSS selectors based on your HTML structure:

```javascript
// Date filter dropdown
"#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListDate";

// Completion status dropdown
"#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_DropDownListComplet";

// Document grid
"#ctl00_ctl00_ContentPlaceHolder1_ContentPlaceHolder1_RadGridDossier";

// Select buttons
'a[href*="Select"]';
```

## Troubleshooting

### Common Issues

1. **Element not found**:

   - Check if selectors match your page structure
   - Increase wait timeouts if page loads slowly

2. **Login required**:

   - Add login automation before the main extraction
   - Handle session timeouts

3. **Page structure changes**:
   - Update selectors in the script
   - Test with a small subset first

### Debug Mode

Enable debug mode by setting:

```javascript
headless: false,  // Shows browser window
slowMo: 2000      // Slows down actions
```

## Customization

### Adding New Data Fields

To extract additional data, modify the extraction functions:

```javascript
// In extractDocumentList() or extractAnalysisDetails()
const newField = cells[X]?.textContent?.trim() || "";
```

### Changing Filter Criteria

Update the filter values:

```javascript
// Different date range
await page.selectOption(dateDropdown, "Cette Semaine");

// Different completion status
await page.selectOption(completDropdown, "True");
```

## Security Considerations

- **Credentials**: Never commit credentials to version control
- **Rate Limiting**: The script includes delays to avoid overwhelming the server
- **Access Control**: Ensure you have permission to automate this system

## Support

For issues or questions:

1. Check the console output for error messages
2. Verify selectors match your page structure
3. Test with `headless: false` to see what's happening
4. Update timeouts if your system is slow

## License

MIT License - Feel free to modify and distribute.
