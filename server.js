require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const app = express();
app.use(cors());

// ── GDELT: free real-world event data, no key needed
async function fetchGDELT() {
  try {
    const url = "https://api.gdeltproject.org/api/v2/doc/doc?query=conflict%20OR%20protest%20OR%20attack&mode=artlist&maxrecords=10&format=json";
    const res = await axios.get(url);
    const articles = res.data.articles || [];
    return articles.map(a => ({
      id: Math.random().toString(36).slice(2),
      title: a.title,
      summary: "Source: " + a.domain + " — " + a.title,
      type: "geo",
      region: a.sourcecountry || "Unknown",
      threat: "med",
      sources: [a.domain],
      tags: ["gdelt", "realtime"],
      verified: 70,
      relevance: 75,
      threatScore: 50,
      impact: 60,
      ts: Date.now(),
      isNew: true
    }));
  } catch (e) {
    console.log("GDELT error:", e.message);
    return [];
  }
}

// ── NewsAPI: real headlines
async function fetchNews() {
  try {
    const key = process.env.NEWS_API_KEY;
    const url = `https://newsapi.org/v2/top-headlines?categories=politics,business&language=en&pageSize=10&apiKey=${key}`;
    const res = await axios.get(url);
    const articles = res.data.articles || [];
    return articles.map(a => ({
      id: Math.random().toString(36).slice(2),
      title: a.title,
      summary: a.description || a.title,
      type: "social",
      region: "Global",
      threat: "low",
      sources: [a.source.name],
      tags: ["newsapi", "headlines"],
      verified: 85,
      relevance: 80,
      threatScore: 20,
      impact: 50,
      ts: Date.now(),
      isNew: true
    }));
  } catch (e) {
    console.log("NewsAPI error:", e.message);
    return [];
  }
}

// ── Alpha Vantage: financial signals
async function fetchFinance() {
  try {
    const key = process.env.ALPHA_KEY;
    const url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&topics=economy_fiscal,financial_markets&apikey=${key}`;
    const res = await axios.get(url);
    const feed = res.data.feed || [];
    return feed.slice(0, 5).map(a => ({
      id: Math.random().toString(36).slice(2),
      title: a.title,
      summary: a.summary,
      type: "fin",
      region: "Global",
      threat: "low",
      sources: [a.source],
      tags: ["finance", "markets"],
      verified: 90,
      relevance: 85,
      threatScore: 30,
      impact: 70,
      ts: Date.now(),
      isNew: true
    }));
  } catch (e) {
    console.log("Finance error:", e.message);
    return [];
  }
}

// ── Main route: EchoGrid calls this to get real signals
app.get("/signals", async (req, res) => {
  console.log("Fetching real signals...");
  const [gdelt, news, finance] = await Promise.all([
    fetchGDELT(),
    fetchNews(),
    fetchFinance()
  ]);
  const all = [...gdelt, ...news, ...finance];
  console.log(`Returning ${all.length} real signals`);
  res.json(all);
});

app.listen(4000, () => {
  console.log("EchoGrid backend running at http://localhost:4000");
});