# n8n-nodes-conqueror

This is an n8n community node for [Conqueror](https://conquerorapp.com), an SEO app with an AI agent. It lets you use Conqueror's SEO data in your n8n workflows: keyword research, live Google results, domain and backlink data, site audits and AI search visibility.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Example workflows](#example-workflows)
[Resources](#resources)
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `@conquerorapp/n8n-nodes-conqueror`.

## Operations

Every operation runs in one of your Conqueror projects, picked from a list or given by ID. A project's market (country and language) is the default for lookups; you can override it per operation.

| Resource | Operation | What it does |
|---|---|---|
| Project | Get Many | List your projects |
| Project | Create | Create a project |
| Keyword | Research | Related keyword ideas with volume, difficulty, CPC and intent, for up to 5 seed keywords |
| Keyword | Get Metrics | Volume, difficulty, intent, CPC and monthly trends for up to 700 keywords |
| Keyword | Get Many | The project's saved keywords, filtered by text or tags |
| Keyword | Save | Save keywords (with tags) to the project |
| SERP | Get Results | Live Google organic results for up to 10 keywords |
| Domain | Get Overview | A domain's organic traffic, keyword count, backlinks and referring domains |
| Domain | Get Ranked Keywords | The keywords a domain or page ranks for, with rank, volume and traffic |
| Backlink | Get Overview | Total backlinks, referring domains and top referring domains |
| Site Audit | Start | Crawl a site for SEO issues (runs in the background). The crawl is free; only Lighthouse uses credits |
| Site Audit | Get Status | An audit's progress and summary (leave Audit ID empty for the latest) |
| Site Audit | Get Issues | The issues an audit found, filtered by severity or type |
| AI Search | Get Visibility | Brand mentions in ChatGPT and Google AI Overviews, with share of voice against competitors |

Lists come back as one n8n item per row (one keyword, one search result, one issue). Turn off **Simplify** to get the full response instead.

The node can also be used as a tool by n8n's AI Agent.

## Credentials

You need a Conqueror account with an active trial or plan.

1. In Conqueror, open **Developers** (https://winwith.conquerorapp.com/ai) and create an API key under **API keys**. Copy it; it's shown only once.
2. In n8n, create a **Conqueror API** credential and paste the key.
3. Leave **Server URL** as is, unless you run your own Conqueror server.

The key acts as you in the workspace you created it in: it sees the same projects and uses the same plan. You can revoke it in Conqueror at any time.

## Compatibility

Requires n8n 1.0 or later.

## Usage

- **Credits.** Research, SERP, domain, backlink and AI search operations use your Conqueror plan's SEO data, like the same actions in the app. A site audit's crawl is free; only its Lighthouse run uses credits (turn off Run Lighthouse to skip them). Free and trial accounts can audit up to 50 pages. Listing projects, saved keywords and audit results uses none.
- **Lists of inputs.** Fields like Seed Keywords and Keywords take values separated by commas (or new lines). Each seed or keyword is one lookup.
- **Site audits run in the background.** Start returns an `auditId`. Use a Wait node (a few minutes for a small site), then Get Status and Get Issues with that ID.
- **Errors.** Conqueror's message is shown as is, for example when the project isn't in the key's workspace or the plan's allowance is used up. Turn on **Continue On Fail** to keep a workflow going past a failed item.

## Example workflows

**Weekly keyword ideas into a spreadsheet**

1. Schedule Trigger: every Monday.
2. Conqueror: Keyword → Research, Seed Keywords `your product, your category`.
3. Google Sheets: Append Row, mapping `seed`, `keyword`, `searchVolume`, `keywordDifficulty`, `cpc`.

**Site audit with an email of critical issues**

1. Schedule Trigger: every week.
2. Conqueror: Site Audit → Start, URL `https://your-site.com`.
3. Wait: 10 minutes.
4. Conqueror: Site Audit → Get Issues, Audit ID `{{ $('Conqueror').item.json.auditId }}`, Filters → Severity: Critical.
5. Gmail (or any email node): send the issues.

**Rank check on competitors**

1. Manual or Schedule Trigger.
2. Conqueror: SERP → Get Results for your target keywords.
3. Filter: keep results whose `domain` isn't yours.
4. Slack: post who ranks above you.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [Conqueror](https://conquerorapp.com)

## Version history

### 0.1.0

First release: projects, keyword research and metrics, saved keywords, SERP results, domain overview and ranked keywords, backlinks overview, site audits and AI search visibility.
