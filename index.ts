#!/usr/bin/env bun
/**
 * Brave Search MCP Server
 * 
 * Simple web search tool using the Brave Search API.
 * 
 * Environment:
 *   BRAVE_API_KEY - Your Brave Search API key
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BRAVE_API_KEY = process.env.BRAVE_API_KEY || process.env.BRAVE_SEARCH_API_KEY;

if (!BRAVE_API_KEY) {
  console.error("BRAVE_API_KEY or BRAVE_SEARCH_API_KEY environment variable is required");
  process.exit(1);
}

interface BraveSearchResult {
  title: string;
  url: string;
  description: string;
}

interface BraveWebResult {
  title?: string;
  url?: string;
  description?: string;
}

interface BraveSearchResponse {
  web?: {
    results?: BraveWebResult[];
  };
}

async function braveSearch(query: string, count: number = 10): Promise<BraveSearchResult[]> {
  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", query);
  url.searchParams.set("count", String(count));

  const response = await fetch(url.toString(), {
    headers: {
      "Accept": "application/json",
      "X-Subscription-Token": BRAVE_API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error(`Brave API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json() as BraveSearchResponse;
  
  return (data.web?.results || []).map((result) => ({
    title: result.title || "",
    url: result.url || "",
    description: result.description || "",
  }));
}

const server = new McpServer({
  name: "brave-search",
  version: "1.0.0",
});

server.tool(
  "web_search",
  "Search the web using Brave Search. Returns titles, URLs, and descriptions of matching pages.",
  {
    query: z.string().describe("The search query"),
    count: z.number().optional().default(10).describe("Number of results to return (default: 10, max: 20)"),
  },
  async ({ query, count }) => {
    const results = await braveSearch(query, Math.min(count || 10, 20));
    
    const formatted = results.map((r, i) => 
      `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.description}`
    ).join("\n\n");

    return {
      content: [{ type: "text", text: formatted || "No results found." }],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
