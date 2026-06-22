import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import helmet from "helmet";
import { PrismaClient } from "@prisma/client";
import { GoogleGenAI, Type } from "@google/genai";

let ai: GoogleGenAI | null = null;
function getGenAI() {
  if (!ai) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' }
      }
    });
  }
  return ai;
}

export const prisma = new PrismaClient();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(helmet({
    contentSecurityPolicy: false,
  }));
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "BGS API is running" });
  });

  app.post("/api/verify-payment", async (req, res) => {
    try {
      const { image, mimeType, amount, paymentMethod } = req.body;
      
      if (!image || !mimeType) {
        return res.status(400).json({ valid: false, message: "No image provided" });
      }
      
      const genAI = getGenAI();

      const response = await genAI.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            parts: [
              { inlineData: { mimeType, data: image } },
              { text: `This is a payment receipt screenshot for an e-commerce order. The selected payment method is ${paymentMethod} and the expected amount is Rs. ${amount}. Does this image appear to be a valid payment receipt for this transaction? Respond in JSON with two properties: 'valid' (boolean) and 'message' (string explaining why if invalid, or success message if valid).` }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              valid: { type: Type.BOOLEAN, description: "Whether the image is a valid payment receipt for the transaction" },
              message: { type: Type.STRING, description: "Explanation of why it is valid or invalid" }
            },
            required: ["valid", "message"]
          }
        }
      });

      const text = response.text;
      if (text) {
        const result = JSON.parse(text);
        res.json(result);
      } else {
        res.json({ valid: false, message: "Could not analyze the image." });
      }
    } catch (error: any) {
      console.error("Gemini Verification Error:", error);
      res.status(500).json({ valid: false, message: "Error verifying payment screenshot: " + (error.message || "Unknown error") });
    }
  });

  // Mock Products route for preview
  app.get("/api/products", async (req, res) => {
    try {
      // In a real env, we do: const products = await prisma.product.findMany({ include: { category: true }});
      // But since Prisma PG might not be connected in preview, we return dummy data if Prisma fails
      let products;
      try {
        products = await prisma.product.findMany({ include: { category: true }});
      } catch (err) {
        const adjs = ['Premium', 'Luxury', 'Classic', 'Modern', 'Elegant', 'Essential', 'Pro', 'Elite'];
        const nouns = ['Watch', 'Bag', 'Sunglasses', 'Perfume', 'Wallet', 'Shoes', 'Headphones', 'Speaker', 'Ring', 'Necklace'];
        const cats = ['Jewelry', 'Perfumes', 'Beauty', 'Electronics', 'Fashion', 'Accessories'];
        
        products = Array.from({ length: 2000 }).map((_, i) => {
          const adj = adjs[Math.floor(Math.random() * adjs.length)];
          const noun = nouns[Math.floor(Math.random() * nouns.length)];
          const cat = cats[Math.floor(Math.random() * cats.length)];
          const priceId = Math.floor(Math.random() * 50) + 10;
          return {
            id: `${i + 1}`,
            name: `${adj} ${noun} ${i + 1}`,
            price: priceId * 100,
            stock: Math.floor(Math.random() * 100),
            categoryId: `cat-${cat.toLowerCase()}`,
            images: [`https://picsum.photos/seed/product${i + 1}/400/400`],
            category: { name: cat },
          };
        });
      }
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  // Mock single product route
  app.get("/api/products/:id", async (req, res) => {
    try {
      const id = req.params.id;
      let product;
      try {
        product = await prisma.product.findUnique({ where: { id }, include: { category: true } });
      } catch (err) {}
      
      if (!product) {
        // Fallback to random generated product matching ID
        const numId = parseInt(id) || 1;
        const adjs = ['Premium', 'Luxury', 'Classic', 'Modern', 'Elegant', 'Essential', 'Pro', 'Elite'];
        const nouns = ['Watch', 'Bag', 'Sunglasses', 'Perfume', 'Wallet', 'Shoes', 'Headphones', 'Speaker', 'Ring', 'Necklace'];
        const cats = ['Jewelry', 'Perfumes', 'Beauty', 'Electronics', 'Fashion', 'Accessories'];
        
        const adj = adjs[numId % adjs.length];
        const noun = nouns[numId % nouns.length];
        const cat = cats[numId % cats.length];
        const priceId = (numId % 50) + 10;
        
        product = {
          id: `${numId}`,
          name: `${adj} ${noun} ${numId}`,
          price: priceId * 100,
          stock: (numId * 7) % 100,
          categoryId: `cat-${cat.toLowerCase()}`,
          images: [`https://picsum.photos/seed/product${numId}/400/400`],
          category: { name: cat },
        };
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
