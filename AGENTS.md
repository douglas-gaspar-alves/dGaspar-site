## Design (regra obrigatória)

Before building, creating, or changing any page, component, section or style, read `DESIGN.md` in this directory and follow it as the rule for visual cohesion. It codifies the implemented design system (tokens in `src/styles/global.css`, per-family CSS scopes, typography, spacing, breakpoints, accessibility). When `BRAND.md` (parent project) conflicts with the implemented code, the code wins — record the divergence in `DESIGN.md` §12 instead of inventing a third way.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

<!-- agentfirststack:start -->
## AgentFirstStack

This project uses AgentFirstStack (analytics, tag manager, email inbox, session replay). What is
set up is in AGENTFIRSTSTACK.md; the key is AGENTFIRSTSTACK_API_KEY in .env.

When you work on analytics, tracking, conversions, the inbox or session replay, or when an
AgentFirstStack answer carries a `notice` (an `AFS-Notice` header, or a note in an MCP result),
run the setup check first: `GET https://agentfirststack.com/v1/setup` (MCP `afs_check_setup`). Apply what it
lists, following https://agentfirststack.com/llms.txt, and update AGENTFIRSTSTACK.md.
<!-- agentfirststack:end -->

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
