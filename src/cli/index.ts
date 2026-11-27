#!/usr/bin/env node
/** readme-gen — rebuilds a profile README from .readme/config.json (used by the GitHub Action). */
import { CONFIG_PATH } from '../core/config';
import { build } from './build';

const HELP = `readme-gen — rebuild your GitHub profile README from its config

Usage:
  readme-gen build [--config ${CONFIG_PATH}] [--out .] [--dry-run] [--allow-sample]

Environment:
  GITHUB_TOKEN / GH_TOKEN   GitHub token (enables GraphQL: commits, contribution calendar)
  WAKATIME_API_KEY          WakaTime API key (optional)
  LASTFM_API_KEY            Last.fm API key (optional)
`;

function parseArgs(argv: string[]) {
  const args = { command: '', config: CONFIG_PATH, out: '.', dryRun: false, allowSample: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--config') args.config = argv[++i] ?? args.config;
    else if (a === '--out') args.out = argv[++i] ?? args.out;
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--allow-sample') args.allowSample = true;
    else if (a === '-h' || a === '--help') args.help = true;
    else if (!args.command) args.command = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || args.command !== 'build') {
    console.log(HELP);
    process.exit(args.help ? 0 : 1);
  }
  await build(args);
}

main().catch((error: unknown) => {
  console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
