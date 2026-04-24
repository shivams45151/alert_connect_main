import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { mockAlerts } from "../frontend/src/data/alerts.ts";

const app = express();
app.use(cors());
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.SUPABASE_KEY ?? "";
const usingSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);
const supabase = usingSupabase
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false },
    })
  : null;

const ALERTS_TABLE = "alerts";
let fallbackAlerts = [...mockAlerts];

const normalizeAlert = (record: any) => {
  if (!record) return record;
  if (typeof record.coords === "string") {
    try {
      record.coords = JSON.parse(record.coords);
    } catch {
      // keep raw value
    }
  }
  return record;
};

app.get("/api/alerts", async (req, res) => {
  try {
    if (usingSupabase && supabase) {
      const { data, error } = await supabase
        .from(ALERTS_TABLE)
        .select("*")
        .order("timestamp", { ascending: false });
      if (error) throw error;
      return res.json({ alerts: (data ?? []).map(normalizeAlert) });
    }

    return res.json({ alerts: fallbackAlerts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to fetch alerts" });
  }
});

app.post("/api/alerts", async (req, res) => {
  try {
    const { title, description, location, severity } = req.body;
    if (!title || !description || !location || !severity) {
      return res.status(400).json({ error: "Missing required alert fields" });
    }

    const newAlert = {
      id: `ALT-${Date.now()}`,
      title,
      description,
      location,
      coords: { x: 30 + Math.random() * 40, y: 25 + Math.random() * 40 },
      timestamp: new Date().toISOString(),
      severity,
      sources: ["Police"],
      status: "pending",
      category: "Health",
    };

    if (usingSupabase && supabase) {
      const { data, error } = await supabase.from(ALERTS_TABLE).insert([newAlert]).select().single();
      if (error) throw error;
      return res.status(201).json({ alert: normalizeAlert(data) });
    }

    fallbackAlerts = [newAlert, ...fallbackAlerts];
    return res.status(201).json({ alert: newAlert });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to create alert" });
  }
});

app.patch("/api/alerts/:id/verify", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: "Alert id is required" });
    }

    if (usingSupabase && supabase) {
      const { data: existing, error: selectError } = await supabase
        .from(ALERTS_TABLE)
        .select("sources,status")
        .eq("id", id)
        .single();
      if (selectError) throw selectError;

      const sources = Array.isArray(existing.sources)
        ? Array.from(new Set([...existing.sources, "Government"]))
        : ["Government"];
      const status = sources.length >= 2 ? "verified" : existing.status;

      const { data, error: updateError } = await supabase
        .from(ALERTS_TABLE)
        .update({ sources, status })
        .eq("id", id)
        .select()
        .single();
      if (updateError) throw updateError;
      return res.json({ alert: normalizeAlert(data) });
    }

    fallbackAlerts = fallbackAlerts.map((alert) => {
      if (alert.id !== id) return alert;
      const sources = Array.from(new Set([...(alert.sources ?? []), "Government"]));
      return {
        ...alert,
        sources,
        status: sources.length >= 2 ? "verified" : alert.status,
      };
    });

    const updated = fallbackAlerts.find((alert) => alert.id === id);
    if (!updated) {
      return res.status(404).json({ error: "Alert not found" });
    }
    return res.json({ alert: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to verify alert" });
  }
});

if (process.env.NODE_ENV === "production") {
  const distPath = path.join(process.cwd(), "frontend", "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
}

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  if (usingSupabase) {
    console.log("Supabase integration enabled.");
  } else {
    console.log("Supabase not configured. Using fallback alert data.");
  }
});
