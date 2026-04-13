import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

// Standardize the response format to match frontend interface
interface ParsedProduct {
    name: string;
    description: string;
    image: string;
    price: string;
    platform: string;
    mediaUrls: string[];
}

export async function POST(req: Request) {
    try {
        const { url } = await req.json();

        if (!url) {
            return NextResponse.json({ error: "URL is required" }, { status: 400 });
        }

        // In a real production app, this key should be in process.env.GEMINI_API_KEY
        // The user provided this key for testing purposes.
        const apiKey = process.env.GEMINI_API_KEY || "AIzaSyD-3wiuoRbGOxUiAScFcQzUWu_62_MegUU";

        if (!apiKey) {
            return NextResponse.json({ error: "Gemini API Key is missing" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
      You are an expert e-commerce data extractor.
      Read the content from the following product URL and extract information into a JSON format.
      
      URL: ${url}
      
      REQUIRED JSON FORMAT:
      {
        "name": "Full product name",
        "description": "A well-written product description (minimum 2 sentences, maximum 4 sentences) based on what the product is.",
        "price": "Price in original format (e.g. Rp 150.000)",
        "imageUrls": ["URL of the main product image", "URL of secondary image 1", "URL of secondary image 2"],
        "platform": "Shopee" or "Tokopedia" or "TikTok Shop" or "Unknown"
      }

      Return ONLY the raw JSON object string without any extra symbols, formatting, or markdown blocks.
    `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();

        // Sometimes Gemini wraps response in ```json ... ``` despite instructions
        let jsonString = responseText;
        if (jsonString.startsWith("\`\`\`")) {
            jsonString = jsonString.replace(/^\`\`\`(json)?/, "").replace(/\`\`\`$/, "").trim();
        }

        const parsedData = JSON.parse(jsonString);

        // Format to match what the frontend expects
        const finalData: ParsedProduct = {
            name: parsedData.name || "Unknown Product",
            description: parsedData.description || "No description available.",
            image: parsedData.imageUrls && parsedData.imageUrls.length > 0 ? parsedData.imageUrls[0] : "",
            price: parsedData.price || "Rp 0",
            platform: parsedData.platform || "Unknown",
            mediaUrls: parsedData.imageUrls || [],
        };

        return NextResponse.json(finalData);

    } catch (error) {
        console.error("Error parsing link with Gemini:", error);
        return NextResponse.json({ error: "Failed to parse product link", details: String(error) }, { status: 500 });
    }
}
