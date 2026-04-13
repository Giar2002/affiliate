import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyD-3wiuoRbGOxUiAScFcQzUWu_62_MegUU");

async function parseLink() {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const url = "https://s.shopee.co.id/gL3iPvE12";

  const prompt = `
    You are an expert e-commerce data extractor.
    Your task is to visit the following product URL and extract information into a JSON format.
    
    URL: ${url}
    
    REQUIRED JSON FORMAT:
    {
      "name": "Full product name",
      "description": "A well-written product description (minimum 2 sentences, maximum 4 sentences) based on what the product is.",
      "price": "Price in Rupiah (e.g. Rp 150.000)",
      "imageUrls": ["URL of the main product image", "URL of secondary image 1", "URL of secondary image 2"],
      "platform": "Shopee" or "Tokopedia" or "TikTok Shop" or "Unknown"
    }

    Return ONLY the raw JSON string without any markdown blocks. Do not add \`\`\`json.
  `;

  try {
    const result = await model.generateContent(prompt);
    console.log("RESULT:");
    console.log(result.response.text());
  } catch (error) {
    console.error("ERROR:", error);
  }
}

parseLink();
