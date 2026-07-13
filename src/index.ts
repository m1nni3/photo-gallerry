import { DurableObject } from "cloudflare:workers";
import { Hono } from "hono";

export class App extends DurableObject {
  private app = new Hono()
    .get("/api/properties", async (c) => {
      this.initDb();
      const rows = this.ctx.storage.sql
        .exec(`SELECT * FROM properties ORDER BY created_at DESC`)
        .toArray();
      return c.json(rows);
    })
    .post("/api/properties", async (c) => {
      this.initDb();
      const body = await c.req.json();
      const { title, imageUrl, location, price } = body;
      
      if (!title || !imageUrl) {
        return c.json({ error: "Missing required fields" }, 400);
      }

      this.ctx.storage.sql.exec(
        `INSERT INTO properties (title, imageUrl, location, price, created_at) VALUES (?, ?, ?, ?, ?)`,
        title,
        imageUrl,
        location || "",
        price || "",
        Date.now()
      );
      
      return c.json({ success: true }, 201);
    });

  private initDb() {
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS properties (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        imageUrl TEXT NOT NULL,
        location TEXT,
        price TEXT,
        created_at INTEGER
      )
    `);

    // Seed if empty
    const count = this.ctx.storage.sql.exec(`SELECT COUNT(*) as c FROM properties`).one().c;
    if (count === 0) {
      const seed = [
        {
          title: "The Glass Pavilion",
          imageUrl: "https://images.unsplash.com/photo-1600585154340-be6199f7a096?auto=format&fit=crop&q=80&w=1200",
          location: "Monte Vista, CA",
          price: "$4,250,000"
        },
        {
          title: "Stone & Cedar Retreat",
          imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200",
          location: "Aspen, CO",
          price: "$6,100,000"
        },
        {
          title: "Brutalist Coast House",
          imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200",
          location: "Big Sur, CA",
          price: "$12,000,000"
        },
        {
          title: "Minimalist Loft",
          imageUrl: "https://images.unsplash.com/photo-1600607687940-4e2a09695d51?auto=format&fit=crop&q=80&w=1200",
          location: "Tribeca, NY",
          price: "$3,800,000"
        },
        {
          title: "The Desert Nomad",
          imageUrl: "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?auto=format&fit=crop&q=80&w=1200",
          location: "Joshua Tree, AZ",
          price: "$1,200,000"
        },
         {
          title: "Nordic Lakehouse",
          imageUrl: "https://images.unsplash.com/photo-1500382017468-9049fee74a62?auto=format&fit=crop&q=80&w=1200",
          location: "Tampere, Finland",
          price: "€2,400,000"
        }
      ];

      for (const item of seed) {
        this.ctx.storage.sql.exec(
          `INSERT INTO properties (title, imageUrl, location, price, created_at) VALUES (?, ?, ?, ?, ?)`,
          item.title,
          item.imageUrl,
          item.location,
          item.price,
          Date.now()
        );
      }
    }
  }

  async fetch(request: Request) {
    return this.app.fetch(request);
  }
}
