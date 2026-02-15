# CodeGraphContext MCP Usage Rules

**STATUS: DISABLED** — CodeGraphContext MCP is currently disabled in `mcp.json` because the repo is small. Re-enable if codebase grows significantly (100+ files).

## Token Optimization Strategy (for when re-enabled)
Use CodeGraphContext graph queries BEFORE reading files to minimize token usage:

### 1. Finding Code
Instead of reading files to find a function, use:
- `find_code` with name/pattern to locate functions, classes, components
- Returns file path + line number without reading entire files

### 2. Understanding Dependencies
Instead of grep/reading imports manually, use:
- `analyze_code_relationships` to see what a module imports/exports
- Shows the dependency graph without reading source

### 3. Impact Analysis
Before modifying code, use:
- `analyze_code_relationships` on the target file to see what depends on it
- Prevents breaking downstream consumers

### 4. Refactoring Help
- `find_dead_code` to identify safe-to-remove exports
- `find_most_complex_functions` to prioritize refactoring targets
- `calculate_cyclomatic_complexity` for specific function analysis

### 5. Direct Graph Queries
Use `execute_cypher_query` for custom analysis:
```cypher
# Find all components
MATCH (n:Function) WHERE n.name STARTS WITH 'render' RETURN n.name, n.file_path

# Find all imports of a module
MATCH (a)-[:IMPORTS]->(b) WHERE b.name = 'progressTracker' RETURN a.name, a.file_path

# Find all exported functions from a file
MATCH (n:Function)-[:DEFINED_IN]->(f:File) WHERE f.path CONTAINS 'utils' RETURN n.name, f.path
```

## Workflow
1. User asks to modify/add feature
2. Query graph to understand current structure
3. Read only the specific files/sections needed
4. Make targeted changes
5. Query graph to verify no broken dependencies

## Available MCP Tools
- `add_code_to_graph` - Index new/changed files
- `find_code` - Search by name/pattern
- `analyze_code_relationships` - Dependency analysis
- `find_dead_code` - Unused export detection
- `execute_cypher_query` - Direct Cypher queries
- `calculate_cyclomatic_complexity` - Complexity metrics
- `find_most_complex_functions` - Complexity ranking
- `list_indexed_repositories` - See indexed repos
- `watch_directory` / `unwatch_directory` - Auto-indexing
- `visualize_graph_query` - Visual graph output
