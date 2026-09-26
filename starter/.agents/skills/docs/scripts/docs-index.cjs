#!/usr/bin/env node
/**
 * docs-index.cjs — query the documentation corpus by frontmatter.
 *
 * Reads frontmatter and headings only. Use this instead of opening files when
 * you are looking for something; open the full file once you know which one
 * you need.
 *
 *   node docs-index.cjs                            everything, one line each
 *   node docs-index.cjs --type feature --status active
 *   node docs-index.cjs --id fs0014               full frontmatter for one doc
 *   node docs-index.cjs --grep invite              match id, title, or path
 *   node docs-index.cjs --refs br0003             docs that reference br0003
 *   node docs-index.cjs --unreviewed               reviewed: false
 *   node docs-index.cjs --orphans                  gaps in the requirement chain
 *   node docs-index.cjs --criteria fs0014         acceptance criterion ids
 *   node docs-index.cjs --json                     machine readable
 *
 * Node built-ins only. No dependencies.
 */

'use strict';

const lib = require('./docs-lib.cjs');

function parseArgs(argv) {
  const flags = { json: false, unreviewed: false, orphans: false };
  const valued = ['root', 'type', 'status', 'owner', 'id', 'grep', 'refs', 'criteria'];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) continue;
    const name = arg.slice(2);
    if (name === 'json' || name === 'unreviewed' || name === 'orphans') {
      flags[name] = true;
    } else if (valued.includes(name)) {
      i += 1;
      flags[name] = argv[i];
    } else if (name === 'help') {
      flags.help = true;
    } else {
      process.stderr.write(`unknown option: ${arg}\n`);
      process.exit(2);
    }
  }
  return flags;
}

function pad(s, n) {
  s = String(s === undefined || s === null ? '' : s);
  return s.length >= n ? s.slice(0, n) : s + ' '.repeat(n - s.length);
}

function oneLine(d) {
  return [
    pad(d.id || 'no-id', 9),
    pad(d.type || '?', 15),
    pad(d.status || '?', 12),
    pad(d.reviewed ? '' : 'DRAFT', 6),
    `${d.title || '(untitled)'}  (${d.path})`,
  ].join(' ');
}

function main() {
  const a = parseArgs(process.argv.slice(2));

  if (a.help) {
    process.stdout.write(require('fs').readFileSync(__filename, 'utf8')
      .split('*/')[0].replace(/^#!.*\n/, '').replace(/^\/\*\*\n?/, '')
      .replace(/^ \* ?/gm, ''));
    return 0;
  }

  const root = lib.repoRoot(a.root);
  const docs = lib.loadDocs(root);

  if (a.criteria) {
    const want = String(a.criteria).toLowerCase();
    const hit = docs.filter((d) => String(d.id || '').toLowerCase() === want);
    if (!hit.length) {
      process.stderr.write(`not found: ${a.criteria}\n`);
      return 1;
    }
    const ids = hit[0]._criteria.map((c) => `${hit[0].id}.${c}`);
    process.stdout.write(a.json ? `${JSON.stringify(ids, null, 2)}\n` : `${ids.join('\n')}\n`);
    return 0;
  }

  if (a.orphans) {
    const known = new Set(docs.map((d) => d.id).filter(Boolean));
    const found = [];
    for (const d of docs) {
      const t = String(d.type || '').toLowerCase();
      const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
      if (t === 'requirement' && !list(d['satisfied-by']).length) {
        found.push(['requirement has no features', d]);
      }
      if (t === 'feature' && !list(d.implements).length) {
        found.push(['feature has no requirement', d]);
      }
      for (const ref of d._refs) {
        if (!known.has(ref)) found.push([`references missing ${ref}`, d]);
      }
    }
    if (a.json) {
      process.stdout.write(`${JSON.stringify(
        found.map(([issue, d]) => ({ issue, id: d.id, path: d.path })), null, 2,
      )}\n`);
    } else if (!found.length) {
      process.stdout.write('no orphans\n');
    } else {
      for (const [issue, d] of found) {
        process.stdout.write(`${pad(issue, 42)} ${pad(d.id || 'no-id', 9)} ${d.path}\n`);
      }
    }
    return 0;
  }

  let sel = docs;
  const eq = (v, want) => String(v || '').toLowerCase() === String(want).toLowerCase();
  if (a.type) sel = sel.filter((d) => eq(d.type, a.type));
  if (a.status) sel = sel.filter((d) => eq(d.status, a.status));
  if (a.owner) {
    sel = sel.filter((d) => String(d.owner || '').toLowerCase()
      .includes(String(a.owner).toLowerCase()));
  }
  if (a.unreviewed) sel = sel.filter((d) => !d.reviewed);
  if (a.refs) sel = sel.filter((d) => d._refs.includes(String(a.refs).toLowerCase()));
  if (a.grep) {
    const q = String(a.grep).toLowerCase();
    sel = sel.filter((d) => String(d.title || '').toLowerCase().includes(q)
      || String(d.id || '').toLowerCase().includes(q)
      || d.path.toLowerCase().includes(q));
  }

  if (a.id) {
    sel = sel.filter((d) => eq(d.id, a.id));
    if (a.json) {
      process.stdout.write(`${JSON.stringify(sel.map(lib.publicFields), null, 2)}\n`);
    } else {
      for (const d of sel) {
        for (const [k, v] of Object.entries(lib.publicFields(d))) {
          process.stdout.write(`${pad(`${k}:`, 18)} ${Array.isArray(v) ? v.join(', ') : v}\n`);
        }
        process.stdout.write(`${pad('criteria:', 18)} ${d._criteria.join(', ')}\n`);
        process.stdout.write(`${pad('references:', 18)} ${d._refs.join(', ')}\n`);
      }
    }
    return sel.length ? 0 : 1;
  }

  sel.sort((x, y) => String(x.type).localeCompare(String(y.type))
    || String(x.id).localeCompare(String(y.id)));

  if (a.json) {
    process.stdout.write(`${JSON.stringify(sel.map(lib.publicFields), null, 2)}\n`);
  } else {
    for (const d of sel) process.stdout.write(`${oneLine(d)}\n`);
    process.stderr.write(`\n${sel.length} document(s)\n`);
  }
  return 0;
}

process.exit(main());
