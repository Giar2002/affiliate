import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyD-3wiuoRbGOxUiAScFcQzUWu_62_MegUU");

async function listModels() {
    try {
        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyD-3wiuoRbGOxUiAScFcQzUWu_62_MegUU");
        const data = await res.json();
        console.log(data.models.map(m => m.name));
    } catch (e) {
        console.error(e);
    }
}

listModels();
