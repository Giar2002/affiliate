import * as cheerio from "cheerio";

async function fetchShopee() {
    const url = "https://s.shopee.co.id/gL3iPvE12";
    try {
        const res = await fetch(url, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
            }
        });

        const html = await res.text();
        const $ = cheerio.load(html);

        // Check for bot protection or title
        console.log("TITLE:", $("title").text());

        // Print all meta tags
        const metas = [];
        $("meta").each((i, el) => {
            metas.push({
                property: $(el).attr("property") || $(el).attr("name"),
                content: $(el).attr("content")
            });
        });
        console.log("METAS:", metas.slice(0, 10)); // just first 10

        // Look for application/ld+json which often has product data
        const ldjson = $('script[type="application/ld+json"]').html();
        console.log("LD JSON:", ldjson ? ldjson.slice(0, 200) + "..." : "Not found");

    } catch (error) {
        console.error("Error:", error);
    }
}

fetchShopee();
