# Phone Crawler for GSMArena

A TypeScript-based web scraper that crawls phone specifications from GSMArena.com. This tool collects brand information, product listings, and detailed specifications for mobile devices.

## Features

- **Brand Discovery**: Automatically fetches all available phone brands from GSMArena
- **Product Listing**: Extracts product links for each brand across multiple pages
- **Detailed Scraping**: Retrieves comprehensive specifications for each phone including:
  - Device name and brand
  - Memory (RAM) and internal storage
  - Price information
  - Connectivity features (Dual SIM, eSIM, 5G, NFC)
  - Physical dimensions (length, width, thickness, weight)
  - Battery capacity
  - Display specifications (type, size, resolution, refresh rate, HDR)
  - Camera details (front and main cameras)
  - Operating system and chipset information
- **Caching System**: Saves brand product lists to JSON files to avoid redundant requests
- **Rate Limiting**: Uses Bottleneck library to respect website limits (1 request per second)
- **Data Export**: Saves results to both JSON and CSV formats
- **Error Handling**: Robust error handling

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd phone-crawler-ts
```

2. Install dependencies:

```bash
npm install
```

## Usage

### Running the Crawler

To start the crawling process:

```bash
npm run start
```

This will:

1. Fetch all phone brands from GSMArena
2. For each brand, collect product links across all pages
3. Scrape detailed specifications for each product
4. Save results to JSON and CSV files

### Configuration

The crawler includes several configuration options:

- **Rate Limiting**: Set to 1 request per second with 30-second delays between product details
- **Brand Selection**: Currently configured to crawl "samsung" brand (modify `brandToCrawl` in `main.ts`)
- **Filtering**: Skips products containing "watch", "tablet", or "ipad" in URLs

### Output Files

The crawler generates several output files in the `public/` directory:

- `public/json/{brandName}-products.json`: Cached product links for each brand
- `public/json/all-product-detail-{brand}-{timestamp}.json`: Detailed product specifications in JSON format
- `public/csv/all-product-detail-{brand}-{timestamp}.csv`: Detailed product specifications in CSV format
- `public/json/brands.json`: Complete list of all discovered brands (created during brand discovery phase)

## Crawl Progress and Process

The crawler operates in several distinct phases with detailed progress logging:

### Phase 1: Brand Discovery

- Fetches all available phone brands from GSMArena
- Currently limited to first 2 brands for testing (configurable in `main.ts`)
- Output: List of brand names

### Phase 2: Product Link Collection

For each brand:

- Checks for cached product data (`{brandName}-products.json`)
- If cache exists and contains products, skips to next brand
- Otherwise, fetches all pages for the brand
- Extracts product links from each page
- Saves product links to cache file
- Progress: Shows "using cache of {brandName} product" or processes each page

### Phase 3: Detailed Product Scraping

- Currently configured to crawl "samsung" brand (modify `brandToCrawl` in `main.ts`)
- Reads product links from cached file
- Filters out products containing "watch", "tablet", or "ipad" in URLs
- For each product:
  - Waits 30 seconds between requests to respect rate limits
  - Scrapes comprehensive specifications
  - Logs success: "Get detail for {link} successfully"
  - Logs errors: "Error getting detail for {link}: {error message}"
- Progress: Shows total products processed and individual product status

### Phase 4: Data Export

- Saves all collected product details to JSON file
- Converts and saves data to CSV format
- Files include timestamp for uniqueness

### Progress Monitoring

The crawler provides real-time progress updates:

- Total brands being processed
- Cache status for each brand
- Individual product scraping results
- Final statistics (total products, details fetched)
- Error counts and messages

### Performance Considerations

- **Rate Limiting**: 1 request/second for general operations, 30-second delays for product details
- **Caching**: Avoids re-fetching brand product lists
- **Filtering**: Skips unwanted product categories
- **Error Recovery**: Continues processing even if individual products fail

## Project Structure

The project follows a modular architecture with clear separation of concerns:

```
src/
├── controller/
│   ├── baseController.ts        # Base class providing common functionality for all controllers
│   │                             # Includes HTTP service, HTML parsing, rate limiting, and scraper constants
│   ├── brandController.ts       # Handles fetching and processing phone brand information
│   │                             # Methods: getListBrands() - retrieves all available brands from GSMArena
│   ├── pageController.ts        # Manages page navigation and product link extraction
│   │                             # Methods: getAllPage(), getProductsOnPage() - handles pagination and product discovery
│   └── productController.ts     # Scrapes detailed specifications for individual products
│                                 # Methods: getProductDetail() - extracts comprehensive phone specs
├── helpers/
│   ├── files.ts                 # File I/O utilities for JSON/CSV operations
│   │                             # Methods: readJsonFileWithModel(), saveToJsonFile(), saveToCsvFile()
│   ├── strings.ts               # String manipulation and formatting helpers
│   └── time.ts                  # Time-related utilities and sleep functions
├── models/
│   ├── http.d.ts                # HTTP request/response type definitions
│   └── product.d.ts             # Core data models for brands and product specifications
├── services/
│   └── httpService.ts           # HTTP client service with axios configuration
│                                 # Handles API requests with proper headers and error handling
├── constant/
│   ├── http.ts                  # HTTP configuration constants (base URL, headers, timeouts)
│   ├── scrapper.ts              # Scraping-related constants (selectors, URLs, limits)
│   ├── typeModels.ts            # Type definitions and model configurations
│   └── whitelistBrand.ts        # Brand filtering and whitelist configurations
└── main.ts                      # Application entry point and orchestration logic
                                 # Coordinates the entire crawling workflow

public/                          # Output directory for crawled data
├── csv/                         # CSV format exports of product specifications
│   └── *-product-detail-*.csv   # Timestamped CSV files with detailed phone specs
└── json/                        # JSON format data storage
    ├── *-products.json          # Cached product links for each brand
    ├── brands.json              # Complete list of all available brands
    └── *-product-detail-*.json  # Detailed product specifications with timestamps
```

### Architecture Overview

**Controller Layer** (`controller/`):

- `BaseController`: Provides shared dependencies (HTTP service, rate limiter, HTML parser)
- Specialized controllers inherit from BaseController for consistent behavior
- Each controller handles a specific domain (brands, pages, products)

**Service Layer** (`services/`):

- `HttpService`: Centralized HTTP client with GSMArena-specific configuration
- Handles request/response interceptors and error management

**Helper Layer** (`helpers/`):

- Utility functions for common operations
- File operations, string processing, and timing controls

**Model Layer** (`models/`):

- TypeScript interfaces defining data structures
- Ensures type safety across the application

**Constants** (`constant/`):

- Configuration values and scraper-specific settings
- Centralized constants for easy maintenance

**Main Application** (`main.ts`):

- Orchestrates the entire crawling process
- Manages workflow phases and error handling

## Dependencies

### Runtime Dependencies

- **axios**: HTTP client for making requests
- **bottleneck**: Rate limiting library
- **cheerio**: jQuery-like library for HTML parsing

### Development Dependencies

- **@types/cheerio**: TypeScript definitions for Cheerio
- **@types/node**: TypeScript definitions for Node.js
- **tsx**: TypeScript execution environment
- **typescript**: TypeScript compiler

## Data Models

### BrandProduct

```typescript
interface BrandProduct {
  brandName: string;
  listProduct: string[];
}
```

### ProductDetail

Contains comprehensive phone specifications including device info, hardware specs, connectivity, and display details.

## Error Handling

The application includes comprehensive error handling:

- Network request failures are logged and skipped
- Invalid data structures are handled gracefully
- Rate limiting prevents IP blocking
- File I/O errors are caught and reported

## Legal and Ethical Considerations

- This scraper is for educational purposes only
- Respect GSMArena's terms of service and robots.txt
- Use appropriate delays between requests to avoid overloading servers
- Consider the legal implications of web scraping in your jurisdiction

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.
