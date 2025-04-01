// const fs = require('fs');
// const path = require('path');
// const Joi = require('joi');
// const Hapi = require('@hapi/hapi');

// // Reference data for generating example payloads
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
  ]
};

// function getReferenceValue(key) {
//   const keyMap = {
//     'reference_number': 'reference_numbers',
//     'terminalId': 'terminal_ids',
//     'terminal': 'terminal_ids',
//     'caller': 'caller_ids',
//     'callerId': 'caller_ids',
//     'shipper': 'shipper_ids',
//     'shipperId': 'shipper_ids',
//     'consignee': 'consignee_ids',
//     'consigneeId': 'consignee_ids',
//     'driver': 'driver_ids',
//     'driverId': 'driver_ids'
//   };

//   const refKey = keyMap[key.toLowerCase()];
//   if (refKey && REFERENCE_DATA[refKey]) {
//     return REFERENCE_DATA[refKey][0];
//   }
//   return null;
// }

// function parseSchemaContent(schemaContent) {
//   try {
//     // Create a basic schema object based on the content
//     const schema = {};
//     const lines = schemaContent.split('\n').map(line => line.trim()).filter(line => line);
    
//     for (const line of lines) {
//       if (line.includes(':')) {
//         const [key, value] = line.split(':').map(s => s.trim());
//         if (key && value) {
//           // Handle required fields
//           if (value.includes('.required()')) {
//             schema[key] = Joi.string().required();
//           }
//           // Handle optional fields
//           else if (value.includes('.optional()')) {
//             schema[key] = Joi.string().optional();
//           }
//           // Handle enum fields
//           else if (value.includes('.valid(')) {
//             const enumValues = value.match(/\.valid\((.*?)\)/)[1].split(',').map(v => v.trim().replace(/['"]/g, ''));
//             schema[key] = Joi.string().valid(...enumValues);
//           }
//           // Handle number fields
//           else if (value.includes('.number()')) {
//             schema[key] = Joi.number();
//           }
//           // Handle boolean fields
//           else if (value.includes('.boolean()')) {
//             schema[key] = Joi.boolean();
//           }
//           // Handle date fields
//           else if (value.includes('.date()')) {
//             schema[key] = Joi.date();
//           }
//           // Handle array fields
//           else if (value.includes('.array()')) {
//             schema[key] = Joi.array();
//           }
//           // Handle object fields
//           else if (value.includes('.object()')) {
//             schema[key] = Joi.object();
//           }
//           // Default to string
//           else {
//             schema[key] = Joi.string();
//           }
//         }
//       }
//     }
    
//     return Joi.object(schema);
//   } catch (error) {
//     console.error('Error parsing schema content:', error);
//     return null;
//   }
// }

// function generateExamplePayload(schema) {
//   const examples = [];
  
//   if (!schema) {
//     return examples;
//   }

//   const example = {};
//   const schemaKeys = Object.keys(schema._ids._byKey || {});
  
//   for (const key of schemaKeys) {
//     const value = schema._ids._byKey[key];
//     if (value._flags.presence === 'required') {
//       const refValue = getReferenceValue(key);
//       if (refValue) {
//         example[key] = refValue;
//       } else {
//         example[key] = generateExampleValue(value);
//       }
//     }
//   }
  
//   if (Object.keys(example).length > 0) {
//     examples.push(example);
//   }
  
//   return examples;
// }

// function generateExampleValue(schema) {
//   if (!schema) return null;
  
//   switch (schema._type) {
//     case 'string':
//       if (schema._flags.allow.includes('')) return '';
//       if (schema._flags.pattern) return 'example_string';
//       if (schema._flags.enum) return schema._flags.enum[0];
//       return 'example_string';
//     case 'number':
//       return 0;
//     case 'boolean':
//       return false;
//     case 'array':
//       if (schema._items && schema._items._type === 'string') {
//         return [getReferenceValue(schema._items._flags.description) || 'example_string'];
//       }
//       return [];
//     case 'date':
//       return new Date().toISOString();
//     case 'object':
//       return {};
//     default:
//       return null;
//   }
// }

// function extractRoutesFromFile(filePath, prefix = '') {
//   try {
//     console.log(`Reading file: ${filePath}`);
//     const content = fs.readFileSync(filePath, 'utf8');
//     const routes = [];
    
//     // Extract route definitions using regex with better nesting support
//     const routeRegex = /server\.route\(\s*{([\s\S]*?)}\s*\)/g;
//     let match;
    
//     while ((match = routeRegex.exec(content)) !== null) {
//       const routeContent = match[1];
//       const route = {};
      
//       // Extract method
//       const methodMatch = routeContent.match(/method:\s*['"]([^'"]+)['"]/);
//       if (methodMatch) route.method = methodMatch[1];
      
//       // Extract path and apply prefix
//       const pathMatch = routeContent.match(/path:\s*['"]([^'"]+)['"]/);
//       if (pathMatch) {
//         route.route = prefix ? `${prefix}${pathMatch[1]}` : pathMatch[1];
//       }
      
//       // Extract scope
//       const scopeMatch = routeContent.match(/scope:\s*\[([^\]]+)\]/);
//       if (scopeMatch) {
//         route.scope = scopeMatch[1].split(',').map(s => s.trim().replace(/['"]/g, ''));
//       }
      
//       // Extract headers
//       const headersMatch = routeContent.match(/headers:\s*{([^}]+)}/);
//       if (headersMatch) {
//         const headersContent = headersMatch[1];
//         const contentTypeMatch = headersContent.match(/['"]Content-Type['"]:\s*['"]([^'"]+)['"]/);
//         if (contentTypeMatch) {
//           route.headers = {
//             "Content-Type": contentTypeMatch[1]
//           };
//         }
//       }
      
//       // Extract validation schema
//       const validationMatch = routeContent.match(/validate:\s*{([\s\S]*?)(?=\s*})/);
//       if (validationMatch) {
//         const validationContent = validationMatch[1];
//         const payloadMatch = validationContent.match(/payload:\s*Joi\.object\(([\s\S]*?)(?=\s*\))/);
//         const queryMatch = validationContent.match(/query:\s*Joi\.object\(([\s\S]*?)(?=\s*\))/);
        
//         if (payloadMatch || queryMatch) {
//           const schemaContent = (payloadMatch || queryMatch)[1];
//           const schema = parseSchemaContent(schemaContent);
//           if (schema) {
//             route.data = generateExamplePayload(schema);
//           } else {
//             route.data = [];
//           }
//         }
//       }
      
//       if (route.method && route.route) {
//         routes.push(route);
//       }
//     }
    
//     console.log(`Found ${routes.length} routes in ${filePath}`);
//     return routes;
//   } catch (error) {
//     console.error(`Error processing file ${filePath}:`, error);
//     return [];
//   }
// }

// async function processManifest() {
//   try {
//     const manifestPath = path.join(__dirname, '../server/manifest.js');
//     console.log(`Reading manifest file: ${manifestPath}`);
//     const manifestContent = fs.readFileSync(manifestPath, 'utf8');
    
//     // Extract plugin paths and their prefixes
//     const pluginRegex = /plugin:\s*['"]([^'"]+)['"]([\s\S]*?)(?=plugin:|$)/g;
//     const plugins = [];
//     let match;
    
//     while ((match = pluginRegex.exec(manifestContent)) !== null) {
//       const pluginPath = match[1];
//       const pluginOptions = match[2];
      
//       // Extract prefix if it exists
//       let prefix = '';
//       const prefixMatch = pluginOptions.match(/routes:\s*{\s*prefix:\s*['"]([^'"]+)['"]/);
//       if (prefixMatch) {
//         prefix = prefixMatch[1];
//       }
      
//       plugins.push({ path: pluginPath, prefix });
//       console.log(`Found plugin: ${pluginPath} with prefix: ${prefix}`);
//     }
    
//     console.log(`Found ${plugins.length} plugins in manifest`);
    
//     // Process each plugin
//     const allRoutes = [];
    
//     for (const plugin of plugins) {
//       // Clean up the plugin path - remove ./server/ prefix if it exists
//       const cleanPath = plugin.path.replace(/^\.\/server\//, '');
      
//       // Try different possible index file paths
//       const possiblePaths = [
//         path.join(__dirname, '..', 'server', cleanPath),
//         path.join(__dirname, '..', 'server', cleanPath, 'index.js'),
//         path.join(__dirname, '..', cleanPath),
//         path.join(__dirname, '..', cleanPath, 'index.js')
//       ];
      
//       let foundFile = false;
//       for (const fullPath of possiblePaths) {
//         if (fs.existsSync(fullPath)) {
//           console.log(`Processing plugin file: ${fullPath} with prefix: ${plugin.prefix}`);
//           const routes = extractRoutesFromFile(fullPath, plugin.prefix);
//           allRoutes.push(...routes);
//           foundFile = true;
//           break;
//         }
//       }
      
//       if (!foundFile) {
//         console.log(`Warning: Could not find index file for plugin: ${cleanPath}`);
//         // Try to find any .js file in the plugin directory
//         const pluginDir = path.join(__dirname, '..', 'server', cleanPath);
//         if (fs.existsSync(pluginDir)) {
//           const files = fs.readdirSync(pluginDir);
//           const jsFiles = files.filter(f => f.endsWith('.js'));
//           for (const jsFile of jsFiles) {
//             const fullPath = path.join(pluginDir, jsFile);
//             console.log(`Processing additional file: ${fullPath} with prefix: ${plugin.prefix}`);
//             const routes = extractRoutesFromFile(fullPath, plugin.prefix);
//             allRoutes.push(...routes);
//           }
//         }
//       }
//     }
    
//     // Write to output file
//     const outputPath = path.join(__dirname, 'routes.json');
//     fs.writeFileSync(outputPath, JSON.stringify(allRoutes, null, 2));
    
//     console.log(`Extracted ${allRoutes.length} routes to ${outputPath}`);
//   } catch (error) {
//     console.error('Error processing manifest:', error);
//   }
// }

// processManifest(); 

const composer = require('/Users/mehulshekhada/portpro-backend-1/index.js')

const Joi = require('joi');
composer().then(async (server) => {
    server.validator(Joi);
    await server.start();
    const table = await server.table()
    // console.log(table)
    const routes = table.map(route => ({
        method: route.method,
        route: route.path,
        scope: route.settings?.auth?.access?.[0]?.scope?.selection,
        params: route.settings?.validate?.params?.$_terms?.keys?.map(key => {
            return {
                name: key.key,
                presence: key.schema?._flags?.presence,
                type: key.schema?.type,
            }
        }),
        payload: route.settings?.validate?.payload?.$_terms?.keys?.map(key => {
            return {
                name: key.key,
                presence: key.schema?._flags?.presence,
                type: key.schema?.type,
            }
        }),
        query: route.settings?.validate?.query?.$_terms?.keys?.map(key => {
            return {
                name: key.key,
                presence: key.schema?._flags?.presence,
                type: key.schema?.type,
            }
        }),
    }));
const fs = require('fs');
const path = require('path');

const logOutputToFile = async (output, fileName) => {
  try {
    const filePath = path.join(__dirname, fileName);
    fs.writeFileSync(filePath, JSON.stringify(output, null, 2));
    console.log(`Output logged to ${fileName}`);
  } catch (error) {
    console.error(`Error logging output to file: ${error}`);
  }
};

logOutputToFile(routes, 'extracted_routes.json');
})