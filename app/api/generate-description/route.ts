import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

const generateDescSchema = z.object({
    name: z.string().min(1, "Nama produk wajib diisi"),
    category: z.string().optional(),
    rawDescription: z.string().optional(),
    platform: z.string().optional()
});

export async function POST(req: Request) {
    try {
        const rawBody = await req.json();
        const validation = generateDescSchema.safeParse(rawBody);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.issues[0]?.message || "Invalid input" }, 
                { status: 400 }
            );
        }

        const { name, category, rawDescription, platform } = validation.data;

        const apiKey = process.env.GEMINI_API_KEY || "";
        if (!apiKey) {
            return NextResponse.json({ error: "Gemini API Key is missing" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
Kamu adalah copywriter profesional khusus affiliate marketing Indonesia.
Buatkan deskripsi produk yang menarik dan persuasif berdasarkan informasi berikut:

NAMA PRODUK: ${name}
KATEGORI: ${category || "Umum"}
PLATFORM: ${platform || "E-commerce"}
DESKRIPSI MENTAH DARI TOKO:
${rawDescription || "(Tidak ada deskripsi dari toko)"}

INSTRUKSI:
1. Tulis dalam Bahasa Indonesia yang natural dan menarik
2. Buat 3-5 kalimat deskripsi persuasif yang cocok untuk iklan dan halaman produk
3. Highlight keunggulan dan manfaat produk
4. Gunakan emosi dan urgency marketing (tapi tetap natural, jangan spam)
5. JANGAN mengarang fitur yang tidak disebutkan di deskripsi mentah
6. Jika deskripsi mentah kosong, buat deskripsi umum berdasarkan nama produk dan kategori

FORMAT OUTPUT:
Kembalikan HANYA JSON object ini, tanpa backtick atau markdown:
{
  "description": "Deskripsi profesional di sini",
  "highlights": ["Keunggulan 1", "Keunggulan 2", "Keunggulan 3"],
  "shortTagline": "Tagline pendek untuk iklan (max 10 kata)"
}
`;

        const result = await model.generateContent(prompt);
        let text = result.response.text().trim();

        // Clean up potential markdown wrapping
        if (text.startsWith("\`\`\`")) {
            text = text.replace(/^\`\`\`(json)?/, "").replace(/\`\`\`$/, "").trim();
        }

        const parsed = JSON.parse(text);

        return NextResponse.json({
            description: parsed.description || "Deskripsi tidak tersedia.",
            highlights: parsed.highlights || [],
            shortTagline: parsed.shortTagline || "",
        });

    } catch (error) {
        console.error("Error generating description:", error);
        return NextResponse.json(
            { error: "Gagal generate deskripsi", details: String(error) },
            { status: 500 }
        );
    }
}
