const fs = require('fs');
const path = require('path');

// Constants for limiting combinations
const MAX_COMBINATIONS = 10;
const MAX_ARRAY_ITEMS = 2;
const MAX_DEPTH = 2;

// Reference data for realistic values
const REFERENCE_DATA = {
  reference_numbers: ["MEHU_AHC_M100223", "MEHU_AHC_M100224"],
  terminal_ids: ["65dc2cfa05f26c843e01762b", "65dc30193062b45a92699fe9"],
  caller_ids: ["65bc7aa4d8b2023598a01f83", "65c1f5a853ecaa559ad5e699"],
  shipper_ids: ["65bc7aa4d8b2023598a01f83", "65c1f5a853ecaa559ad5e699"],
  consignee_ids: ["65bc7aa4d8b2023598a01f83", "65c1f5a853ecaa559ad5e699"],
  driver_ids: ["65c2043f614854e1df9a577b", "6756b6fc4562edb562fa2b10"]
};

// Logging utility
function log(message, type = 'info') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${type.toUpperCase()}] ${message}`;
  console.log(logMessage);
  fs.appendFileSync('payload_generator.log', logMessage + '\n');
}

// Generate example values based on type and field name
function generateExampleValues(type, fieldName) {
  // Check for reference data match
  const refKey = Object.keys(REFERENCE_DATA).find(key => 
    fieldName.toLowerCase().includes(key.replace('_ids', ''))
  );

  if (refKey) {
    return REFERENCE_DATA[refKey].slice(0, MAX_ARRAY_ITEMS);
  }

  // Default values by type
  switch (type) {
    case 'string':
      return ['test'];
    case 'number':
      return [0, 1];
    case 'boolean':
      return [true, false];
    case 'array':
      return [[]];
    case 'object':
      return [{}];
    default:
      return [null];
  }
}

// Convert schema to data structure
function convertSchema(schema) {
  if (!schema || !Array.isArray(schema)) return {};

  const result = {};
  schema.forEach(field => {
    if (field.name && field.type) {
      result[field.name] = generateExampleValues(field.type, field.name);
    }
  });
  return result;
}

// Generate combinations for an object
function generateCombinations(obj, depth = 0) {
  if (depth >= MAX_DEPTH || Object.keys(obj).length === 0) {
    return [{}];
  }

  let result = [{}];
  let count = 0;

  for (const [key, values] of Object.entries(obj)) {
    const newResult = [];
    
    for (const existing of result) {
      for (const value of values) {
        if (count >= MAX_COMBINATIONS) {
          return newResult;
        }
        newResult.push({ ...existing, [key]: value });
        count++;
      }
    }
    
    result = newResult;
  }

  return result;
}

// Process a single route
function processRoute(route) {
  try {
    const method = route.method.toLowerCase();
    const payloads = [];

    // Basic request structure
    const requestTemplate = {
      method: route.method,
      route: route.route,
      headers: { 'Content-Type': 'application/json' },
      scope: route.scope || [],
      data : []
    };

    // Handle GET vs other methods
    if (method === 'get') {
      const queryData = convertSchema(route.query);
      const combinations = generateCombinations(queryData);
      
      combinations.forEach(query => {
        requestTemplate.data.push(query);
      });
    } else {
      const payloadData = convertSchema(route.payload);
      const combinations = generateCombinations(payloadData);
      
      combinations.forEach(data => {
        requestTemplate.data.push(data);
      });
    }

    return requestTemplate;
  } catch (error) {
    log(`Error processing route ${route.method} ${route.route}: ${error.message}`, 'error');
    return [];
  }
}

// Main function
function generateAllPayloads() {
  try {
    log('Starting payload generation');
    
    // Read routes file
    const routesFile = path.join(__dirname, 'extracted_routes.json');
    if (!fs.existsSync(routesFile)) {
      throw new Error('Routes file not found');
    }

    const routes = JSON.parse(fs.readFileSync(routesFile, 'utf8'));
    log(`Found ${routes.length} routes`);

    // Process routes
    const allPayloads = [];
    routes.forEach((route, index) => {
      log(`Processing route ${index + 1}/${routes.length}: ${route.method} ${route.route}`);
      const payloads = processRoute(route);
      allPayloads.push(payloads);
    });

    // Write output
    const outputFile = path.join(__dirname, 'generated_payloads.json');
    fs.writeFileSync(outputFile, JSON.stringify(allPayloads, null, 2));
    
    log(`Generated ${allPayloads.length} payloads`);
    log(`Output written to ${outputFile}`);
  } catch (error) {
    log(`Fatal error: ${error.message}`, 'error');
    process.exit(1);
  }
}

// Run the script
log('Script started');
generateAllPayloads();
log('Script completed'); 