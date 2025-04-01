const axios = require("axios");
const _ = require("lodash");
const fs = require('fs');
const path = require('path');
const serverUrls = {
  new: "http://localhost:8080",
  old: "http://localhost:8081",
};

const tokens = {
  carrier: [
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NWJjN2FhNGQ4YjIwMjM1OThhMDFmMWMiLCJpYXQiOjE3NDIzMDE0OTN9.CBO8lDf8eQoRyS43WPQH8BwwdLls1JRhcYpYkOWvBW4",
  ],
  customer: [
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NWJjN2FhNGQ4YjIwMjM1OThhMDFmZjQiLCJpYXQiOjE3NDI0NDYxNzd9.gH1pd7w7qnPTZROOKLmSpG-bFMjAdg9jVW99rF5R3Ug",
  ],
  admin: ["eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NmI5YmQ3MjVmNDcwNTFlM2ExMmMzYzQiLCJpYXQiOjE3NDI4OTc1MzJ9.GX8ZDkP0hlXfxTq3sZQd8fvtir9NUYMHW88oZY2FLUw"],
  driver: [
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NWMyMDQzZjYxNDg1NGUxZGY5YTU3N2IiLCJpYXQiOjE3NDIzNzkzMDN9.TyVlejrrp44uUNGoRHq5p1iXiT-rVMroU9cXp2N_n2I",
  ],
  fleetmanager: [
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NWRjMzY4M2VjYzEzYjk1NTRhM2ZiOGEiLCJpYXQiOjE3NDI0NDYyMjV9.miFWp8mtCzQDl0kXQmNuYHDtXIsUR3TqxAnuPIrj2FE",
  ],
};


const routesFile = path.join(__dirname, 'extracted_routes.json');
if (!fs.existsSync(routesFile)) {
  throw new Error('Routes file not found');
}

const routes = JSON.parse(fs.readFileSync(routesFile, 'utf8'));

const apisFile = path.join(__dirname, 'apis.json');
const apis = JSON.parse(fs.readFileSync(apisFile, 'utf8'));


const allResults = [];
const totalRequests = apis.length;

let completedRequests = 0;

// Function to log final results
const MAX_COMBINATIONS = 20;
const MAX_ARRAY_ITEMS = 10;
const MAX_DEPTH = 10;

// Reference data for realistic values
const REFERENCE_DATA = {
  reference_numbers: ["MEHU_AHC_M100223", "MEHU_AHC_M100224", "MEHU_AHC_M100225"],
  terminal_ids: ["65dc2cfa05f26c843e01762b", "65dc30193062b45a92699fe9", "65dc2d0c05f26c843e017644"],
  caller_ids: [
    "65bc7aa4d8b2023598a01f83",
    "65c1f5a853ecaa559ad5e699",
    "65c1f5a853ecaa559ad5e6a5",
    "65c1fe30614854e1df9a4328",
    "65c3022337cf24cc84306563",
    "660a49c667a8bfe52fd7f171",
    "67ab21b1a9a50ecf1ed799ae",
    "67ab21eba9a50ecf1ed79dcc"
],
  shipper_ids: [
    "65bc7aa4d8b2023598a01f83",
    "65c1f5a853ecaa559ad5e699",
    "65c1f5a853ecaa559ad5e6a5",
    "65c3022337cf24cc84306563",
    "67c57ae36a2f71794b89c61a",
    "65e6d8e1f0d01b735c07531f",
    "67c146e0bab639c79e12480f",
    "67c146debab639c79e1247f3",
    "65e6d8f0f0d01b735c075667",
    "65e6d8f0f0d01b735c075665"
],
emptyOrigin_ids: [
  "65bc7aa4d8b2023598a01f83",
  "65c1f5a853ecaa559ad5e699",
  "65c1f5a853ecaa559ad5e6a5",
  "65c3022337cf24cc84306563",
  "67c57ae36a2f71794b89c61a",
  "65e6d8e1f0d01b735c07531f",
  "67c146e0bab639c79e12480f",
  "67c146debab639c79e1247f3",
  "65e6d8f0f0d01b735c075667",
  "65e6d8f0f0d01b735c075665"
],
  consignee_ids: [
    "65bc7aa4d8b2023598a01f83",
    "65c1f5a853ecaa559ad5e699",
    "65c1f5a853ecaa559ad5e6a5",
    "65c1fe30614854e1df9a4328",
    "65c3022337cf24cc84306563",
    "67c13f05259b36bf6aa5d963",
    "67ab21b1a9a50ecf1ed799ae",
    "67ab21eba9a50ecf1ed79dcc",
    "67b84b74b31f808a37c64e2e"
],
  driver_ids: [
    "65c2043f614854e1df9a577b",
    "6756b6fc4562edb562fa2b10",
    "65fd17f32b577777529921ca",
    "660407eb8bf8234bd245b967",
    "6756b7204562edb562fa2b3c"
],
load_ids:[
  "6756afcac6019b1e175f33f6",
  "6756afd8c6019b1e175f35a1",
  "6756afe9c6019b1e175f3748",
  "6756aff6c6019b1e175f38d6"
],
status : [
  "AVAILABLE",
  "PENDING",
  "DISPATCHED",
  "PULLCONTAINER_ARRIVED",
  "PULLCONTAINER_DEPARTED",
  "DELIVERLOAD_ARRIVED",
  "DELIVERLOAD_DEPARTED",
  "DROPCONTAINER_ARRIVED",
  "DROPCONTAINER_DEPARTED",
  "HOOKCONTAINER_ARRIVED",
  "HOOKCONTAINER_DEPARTED",
  "STOPOFF_DEPARTED",
  "STOPOFF_ARRIVED"
],
type_of_load : [
    "IMPORT",
    "EXPORT",
    "ROAD",
    "BILL_ONLY"
],
chassisTypeIds:[
  "67ad97ad4b3bd79605e1be07"
]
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

  // Handle specific field types
  switch (type) {
    case 'string':
      if (fieldName.toLowerCase().includes('email')) {
        return ['mehulshekhada96@outlook.com'];
      } else if (fieldName.toLowerCase().includes('phone')) {
        return ['1234567890'];
      } else if (fieldName.toLowerCase().includes('date')) {
        return ['2024-03-20T00:00:00.000Z'];
      } else if (fieldName.toLowerCase().includes('time')) {
        return ['2024-03-20T00:00:00.000Z'];

      } else if (fieldName.toLowerCase().includes('reference_number') || fieldName.toLowerCase().includes('load_reference_number')) {
        return ['MEHU_AHC_M100223'];

      } else if (fieldName.toLowerCase().includes('carrier')) {
        return ['65bc7aa4d8b2023598a01f1c'];
      } else if (fieldName.toLowerCase().includes('load_id')) {
        return ['6756afcac6019b1e175f33f6'];
      } else {
        return [null];
      }
    case 'number':
      if (fieldName.toLowerCase().includes('amount') || fieldName.toLowerCase().includes('price')) {
        return [100.50, 200.75];
      } else if (fieldName.toLowerCase().includes('count') || fieldName.toLowerCase().includes('quantity')) {
        return [1, 2, 5];
      } else {
        return [0, 1, 10];
      }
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
const staticSchema = JSON.parse(fs.readFileSync(path.join(__dirname, 'staticSchema.json'), 'utf8'));
// Convert schema to data structure
function convertSchema(schema, route) {
  if (!schema || !Array.isArray(schema)) return {};

  const result = {
    required: {},
    optional: {}
  };
  
  const path = `/${route.split('/').slice(1).join('/')}`;
  schema.forEach(field => {
    if (field.name && field.type) {
      
      if(staticSchema?.[path]){
        const values = staticSchema?.[path]?.[field.name] ;
        if (field.presence === 'required' && values?.length > 0) {
          result.required[field.name] =  values;
        } else if ( values?.length > 0) {
          result.optional[field.name] =  values;
        }
      }else{
        const values = generateExampleValues(field.type, field.name);
        if (field.presence === 'required') {
          result.required[field.name] =  values;
        } else {
          result.optional[field.name] =  values;
        }
      }
     
    }
  });

  return result;
}

// Generate combinations for an object
function generateCombinations(schemaData, depth = 0) {
  if (depth >= MAX_DEPTH) {
    return [{}];
  }

  let result = [{}];
  let count = 0;

  // First handle required fields
  for (const [key, values] of Object.entries(schemaData.required)) {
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

  // Then handle optional fields
  for (const [key, values] of Object.entries(schemaData.optional)) {
    const newResult = [];
    
    for (const existing of result) {
      // Always include the case where optional field is not present
      newResult.push({ ...existing });
      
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
      data: []
    };

    // Handle GET vs other methods
    if (method === 'get') {
      const queryData = convertSchema(route.query, route.route);
      const combinations = generateCombinations(queryData);
      requestTemplate.data = combinations;
    } else {
      const payloadData = convertSchema(route.payload ?? route.query, route.route);
      const combinations = generateCombinations(payloadData);
      requestTemplate.data = combinations;
    }

    return requestTemplate;
  } catch (error) {
    log(`Error processing route ${route.method} ${route.route}: ${error.message}`, 'error');
    return {
      method: route.method,
      route: route.route,
      headers: { 'Content-Type': 'application/json' },
      scope: route.scope || [],
      data: [{}] // Return empty payload as fallback
    };
  }
}

// Modify logComparisonResult function to include route path
function logComparisonResult(role, success, differences, payload, route) {
  console.log("\n---------- COMPARISON RESULT ----------");
  console.log(`Route: ${route}`);
  console.log(`Role: ${role.toUpperCase()}`);
  console.log(`Status: ${success ? '✅ Success' : '❌ Failed'}`);
  
  if (!success) {
    console.log(`\nPayload: ${JSON.stringify(payload)}`);
    console.log(`Differences: \n${differences.join('\n')}`);
  }
  console.log("--------------------------------------\n");
}

// Modify compareResponses function to include route
function compareResponses(newResponse, oldResponse, role, token, payload, route) {
  const differences = [];
  
  function getType(value) {
    if (value === null) return "null";
    if (value === undefined) return "undefined";
    if (Array.isArray(value)) return "array";
    return typeof value;
  }

  function compareValues(path, val1, val2) {
    const type1 = getType(val1);
    const type2 = getType(val2);

    if (path.endsWith(".updatedAt")) return;

    if (type1 !== type2) {
      differences.push(`Type mismatch at ${path}: ${type1} vs ${type2}`);
      return;
    }

    if (type1 === "object") {
      const keys1 = Object.keys(val1);
      const keys2 = Object.keys(val2);

      // Filter out updatedAt from key comparisons
      const filteredKeys1 = keys1.filter((key) => key !== "updatedAt");
      const filteredKeys2 = keys2.filter((key) => key !== "updatedAt");

      // Check for missing/extra keys (excluding updatedAt)
      const missingKeys = _.difference(filteredKeys2, filteredKeys1);
      const extraKeys = _.difference(filteredKeys1, filteredKeys2);

      if (missingKeys.length > 0) {
        differences.push(`Missing keys at ${path}: ${missingKeys.join(", ")}`);
      }
      if (extraKeys.length > 0) {
        differences.push(`Extra keys at ${path}: ${extraKeys.join(", ")}`);
      }

      // Compare common keys
      _.intersection(keys1, keys2).forEach((key) => {
        compareValues(`${path}.${key}`, val1[key], val2[key]);
      });
    } else if (type1 === "array") {
      if (val1.length !== val2.length) {
        differences.push(`Array length mismatch at ${path}: ${val1.length} vs ${val2.length}`);
      }

      // Compare array elements
      const maxLength = Math.max(val1.length, val2.length);
      for (let i = 0; i < maxLength; i++) {
        if (i >= val1.length) {
          differences.push(`Missing element at ${path}[${i}] in newResponse`);
        } else if (i >= val2.length) {
          differences.push(`Extra element at ${path}[${i}] in newResponse`);
        } else {
          compareValues(`${path}[${i}]`, val1[i], val2[i]);
        }
      }
    } else {
      if (!_.isEqual(val1, val2)) {
        differences.push(`Value mismatch at ${path}: ${JSON.stringify(val1)} vs ${JSON.stringify(val2)}`);
      }
    }
  }

  compareValues("root", newResponse, oldResponse);

  const newResponseWithoutUpdatedAt = JSON.parse(JSON.stringify(newResponse), (key, value) =>
    key === "updatedAt" ? undefined : value
  );
  const oldResponseWithoutUpdatedAt = JSON.parse(JSON.stringify(oldResponse), (key, value) =>
    key === "updatedAt" ? undefined : value
  );

  const areEqual = _.isEqual(newResponseWithoutUpdatedAt, oldResponseWithoutUpdatedAt);
  
  // Store the result
  allResults.push({
    role,
    route,
    success: areEqual,
    differences,
    payload
  });

  // Log individual comparison result with route
  logComparisonResult(role, areEqual, differences, payload, route);

  completedRequests++;
}

// Modify logFinalResults to include route information
function logFinalResults() {
  console.log("\n========== FINAL RESULTS ==========");
  console.log(`Total Requests: ${totalRequests}`);
  console.log(`Completed Requests: ${completedRequests}`);
  
  // Group results by role
  const groupedResults = _.groupBy(allResults, 'role');
  
  Object.entries(groupedResults).forEach(([role, results]) => {
    console.log(`\n=== ${role.toUpperCase()} ===`);
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    if(failed > 0) {
      console.log(`❌ Failed: ${failed}`);
    } else {
      console.log(`✅ Success: ${successful}`);
    }
    
    // Log differences for failed comparisons
    results.forEach(result => {
      if (!result.success) {
        console.log(`\nRoute: ${result.route}`);
        console.log(`Payload: ${JSON.stringify(result.payload)}`);
        console.log(`Differences: ${result.differences.join('\n')}`);
      }
    });
  });
  console.log("\n==================================");
}

// Add this function at the top level of your script
function writeResultsToFile(results) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `comparison_results_${timestamp}.json`;
  
  // Group results by route
  const groupedByRoute = _.groupBy(results, 'route');
  
  const formattedResults = {
    summary: {
      totalRequests: totalRequests,
      completedRequests: completedRequests,
      timestamp: new Date().toISOString(),
      totalSuccess: results.filter(r => r.success).length,
      totalFailures: results.filter(r => !r.success).length
    },
    routes: {}
  };

  // Format results for each route
  Object.entries(groupedByRoute).forEach(([route, routeResults]) => {
    formattedResults.routes[route] = {
      route,
      roleResults: {}
    };

    // Group by role within each route
    const groupedByRole = _.groupBy(routeResults, 'role');
    
    Object.entries(groupedByRole).forEach(([role, roleResults]) => {
      formattedResults.routes[route].roleResults[role] = {
        success: roleResults.filter(r => r.success).length,
        failures: roleResults.filter(r => !r.success).length,
        tests: roleResults.map(result => ({
          success: result.success,
          payload: result.payload,
          differences: result.differences,
          timestamp: new Date().toISOString()
        }))
      };
    });
  });

  // Write to file
  fs.writeFileSync(
    fileName,
    JSON.stringify(formattedResults, null, 2)
  );

  // Also write a markdown summary
  const markdownFileName = `comparison_results_${timestamp}.md`;
  let markdownContent = `# API Comparison Results\n\n`;
  markdownContent += `## Summary\n`;
  markdownContent += `- Total Requests: ${formattedResults.summary.totalRequests}\n`;
  markdownContent += `- Completed Requests: ${formattedResults.summary.completedRequests}\n`;
  markdownContent += `- Total Success: ${formattedResults.summary.totalSuccess}\n`;
  markdownContent += `- Total Failures: ${formattedResults.summary.totalFailures}\n`;
  markdownContent += `- Timestamp: ${formattedResults.summary.timestamp}\n\n`;

  Object.entries(formattedResults.routes).forEach(([route, routeData]) => {
    markdownContent += `## Route: ${route}\n\n`;
    
    Object.entries(routeData.roleResults).forEach(([role, roleData]) => {
      markdownContent += `### Role: ${role}\n`;
      markdownContent += `- Success: ${roleData.success}\n`;
      markdownContent += `- Failures: ${roleData.failures}\n\n`;
      
      roleData.tests.forEach((test, index) => {
        markdownContent += `#### Test ${index + 1}\n`;
        markdownContent += `- Status: ${test.success ? '✅ Success' : '❌ Failed'}\n`;
        markdownContent += `- Payload:\n\`\`\`json\n${JSON.stringify(test.payload, null, 2)}\n\`\`\`\n`;
        if (test.differences.length > 0) {
          markdownContent += `- Differences:\n${test.differences.map(d => `  - ${d}`).join('\n')}\n`;
        }
        markdownContent += '\n';
      });
    });
    markdownContent += '---\n\n';
  });

  fs.writeFileSync(markdownFileName, markdownContent);

  console.log(`\nDetailed results written to ${fileName}`);
  console.log(`Markdown summary written to ${markdownFileName}`);
}

// Modify the processRequests function to call writeResultsToFile at the end
async function processRequests() {
  try {
    for (let api of apis) {
      const routePath = api.split('//')[1];
      const method = api.split('//')[0];
      const routeFound = routes.find(route => route.route === `/${routePath}` && route.method?.toLowerCase() === method?.toLowerCase());
      if (!routeFound) {
        console.log(`Route not found: ${api}`);
        continue;
      }

      const dataObject = processRoute(routeFound)
      
      for (let role of dataObject.scope) {
        if(!tokens[role]) {
          console.log(`Role not found: ${role}`);
          continue;
        }
        for (let token of tokens[role]) {
          if(dataObject.data.length === 0) {
            dataObject.data = [{}];
          }
          for (let payload of dataObject.data) {
            try {
              console.log(`Processing request for role: ${role} with payload:`, payload);
              
              const newRequestObject = {
                method: dataObject.method,
                url: `${serverUrls.new}${dataObject.route}`,
                headers: {
                  ...dataObject.headers,
                  Authorization: `Bearer ${token}`,
                },
                ...(dataObject.method?.toLowerCase() === "get" ? { params: payload } : { data: payload }),
              };

              let newResponse;
              let newError
              try {
                newResponse = await axios(newRequestObject);
                console.log(role, serverUrls.new, "SUCCESS");
              } catch (error) {
                console.log(role, serverUrls.new, "ERROR", error.data ?? error);
                completedRequests++;
                newError = error.response?.data?.message || error.message;
                // allResults.push({
                //   role,
                //   route: dataObject.route,
                //   success: false,
                //   differences: [`server error: ${error.response?.data?.message || error.message}`],
                //   payload
                // });
              }

              const oldRequestObject = {
                method: dataObject.method,
                url: `${serverUrls.old}${dataObject.route}`,
                headers: {
                  ...dataObject.headers,
                  Authorization: `Bearer ${token}`,
                },
                ...(dataObject.method?.toLowerCase() === "get" ? { params: payload } : { data: payload }),
              };

              let oldError;
              try {
                const oldResponse = await axios(oldRequestObject);
                console.log(role, serverUrls.old, "SUCCESS");
                compareResponses(
                  newResponse.data, 
                  oldResponse.data, 
                  role, 
                  token, 
                  payload, 
                  dataObject.route
                );
              } catch (error) {
                console.log(role, serverUrls.old, "ERROR", error.response?.data ?? error);
                completedRequests++;
                oldError = error.response?.data?.message || error.message;
                // allResults.push({
                //   role,
                //   route: dataObject.route,
                //   success: false,
                //   differences: [`server error: ${error.response?.data?.message || error.message}`],
                //   payload
                // });
                compareResponses(
                  newError, 
                  oldError, 
                  role, 
                  token, 
                  payload, 
                  dataObject.route
                );
              }

            } catch (error) {
              console.error(`Error processing request: ${error.message}`);
              completedRequests++;
              allResults.push({
                role,
                route: dataObject.route,
                success: false,
                differences: [`Error processing request: ${error.message}`],
                payload
              });
            }

            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
      }
    }
  } catch (error) {
    console.error("Fatal error in processing requests:", error);
  } finally {
    // Add a separator before final results
    console.log("\n==========================================");
    console.log("============= FINAL SUMMARY =============");
    console.log("==========================================\n");
    
    // Log final results after all requests are completed
    logFinalResults();
    
    // Write detailed results to file
    writeResultsToFile(allResults);
  }
}

// Start the processing
processRequests().catch(error => {
  console.error("Error in main process:", error);
});
