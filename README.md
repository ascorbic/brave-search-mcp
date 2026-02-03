# brave-search-mcp

Simple MCP server for web search using the [Brave Search API](https://brave.com/search/api/).

## Setup

1. Get a Brave Search API key from https://brave.com/search/api/
2. Install dependencies: `bun install`

## Add to OpenCode

Add to `~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "brave-search": {
      "type": "local",
      "command": ["bun", "run", "/path/to/brave-search-mcp/index.ts"],
      "environment": {
        "BRAVE_SEARCH_API_KEY": "your-api-key"
      },
      "enabled": true
    }
  }
}
```

## Add to Claude Code

Add to `~/.claude/settings.json`:

```json
{
  "mcpServers": {
    "brave-search": {
      "command": "bun",
      "args": ["run", "/path/to/brave-search-mcp/index.ts"],
      "env": {
        "BRAVE_SEARCH_API_KEY": "your-api-key"
      }
    }
  }
}
```

## Tools

- `web_search` - Search the web. Returns titles, URLs, and descriptions.
