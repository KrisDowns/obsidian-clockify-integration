# Clockify Reports for Obsidian

A lightweight Obsidian plugin that renders beautiful Clockify time tracking reports directly inside your notes.

## Features

- **Summary Reports**: View aggregated time tracking data grouped by projects, clients, or tags
- **Detailed List Reports**: See individual time entries with descriptions, tags, and billable indicators
- **Flexible Date Ranges**: Query data from specific dates, relative ranges (past week, this month), or custom periods
- **Multiple Workspaces**: Support for separate work and learning/personal workspaces
- **Earnings Tracking**: Automatic calculation and display of billable earnings based on hourly rates
- **Clean UI**: Reports styled to match Obsidian's native interface with dark/light theme support

## Installation

### Manual Installation

1. Download the latest release from the [Releases](https://github.com/krisdowns/obsidian-clockify-integration/releases) page
2. Extract the files into your vault's plugins folder: `<vault>/.obsidian/plugins/obsidian-clockify-reports/`
3. Reload Obsidian
4. Enable the plugin in Settings → Community Plugins

### From Community Plugins (Coming Soon)

Search for "Clockify Reports" in Obsidian's Community Plugins browser.

## Setup

1. **Get Your Clockify API Key**
   - Log into your Clockify account
   - Go to Settings → Profile
   - Scroll down to find your API Key
   - Copy the key

2. **Configure the Plugin**
   - Open Obsidian Settings → Clockify Reports
   - Paste your API key
   - Click "Connect and fetch workspaces"
   - Select your work and learning workspaces from the dropdowns

## Usage

Create a code block with the language set to `clockify` and write a query:

### Basic Examples

**This week's summary:**
```clockify
SUMMARY this week
```

**Last 7 days as a detailed list:**
```clockify
LIST past 7 days
```

**Specific date:**
```clockify
SUMMARY 2024-12-15
```

**Date range:**
```clockify
SUMMARY FROM 2024-12-01 TO 2024-12-15
```

### Query Syntax

#### Report Types
- `SUMMARY` - Aggregated view grouped by projects (default)
- `LIST` - Detailed list of individual time entries

#### Date Ranges
- `this week` / `this month` / `this year` - Current period
- `past 7 days` / `past 2 weeks` / `past 3 months` - Relative ranges
- `2024-12-20` - Specific date (YYYY-MM-DD format)
- `FROM 2024-12-01 TO 2024-12-20` - Custom range

#### Grouping (Summary Reports Only)
- `GROUP BY projects` - Group by project (default)
- `GROUP BY clients` - Group by client
- `GROUP BY tags` - Group by tags

#### Workspace Selection
- `WORKSPACE work` - Use your work workspace (default)
- `WORKSPACE learning` - Use your learning/personal workspace

### Complete Examples

**Monthly summary grouped by clients:**
```clockify
SUMMARY this month GROUP BY clients
```

**Last quarter's work from learning workspace:**
```clockify
LIST past 3 months WORKSPACE learning
```

**Specific period grouped by tags:**
```clockify
SUMMARY FROM 2024-10-01 TO 2024-12-31 GROUP BY tags
```

## Report Features

### Summary Reports
- Project/client/tag names with color indicators
- Total time tracked per category
- Percentage breakdown
- Sortable by time tracked
- Earnings calculations for billable projects

### List Reports
- Grouped by project
- Individual entry descriptions
- Tags for each entry
- Billable indicators (✓)
- Time per entry
- Project totals
- Earnings per project (when applicable)

## Development

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Build from Source

```bash
# Clone the repository
git clone https://github.com/krisdowns/obsidian-clockify-integration.git
cd obsidian-clockify-integration

# Install dependencies
npm install

# Build the plugin
npm run build

# For development with hot reload
npm run dev
```

### Project Structure
```
src/
├── lib/
│   ├── config/          # Plugin settings
│   ├── model/           # Data models
│   ├── reports/         # Query parsing and handling
│   │   └── parser/      # Query language parser
│   ├── services/        # Clockify API integration
│   ├── ui/              # Svelte components
│   │   └── components/  # Reusable UI components
│   └── util/            # Helper functions
└── main.ts              # Plugin entry point
```

## Technologies

- **TypeScript** - Type-safe development
- **Svelte** - Reactive UI components
- **Vite** - Fast build tooling
- **Moment.js** - Date manipulation
- **Obsidian API** - Plugin integration

## Privacy & Security

- Your API key is stored locally in Obsidian's data folder
- All API requests go directly from your device to Clockify's servers
- No data is sent to third parties
- The plugin only requests read access to your time tracking data

## Troubleshooting

**Reports not loading:**
- Verify your API key is correct in settings
- Ensure workspaces are selected
- Check browser console (Ctrl+Shift+I) for error messages

**"Workspace not configured" error:**
- Click "Connect and fetch workspaces" in settings
- Select both work and learning workspaces

**Parsing errors:**
- Check query syntax matches the examples
- Dates must be in YYYY-MM-DD format
- Keywords are case-insensitive but must be spelled correctly

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the GPL-3.0-or-later License - see the LICENSE file for details.

## Acknowledgments

- Built for the [Obsidian](https://obsidian.md) community
- Integrates with [Clockify](https://clockify.me) time tracking
- Inspired by the need for seamless time tracking within note-taking workflows

## Support

- **Issues**: [GitHub Issues](https://github.com/krisdowns/obsidian-clockify-integration/issues)
- **Discussions**: [GitHub Discussions](https://github.com/krisdowns/obsidian-clockify-integration/discussions)

---

Made with ⏱️ by [krisdowns](https://github.com/krisdowns)
