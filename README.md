# Clockify Reports for Obsidian

A lightweight Obsidian plugin that renders beautiful Clockify time tracking reports directly inside your notes.

## Features

- **Summary Reports**: View aggregated time tracking data grouped by projects, clients, or tags
- **Detailed List Reports**: See individual time entries with descriptions, tags, and local earnings
- **Flexible Date Ranges**: Query data from specific dates, relative ranges (past week, this month), or custom periods
- **Multiple Workspaces**: Support for separate work and learning/personal workspaces
- **Earnings Tracking**: Local USD earnings from work project names
- **Clean UI**: Reports styled to match Obsidian's native interface with dark/light theme support

## Installation

### Manual Installation

1. Download the latest release from the [Releases](https://github.com/krisdowns/obsidian-clockify-integration/releases) page
2. Extract the files into your vault's plugins folder: `<vault>/.obsidian/plugins/obsidian-clockify-reports/`
3. Reload Obsidian
4. Enable the plugin in Settings → Community Plugins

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
- Earnings per group and for the period in work reports

### List Reports
- Grouped by project
- Individual entry descriptions
- Tags for each entry
- Earnings per rated work entry
- Time per entry
- Project totals
- Earnings per project (when applicable)

## Local earnings in 0.2.0

Select the paid workspace under **Work Workspace**. Include one USD rate in each paid project name, such as `$28/hr`, `$28.00/hr` or `Editing ($28.50/hr)`. Existing note queries still work. Learning queries hide all earnings even if the workspace selections coincide.

- Both reports use the signed-in user's paginated, hydrated time entries. The previous Reports API summary grouped entries before the plugin could apply different project rates within a client or tag. It also lacked an explicit current-user filter. Local grouping removes that dependency. Free-plan access to the summary endpoint has not been confirmed. No Clockify billing fields are required.
- The plugin requests the current user and pages of 200 entries per report. Project and client summaries also look up clients when only IDs are available. Large periods or many open notes can hit request limits. No responses are cached.
- Completed entries use elapsed time between timestamps, including seconds, clipped to the note's local date range. Running timers, invalid intervals and duplicate IDs are skipped. Reopen the report after stopping a timer. Boundary entries can only be included if Clockify returns them.
- Missing projects, unrecognized rates and multiple rate tokens appear as **Unrated**. Their time counts. Mixed totals say **rated only**. Archived projects count when Clockify supplies their names. Renaming a project can change past estimates.
- A multi-tag entry contributes its full time to each tag, so percentages can exceed 100% in aggregate. Earnings are divided equally among distinct tags. Period totals count each entry once. Amounts round independently to cents for display, so displayed rows can differ from their total by a cent.

### Manual checks on a free account

1. Load the built plugin in Obsidian. Connect separate work and learning workspaces. Compare LIST and SUMMARY for the same date, including a learning project named with a rate.
2. Verify that hydrated project names, client names and tags are available without billing access. Check two rates under one client, multiple tags, no tags, missing projects and archived projects.
3. Compare a period with over 200 entries against Clockify. Check an overnight entry across the date boundary, an active timer and the same timer after stopping. Verify quota and permission failures show a report error.
4. Inspect narrow mobile and desktop notes in light and dark themes. Confirm no key or entry descriptions appear in console logs.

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

# Run synthetic tests with Node 22.18+ or Node 24+
npm test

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

- The API key remains in plugin data.json in plain text. Exclude it from source control and untrusted backups. [Obsidian SecretStorage](https://github.com/obsidianmd/obsidian-api/blob/master/obsidian.d.ts) provides app.secretStorage.setSecret and getSecret from 1.11.4. The current minimum is 1.0.0 and the locked SDK is 1.8.7. A future migration should update the SDK, check runtime support, verify a read-back before removing the old key and handle missing secrets on other devices. No migration runs in this version.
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

## Daily notes in 0.2.1

For filenames containing one YYYY-MM-DD date, use this template.

```clockify
LIST NOTE_DATE
WORKSPACE work
```

Single-day work lists, including fixed dates, show hours, projects by descending duration and earnings automatically. These values are displayed in the report only. They do not write Meta Bind properties or edit notes. Use Refresh Clockify after stopping a timer if the note stays open. No background polling is performed. Verify in Obsidian with a past note and a current note.

In 0.2.2 the daily work footer lists clients separately. Main projects uses trimmed entry descriptions, combining identical names across rates and clients in descending order of time. Blank descriptions appear as (no description). Clockify project grouping and rate calculations are unchanged.

In 0.2.3 daily LIST reports using WORKSPACE learning include a refresh button, total time and topics sorted by duration. Topics use descriptions and fall back to project names. Learning reports omit clients from the footer and hide all earnings.
