import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const CONFIG_DIR = join(process.cwd(), '.data');
const CONFIG_FILE = join(CONFIG_DIR, 'storefront-config.json');

const defaultConfig = {
    storeName: "AffiliateHub",
    storeTagline: "Temukan produk terbaik dengan harga spesial",
    accentColor: "#8b5cf6",
    gridCols: "4",
    heroText: "Rekomendasi Produk Pilihan",
    heroSubtext: "Koleksi produk berkualitas dari berbagai marketplace terpercaya",
};

function readConfig() {
    try {
        if (existsSync(CONFIG_FILE)) {
            return JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
        }
    } catch {
        // ignore
    }
    return defaultConfig;
}

function writeConfig(config: any) {
    if (!existsSync(CONFIG_DIR)) {
        mkdirSync(CONFIG_DIR, { recursive: true });
    }
    writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export async function GET() {
    const config = readConfig();
    return NextResponse.json(config);
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const config = { ...defaultConfig, ...body };
        writeConfig(config);
        return NextResponse.json({ success: true, config });
    } catch {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
}
