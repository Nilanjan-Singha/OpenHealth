
import { GoogleGenAI, Type, FunctionDeclaration, Schema } from "@google/genai";
import { DrugDetails, GougeAnalysis, Pharmacy, DrugAnalysisResult, PharmacyEstimate, ReceiptAnalysisResult, Message, SimulationConfig, SupplyChainAnalysis, NationalAnalysis, NetworkAnalysisResult, GlobalReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to clean JSON output from markdown blocks or conversational text
const cleanJson = (text: string): string => {
  // 1. Try to match a markdown code block first
  const match = text.match(/```json\s*([\s\S]*?)\s*```/);
  if (match) return match[1];

  // 2. If no code block, try to extract the main JSON object
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1) {
      return text.substring(start, end + 1);
  }

  // 3. Fallback: just strip backticks
  return text.replace(/```json\n?|```/g, '').trim();
};

// --- MOCK DATA FOR DEMO ---
const MOCK_METFORMIN: DrugAnalysisResult = {
    details: {
        name: "Metformin HCl",
        dosage: "500mg Tablet",
        commonName: "Glucophage",
        useCase: "Type 2 Diabetes",
        pros: ["First-line treatment", "Very affordable", "Minimal side effects for most"],
        cons: ["Gastrointestinal issues", "Vitamin B12 deficiency risk"],
        averageNationalPrice: 4.00,
        description: "Metformin is the first-line medication for the treatment of type 2 diabetes. It helps control blood sugar levels and is one of the most widely prescribed drugs globally."
    },
    analysis: {
        riskScore: 12,
        explanation: "Metformin is a generic commodity drug. Prices are generally stable, but retail chains mark it up significantly (400%+) compared to wholesale clubs and independent pharmacies.",
        priceVolatility: 5,
        isSupplyChainIssue: false,
        marketStatus: "Competitive"
    },
    priceHistory: [
        { region: "National Avg (NADAC)", price: 1.20, date: "Today", isGouge: false },
        { region: "Local Avg", price: 8.50, date: "Today", isGouge: true }
    ],
    localPharmacies: [
        { name: "Costco Pharmacy", price: 3.89, address: "San Francisco, CA", type: "CHAIN", dealType: "CASH" },
        { name: "Mark's Independent Rx", price: 5.00, address: "San Francisco, CA", type: "INDEPENDENT", dealType: "CASH" },
        { name: "Walgreens", price: 18.99, address: "San Francisco, CA", type: "CHAIN", dealType: "INSURANCE" },
        { name: "CVS Pharmacy", price: 22.50, address: "San Francisco, CA", type: "CHAIN", dealType: "INSURANCE" }
    ],
    genericOptions: [],
    nationalAnalysis: {
        retailers: [
            { name: "Costco", estimatedPrice: 3.89, type: "BIG_BOX", note: "Membership pricing" },
            { name: "Walmart", estimatedPrice: 4.00, type: "BIG_BOX", note: "$4 List Program" },
            { name: "CVS", estimatedPrice: 22.50, type: "PHARMACY_CHAIN", note: "High cash price" },
            { name: "Walgreens", estimatedPrice: 18.99, type: "PHARMACY_CHAIN", note: "High cash price" }
        ],
        suggestion: "Always pay cash at big box stores or independents. Avoid insurance copays if > $5.",
        priceSpread: 18.61
    }
};

const MOCK_ATORVASTATIN: DrugAnalysisResult = {
    details: {
        name: "Atorvastatin Calcium",
        dosage: "20mg Tablet",
        commonName: "Lipitor",
        useCase: "High Cholesterol",
        pros: ["Reduces risk of heart attack", "Widely available generic", "Proven efficacy"],
        cons: ["Muscle pain", "Liver enzyme changes"],
        averageNationalPrice: 12.00,
        description: "Atorvastatin is a statin medication used to prevent cardiovascular disease in those at high risk and treat abnormal lipid levels."
    },
    analysis: {
        riskScore: 85,
        explanation: "Extreme price gouging detected. Major chains charge 500%+ over acquisition cost compared to wholesale clubs. This is a classic example of 'cash price' inflation.",
        priceVolatility: 65,
        isSupplyChainIssue: false,
        marketStatus: "Volatile"
    },
    priceHistory: [
        { region: "National Avg (NADAC)", price: 2.10, date: "Today", isGouge: false },
        { region: "Local Avg", price: 45.00, date: "Today", isGouge: true }
    ],
    localPharmacies: [
        { name: "Costco Pharmacy", price: 9.99, address: "San Francisco, CA", type: "CHAIN", dealType: "CASH" },
        { name: "Safeway Pharmacy", price: 15.40, address: "San Francisco, CA", type: "CHAIN", dealType: "CASH" },
        { name: "CVS Pharmacy", price: 65.99, address: "San Francisco, CA", type: "CHAIN", dealType: "INSURANCE" },
        { name: "Walgreens", price: 58.50, address: "San Francisco, CA", type: "CHAIN", dealType: "INSURANCE" }
    ],
    genericOptions: [
        { name: "Simvastatin", priceEstimate: 5.00, manufacturer: "Generic" },
        { name: "Rosuvastatin", priceEstimate: 12.00, manufacturer: "Generic" }
    ],
    nationalAnalysis: {
        retailers: [
            { name: "Costco", estimatedPrice: 9.99, type: "BIG_BOX", note: "Best value" },
            { name: "Mark Cuban Cost Plus", estimatedPrice: 6.20, type: "LAB_CORP", note: "Online only + shipping" },
            { name: "CVS", estimatedPrice: 65.99, type: "PHARMACY_CHAIN", note: "Severe markup" },
            { name: "Walgreens", estimatedPrice: 58.50, type: "PHARMACY_CHAIN", note: "Severe markup" }
        ],
        suggestion: "Do not use insurance unless copay is < $10. Switch to Costco or online mail order.",
        priceSpread: 56.00
    }
};

const MOCK_NETWORK_BS_PPO: NetworkAnalysisResult = {
    status: 'IN_NETWORK',
    confidenceScore: 98,
    providerName: 'General Directory Search',
    insurancePlan: 'Blue Shield PPO',
    verdictReason: 'Verified via Blue Shield CA Provider Directory (2025)',
    lastVerifiedDate: 'Today',
    searchType: 'GENERAL_DIRECTORY',
    estimatedCopay: '$20 - $40',
    alternatives: [
        { name: "Dr. Sarah Chen, MD", distance: "0.8 miles", estimatedCostRating: "MEDIUM", networkStatus: "IN_NETWORK" },
        { name: "UCSF Medical Center", distance: "1.2 miles", estimatedCostRating: "HIGH", networkStatus: "IN_NETWORK" },
        { name: "One Medical (Sutter)", distance: "0.5 miles", estimatedCostRating: "MEDIUM", networkStatus: "IN_NETWORK" },
        { name: "Dr. Mark Robinson, MD", distance: "1.5 miles", estimatedCostRating: "LOW", networkStatus: "IN_NETWORK" },
        { name: "Saint Francis Memorial", distance: "0.9 miles", estimatedCostRating: "HIGH", networkStatus: "IN_NETWORK" }
    ]
};

// --- 1. Drug Analysis & Real-Time Price Search ---

export const getDrugDetails = async (query: string, location: string): Promise<DrugAnalysisResult> => {
  const q = query.toLowerCase();
  
  // DEMO INTERCEPT: Mock Data for Specific Queries
  if (q.includes('metamorfin') || q.includes('metformin')) {
      return new Promise(resolve => setTimeout(() => resolve(MOCK_METFORMIN), 1500));
  }
  if (q.includes('atorvastatin') || q.includes('lipitor')) {
      return new Promise(resolve => setTimeout(() => resolve(MOCK_ATORVASTATIN), 1500));
  }

  // Use gemini-2.5-flash for speed and search capability
  const prompt = `Perform a deep market analysis for the drug "${query}" in the location "${location}" (Zip Code or City).
    
    TASKS:
    1. Use Google Search to find REAL, current cash/coupon prices for this specific drug at 10-12 different pharmacies in ${location} (e.g., CVS, Walgreens, Rite Aid, Walmart, Costco, Local Independents, Grocery Pharmacies).
    2. Search for the latest "NADAC" (National Average Drug Acquisition Cost) to establish a baseline.
    3. Compile a specific list of these pharmacies sorted from LOWEST price to HIGHEST price.
    4. Identify generic alternatives if the query is a brand name.
    5. Perform a NATIONAL ANALYSIS: Compare estimated cash prices at major national retailers (Costco, Walmart, CVS, Walgreens) to find the best general strategy for this drug.
    
    OUTPUT:
    Return ONLY a VALID JSON object (no markdown, no intro text) with this structure:
    {
      "details": {
        "name": "string (Standardized Name)",
        "dosage": "string",
        "commonName": "string",
        "useCase": "string",
        "pros": ["string"],
        "cons": ["string"],
        "averageNationalPrice": number (The NADAC or estimated national avg),
        "description": "string (Short summary)"
      },
      "analysis": {
        "riskScore": number (0-100, high score = high gouge risk),
        "explanation": "string (Cite specific price differences found in search)",
        "priceVolatility": number (Percentage variance found),
        "isSupplyChainIssue": boolean,
        "marketStatus": "Competitive" | "Monopolistic" | "Volatile"
      },
      "priceHistory": [
        { "region": "National Avg (NADAC)", "price": number, "date": "Today", "isGouge": false },
        { "region": "Local Avg", "price": number, "date": "Today", "isGouge": boolean }
      ],
      "localPharmacies": [
        {
           "name": "string (Pharmacy Name)",
           "price": number (The found price),
           "address": "string (Approximation or City)",
           "type": "CHAIN" | "INDEPENDENT" | "MAIL_ORDER",
           "dealType": "COUPON" | "CASH" | "INSURANCE"
        }
      ],
      "genericOptions": [
        { "name": "string", "priceEstimate": number, "manufacturer": "string" }
      ],
      "nationalAnalysis": {
         "retailers": [
            { "name": "Costco", "estimatedPrice": number, "type": "BIG_BOX", "note": "string" },
            { "name": "Walmart", "estimatedPrice": number, "type": "BIG_BOX", "note": "string" },
            { "name": "CVS", "estimatedPrice": number, "type": "PHARMACY_CHAIN", "note": "string" },
            { "name": "Walgreens", "estimatedPrice": number, "type": "PHARMACY_CHAIN", "note": "string" }
         ],
         "suggestion": "string (Strategic advice on where to buy)",
         "priceSpread": number
      }
    }`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }]
      // responseMimeType cannot be used with tools
    }
  });

  try {
      const text = cleanJson(response.text || "{}");
      return JSON.parse(text) as DrugAnalysisResult;
  } catch (e) {
      console.error("Failed to parse analysis JSON", e);
      throw new Error("Analysis failed");
  }
};

// --- 2. Lab Test Intelligence ---

export const getLabDetails = async (query: string, location: string): Promise<DrugAnalysisResult> => {
    const prompt = `Analyze the medical lab test "${query}" for pricing in "${location}".
      
      TASKS:
      1. Convert the test name to the correct CPT CODE.
      2. Find the CMS Clinical Lab Fee Schedule (CLFS) limit for this CPT code (National Limit Amount).
      3. Search for estimated cash prices at major labs (Quest Diagnostics, LabCorp) and hospital outpatient departments in ${location}.
      4. Suggest if a walk-in lab or hospital is better.
      
      OUTPUT:
      Return ONLY a VALID JSON object matching the DrugAnalysisResult structure but adapted for labs:
      {
        "details": {
          "name": "string (Test Name)",
          "dosage": "string (The CPT Code)",
          "commonName": "string",
          "useCase": "string (Clinical purpose)",
          "pros": ["string"],
          "cons": ["string"],
          "averageNationalPrice": number (The CMS CLFS Limit),
          "description": "string"
        },
        "analysis": {
          "riskScore": number,
          "explanation": "string",
          "priceVolatility": number,
          "isSupplyChainIssue": boolean,
          "marketStatus": "Competitive"
        },
        "priceHistory": [
           { "region": "CMS Limit", "price": number, "date": "2024", "isGouge": false },
           { "region": "Hospital Avg", "price": number, "date": "Est", "isGouge": true }
        ],
        "localPharmacies": [
          {
             "name": "string (Lab Name)",
             "price": number,
             "address": "string",
             "type": "LAB",
             "dealType": "CASH"
          }
        ],
        "genericOptions": [],
        "nationalAnalysis": {
           "retailers": [
              { "name": "Quest Diagnostics", "estimatedPrice": number, "type": "LAB_CORP", "note": "string" },
              { "name": "LabCorp", "estimatedPrice": number, "type": "LAB_CORP", "note": "string" }
           ],
           "suggestion": "string",
           "priceSpread": number
        }
      }`;
  
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
        // responseMimeType cannot be used with tools
      }
    });
  
    try {
        const text = cleanJson(response.text || "{}");
        return JSON.parse(text) as DrugAnalysisResult;
    } catch (e) {
        console.error(e);
        throw new Error("Lab analysis failed");
    }
  };

// --- 3. Predictive Supply Chain (Thinking Mode) ---

export const getSupplyChainPrediction = async (drugName: string, currentPrice: number): Promise<SupplyChainAnalysis> => {
    // Uses gemini-3-pro-preview with Thinking Budget for complex reasoning
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Analyze the global supply chain stability for "${drugName}". 
        Consider recent FDA shortage lists, manufacturing delays (e.g., in India/China active ingredient hubs), and seasonal demand spikes.
        
        Generate a 6-month synthetic forecast for Price and Stock Levels.
        Determine a "Risk Level" (LOW, MODERATE, HIGH, CRITICAL).
        Predict a shortage probability (0-100).
        
        Output JSON:
        {
            "riskLevel": "LOW" | "MODERATE" | "HIGH" | "CRITICAL",
            "shortageProbability": number,
            "predictedShortageDate": "string or null",
            "rootCause": "string (e.g. 'API shortage in Gujarat' or 'Increased demand')",
            "advisory": "string (e.g. 'Refill 90-day supply now')",
            "trends": [
                { "month": "Month 1", "stockLevel": number (0-100), "projectedPrice": number },
                ... (6 months)
            ]
        }`,
        config: {
            thinkingConfig: { thinkingBudget: 32768 },
            responseMimeType: "application/json"
        }
    });

    try {
        const text = cleanJson(response.text || "{}");
        return JSON.parse(text) as SupplyChainAnalysis;
    } catch (e) {
        // Fallback if thinking fails to output clean JSON
        return {
            riskLevel: "MODERATE",
            shortageProbability: 45,
            predictedShortageDate: null,
            rootCause: "Data insufficient for precise prediction.",
            advisory: "Monitor local stock.",
            trends: []
        };
    }
};


// --- 4. Geospatial Logic (Maps) ---

export const findPharmacies = async (query: string, location: string): Promise<Pharmacy[]> => {
    // 1. Get raw locations via Google Maps tool
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Find pharmacies in ${location} that sell ${query}.`,
        config: {
            tools: [{ googleMaps: {} }]
        }
    });

    // 2. The tool returns grounding chunks. We process them into our Pharmacy interface.
    // Note: Since we can't directly access the internal tool return in this mock, 
    // we instruct the model to format the found grounding data into JSON.
    
    const extractionPrompt = `Based on the maps data you just found, return a JSON array of pharmacies.
    Format: [{ "name": "string", "address": "string", "price": 0, "rating": 4.5, "lat": 0, "lng": 0, "isIndie": boolean, "accessibility": boolean, "equityScore": 0, "gougeLevel": "LOW" }]
    Assume "price" is 0 if not known (we will fill it from search data later).
    Mark "isIndie" true if it's not CVS/Walgreens/Walmart.
    IMPORTANT: Ensure 'lat' and 'lng' are valid numbers.`;
    
    const formattingResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            { role: 'user', parts: [{ text: `Find pharmacies in ${location}` }] },
            { role: 'model', parts: [{ text: response.text }] }, // Inject the tool output context
            { role: 'user', parts: [{ text: extractionPrompt }] }
        ],
        config: { responseMimeType: "application/json" }
    });
    
    try {
        const text = cleanJson(formattingResponse.text || "[]");
        const results = JSON.parse(text) as Pharmacy[];
        // Filter out invalid coordinates to prevent crashes
        return results.filter(p => p && typeof p.lat === 'number' && typeof p.lng === 'number');
    } catch (e) {
        return [];
    }
};

export const mapPharmaciesToCoordinates = async (location: string, pharmacies: PharmacyEstimate[]): Promise<Pharmacy[]> => {
    // Matches the analysis results to real map coordinates using Google Maps
    const listStr = JSON.stringify(pharmacies.map(p => ({ name: p.name, address: p.address, price: p.price })));
    
    const prompt = `I have a list of pharmacies/labs in "${location}" with analysis data: ${listStr}.
    
    Use Google Maps to find the exact location (Latitude/Longitude) for each of these.
    
    Output a JSON array of objects merging the input data with coordinates:
    [{
       "name": "string",
       "address": "string", 
       "price": number,
       "lat": number,
       "lng": number,
       "isIndie": boolean,
       "gougeLevel": "LOW" | "MEDIUM" | "HIGH",
       "isRecommended": boolean (mark true for lowest price)
    }]
    IMPORTANT: You MUST provide valid 'lat' and 'lng' numbers for every location.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleMaps: {} }]
        }
    });

    try {
        const text = cleanJson(response.text || "[]");
        const results = JSON.parse(text) as Pharmacy[];
        return results.filter(p => p && typeof p.lat === 'number' && typeof p.lng === 'number');
    } catch (e) {
        console.error(e);
        return [];
    }
};

export const analyzePharmacyRoutes = async (origin: string, candidates: PharmacyEstimate[]): Promise<Pharmacy[]> => {
    // This function optimizes the route selection based on user's current location vs pharmacy list
    const candidatesStr = JSON.stringify(candidates.map(c => ({ name: c.name, address: c.address, price: c.price })));
    
    const prompt = `I am currently starting at: "${origin}".
    I need to purchase medication at one of these pharmacies: ${candidatesStr}.
    
    TASKS:
    1. Use Google Maps to find the DRIVING distance and duration from "${origin}" to EACH of these specific pharmacies.
    2. Act as a Logistics Optimizer:
       - Weigh the "Price" vs "Distance/Time". 
       - Is it worth driving 15 extra minutes to save $10? (Usually yes, but explain).
       - Is the closest one extremely expensive?
    
    OUTPUT:
    Return a JSON array of objects merging the input data with the route analysis:
    [{
       "name": "string (Matches input)",
       "address": "string (Full address found via Maps)",
       "price": number,
       "lat": number,
       "lng": number,
       "distance": "string (e.g. 2.4 mi)",
       "duration": "string (e.g. 8 mins)",
       "hours": "string (e.g. Open until 9PM)",
       "aiReasoning": "string (e.g. 'Best Value: Save $20 for 5 min extra drive' or 'Closest Option')",
       "isRecommended": boolean (Mark true for the best trade-off),
       "gougeLevel": "LOW" | "MEDIUM" | "HIGH",
       "isIndie": boolean
    }]
    IMPORTANT: You MUST provide valid 'lat' and 'lng' numbers for every location so I can plot them.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleMaps: {} }]
            // responseMimeType cannot be used with tools
        }
    });

    try {
        const text = cleanJson(response.text || "[]");
        const results = JSON.parse(text) as Pharmacy[];
        // Filter out invalid coordinates to prevent crashes
        return results.filter(p => p && typeof p.lat === 'number' && typeof p.lng === 'number');
    } catch (e) {
        console.error("Route analysis failed", e);
        return [];
    }
};

// --- 5. Visual AI (Images & OCR) ---

export const generateDrugImage = async (prompt: string): Promise<string> => {
    // Generate an image representation
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: `Create a clean, photorealistic medical product shot on a white background: ${prompt}` }]
        },
        config: {
             imageConfig: { aspectRatio: '16:9' }
        }
    });
    
    // Extract base64 image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    return ''; // Fallback
};

export const identifyDrugFromImage = async (base64Image: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
                { text: "Identify the drug name and dosage visible in this image. Return ONLY the name and dosage string. If unsure, return 'Unknown'." }
            ]
        }
    });
    return response.text?.trim() || 'Unknown';
};

// --- 6. Receipt & Bill Analysis (Fraud Detection) ---

export const analyzeReceipt = async (base64Image: string): Promise<ReceiptAnalysisResult> => {
    const prompt = `Analyze this image. It is one of: 'RX' (Pharmacy Receipt), 'MEDICAL_BILL', 'PRESCRIPTION' (Script), or 'LAB_ORDER'.

    Return a JSON object with this EXACT structure:
    {
      "type": "RX" | "MEDICAL_BILL" | "PRESCRIPTION" | "LAB_ORDER",
      "merchant": "string (Provider/Pharmacy Name)",
      "date": "string",
      "total": number (0 if not applicable),
      "insights": ["string (Analysis of costs, fraud flags, or warnings)"],
      
      // IF RX (Receipt) - DO NOT leave this empty if it is a receipt:
      "items": [ { "drugName": "string", "qty": "string", "price": number, "isCovered": boolean, "potentialSavings": "string" } ],

      // IF MEDICAL_BILL:
      "billingCodes": [ 
        { 
          "code": "string (CPT/HCPCS)", 
          "description": "string", 
          "charge": number, 
          "expectedRate": number,
          "flagged": boolean (true if upcoding/unbundling suspected), 
          "flagReason": "string" 
        } 
      ],

      // IF PRESCRIPTION:
      "rxDetails": [ { "drugName": "string", "dosage": "string", "instructions": "string", "commonUses": "string", "warnings": ["string"], "genericAvailable": boolean } ],

      // IF LAB_ORDER:
      "labDetails": [ { "testName": "string", "cptCode": "string", "clinicalUse": "string", "instructions": "string" } ]
    }
    
    IMPORTANT: If the type is 'RX', you MUST populate the 'items' array. If the type is 'MEDICAL_BILL', you MUST populate 'billingCodes'.`;

    // Uses Thinking Mode to audit bills
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
            parts: [
                { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
                { text: prompt }
            ]
        },
        config: {
            thinkingConfig: { thinkingBudget: 16000 },
            responseMimeType: "application/json"
        }
    });

    try {
        const text = cleanJson(response.text || "{}");
        return JSON.parse(text) as ReceiptAnalysisResult;
    } catch (e) {
        throw new Error("Document analysis failed");
    }
};

// --- 7. Network Checker (Updated for Directory Search) ---

export const checkNetworkStatus = async (carrier: string, plan: string, provider: string, zip: string): Promise<NetworkAnalysisResult> => {
    const isGeneralSearch = !provider || provider.trim() === '';
    
    // DEMO INTERCEPT: Mock Data for Blue Shield PPO 94102
    if ((carrier.toLowerCase().includes('blue') && carrier.toLowerCase().includes('shield')) || plan.toLowerCase().includes('ppo')) {
         if (zip.includes('94102')) {
             return new Promise(resolve => setTimeout(() => resolve(MOCK_NETWORK_BS_PPO), 1500));
         }
    }

    const specificPrompt = `Check if "${provider}" is In-Network for "${carrier} ${plan}" in "${zip}".
        
    TASKS:
    1. Use Google Search to find the provider's official "Accepted Insurance" page or the carrier's directory for this location.
    2. Look for keywords like "PPO", "HMO", "Tier 1", "In-Network".
    3. Check for recent news about contract disputes between ${carrier} and ${provider}.
    4. Find 3 alternative in-network providers nearby if possible.
    
    OUTPUT:
    Return ONLY a VALID JSON object (no markdown, no conversation).
    {
       "status": "IN_NETWORK" | "OUT_OF_NETWORK" | "UNCERTAIN",
       "confidenceScore": number (0-100),
       "providerName": "${provider}",
       "insurancePlan": "${carrier} ${plan}",
       "verdictReason": "string (e.g. 'Listed on Mount Sinai Accepted Plans page as of 2024')",
       "estimatedCopay": "string (e.g. '$20-50')",
       "lastVerifiedDate": "string (Today's date)",
       "searchType": "SPECIFIC_PROVIDER",
       "alternatives": [
          { "name": "string", "distance": "string", "estimatedCostRating": "LOW" | "MEDIUM", "networkStatus": "IN_NETWORK" }
       ]
    }`;

    const generalPrompt = `Find In-Network providers (Doctors, Clinics, Hospitals) for Insurance "${carrier} ${plan}" in Zip Code "${zip}".
    
    TASKS:
    1. Search the carrier's directory or reputable aggregators (Zocdoc, Healthgrades) for providers in ${zip} that accept this specific plan.
    2. List at least 5-8 providers with their details.
    
    OUTPUT:
    Return ONLY a VALID JSON object (no markdown, no conversation).
    {
       "status": "IN_NETWORK",
       "confidenceScore": number (0-100 based on data quality),
       "providerName": "General Directory Search",
       "insurancePlan": "${carrier} ${plan}",
       "verdictReason": "Found providers in the requested area",
       "lastVerifiedDate": "string",
       "searchType": "GENERAL_DIRECTORY",
       "alternatives": [
          { "name": "string", "distance": "string", "estimatedCostRating": "MEDIUM", "networkStatus": "IN_NETWORK" }
       ]
    }`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: isGeneralSearch ? generalPrompt : specificPrompt,
        config: {
            tools: [{ googleSearch: {} }]
            // responseMimeType cannot be used with tools
        }
    });

    try {
        const text = cleanJson(response.text || "{}");
        return JSON.parse(text) as NetworkAnalysisResult;
    } catch (e) {
        console.error("Network check failed", e);
        throw new Error("Network analysis failed");
    }
};

// --- 8. Advocacy & Simulation ---

export const generateAdvocacyMessage = async (history: Message[], userInput: string, config: SimulationConfig): Promise<string> => {
    const prompt = `Roleplay simulation. You are a ${config.opponent} (Pharmacist/Insurer). 
    The user is negotiating drug prices. 
    Current Scenario: ${config.scenario}.
    User Tone Strategy: ${config.tone}.
    User just said: "${userInput}".
    
    Respond realistically. If the user makes a good point about NADAC or laws, concede slightly. If they are rude, be defensive. Keep response under 50 words.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt // Simplified for this context, ideally would pass full history
    });
    return response.text || "...";
};

export const generateUserSuggestion = async (history: Message[], config: SimulationConfig): Promise<string> => {
    const prompt = `The user needs help responding to the ${config.opponent}.
    Based on the conversation history, generate a strategic, ${config.tone} response for the user to say next.
    If 'DATA_DRIVEN', cite NADAC or generic availability.
    If 'EMPATHETIC', appeal to patient hardship.
    Return ONLY the suggested response text.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text || "";
};

export const generateAppealLetter = async (drug: string, price: number, insurer: string, reason: string): Promise<string> => {
    const prompt = `Write a formal insurance appeal letter for the drug "${drug}" costing $${price}.
    Recipient: ${insurer}.
    Reason for dispute: ${reason}.
    
    Include:
    - Citation of the "No Surprises Act" if relevant.
    - Demand for transparency.
    - Professional, firm tone.
    - Placeholders for [Patient Name], [Policy ID], [Date].`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text || "";
};

// --- 9. Global Reporting (Live Feed) ---

export const getGlobalReports = async (): Promise<GlobalReport> => {
    const prompt = `Generate a realistic "Global Healthcare Intelligence" report JSON based on current pharmaceutical trends.

    TASKS:
    1. TRENDS: Identify 5 drugs with high price variance. Compare "avgPrice" (Retail) vs "fairPrice" (International/NADAC).
    2. SHORTAGES: Identify 5 drugs currently at risk of supply chain shortage. Give them a "score" (0-100) where 100 is critical shortage.
    3. WATCHLIST: Generate 3 realistic medical facility anonymized profiles (e.g. "Metro General Hospital", "Summit Urgent Care") with a "complaints" count (50-200) and a "flag" (e.g. "Surprise Billing", "Upcoding", "Price Transparency").

    OUTPUT JSON:
    {
      "trends": [{ "name": "string", "avgPrice": number, "fairPrice": number }],
      "shortages": [{ "subject": "string", "score": number }],
      "watchlist": [{ "name": "string", "complaints": number, "flag": "string" }]
    }`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
    });

    try {
        const text = cleanJson(response.text || "{}");
        return JSON.parse(text) as GlobalReport;
    } catch (e) {
        console.error("Report generation failed", e);
        throw new Error("Failed to generate reports");
    }
};
