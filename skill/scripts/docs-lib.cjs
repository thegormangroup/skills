#!/usr/bin/env node
/**
 * docs-lib.cjs — shared frontmatter loading for docs-index and docs-lint.
 *
 * Node built-ins only. No dependencies, no package.json, no install step.
 * Written as .cjs so it works whether or not the host repository sets
 * "type": "module".
 *
 * Parses a deliberately small YAML subset: flat scalars, inline lists, and
 * block lists. If you need nesting, the frontmatter has grown too complicated
 * — put it in the body instead.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const CURRENT_TEMPLATE_VERSION = '1.0.0';

const ROOTS = ['docs', '.agents/tasks'];

const SKIP_DIRS = new Set([
  '.git', 'node_modules', 'vendor', 'dist', 'build', '.venv', 'venv',
]);

// Guides and shared references inside docs/ that are not typed documents.
const UNTYPED_FILES = new Set([
  'README.md', 'CHANGELOG.md', 'glossary.md', 'review-lenses.md',
]);

const PREFIXES = ['br', 'fs', 'dr', 'ti', 'tk'];

const ID_PATTERN = new RegExp(`\\b(?:${PREFIXES.join('|')})\\d{4}\\b`, 'g');
const ID_EXACT = new RegExp(`^(?:${PREFIXES.join('|')})\\d{4}$`);
const AC_PATTERN = /^#{2,4}\s*(ac\d+)\b/gim;

const REF_FIELDS = [
  'satisfied-by', 'implements', 'relates-to', 'supersedes',
  'superseded-by', 'affects', 'blocked-by',
];

function repoRoot(start) {
  let dir = path.resolve(start || process.cwd());
  for (;;) {
    if (fs.existsSync(path.join(dir, '.git'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return path.resolve(start || process.cwd());
    dir = parent;
  }
}

function splitFrontmatter(text) {
  if (!text.startsWith('---')) return [null, text];
  const end = text.indexOf('\n---', 3);
  if (end === -1) return [null, text];
  return [text.slice(3, end), text.slice(end + 4)];
}

function stripComment(value) {
  let out = '';
  let quote = null;
  let prev = '';
  for (const ch of value) {
    if (quote) {
      if (ch === quote) quote = null;
      out += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
    } else if (ch === '#' && (prev === '' || /\s/.test(prev))) {
      break;
    } else {
      out += ch;
    }
    prev = ch;
  }
  return out.trim();
}

function unquote(s) {
  return s.replace(/^["']|["']$/g, '');
}

function coerce(value) {
  const v = value.trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((i) => unquote(i.trim())).filter(Boolean);
  }
  const low = v.toLowerCase();
  if (low === 'true' || low === 'yes') return true;
  if (low === 'false' || low === 'no') return false;
  if (low === 'null' || low === 'none') return null;
  return unquote(v);
}

function parseFrontmatter(block) {
  const data = {};
  let key = null;
  for (const raw of block.split('\n')) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim() || line.trim().startsWith('#')) continue;

    if (/^\s*-\s+/.test(line) && key !== null) {
      const item = unquote(stripComment(line.replace(/^\s*-\s+/, '')));
      if (!Array.isArray(data[key])) data[key] = [];
      if (item) data[key].push(item);
      continue;
    }

    const m = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    key = m[1];
    const value = stripComment(m[2]);
    data[key] = value === '' ? [] : coerce(value);
  }
  return data;
}

function walk(dir, out) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (e) {
    return out;
  }
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function loadDocs(root, roots) {
  const docs = [];
  for (const rel of (roots || ROOTS)) {
    const base = path.join(root, rel);
    if (!fs.existsSync(base)) continue;
    for (const file of walk(base, [])) {
      const name = path.basename(file);
      if (!name.endsWith('.md') || UNTYPED_FILES.has(name)) continue;

      let text;
      try {
        text = fs.readFileSync(file, 'utf8');
      } catch (e) {
        continue;
      }

      const [block, body] = splitFrontmatter(text);
      const meta = block === null ? {} : parseFrontmatter(block);
      const doc = Object.assign({}, meta);
      doc.path = path.relative(root, file).split(path.sep).join('/');
      doc._hasFrontmatter = block !== null;
      doc._bodyLower = body.toLowerCase();

      // Declared relationships. These are authoritative — a dangling one is
      // an error.
      const declared = new Set();
      for (const field of REF_FIELDS) {
        const val = meta[field];
        const items = Array.isArray(val) ? val : [val];
        for (const v of items) {
          if (typeof v === 'string' && ID_EXACT.test(v)) declared.add(v);
        }
      }
      declared.delete(String(meta.id || ''));

      // Mentions in the prose. Code blocks and inline code are stripped first,
      // because an identifier shown as an example (`br0007`) or inside a
      // snippet is an illustration, not a claim that the document exists.
      const prose = body
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/`[^`\n]*`/g, ' ');
      const mentioned = new Set(prose.match(ID_PATTERN) || []);
      mentioned.delete(String(meta.id || ''));
      for (const d of declared) mentioned.delete(d);

      doc._refsDeclared = Array.from(declared).sort();
      doc._refsMentioned = Array.from(mentioned).sort();
      doc._refs = Array.from(new Set([...declared, ...mentioned])).sort();

      const criteria = [];
      let m;
      AC_PATTERN.lastIndex = 0;
      while ((m = AC_PATTERN.exec(body)) !== null) criteria.push(m[1].toLowerCase());
      doc._criteria = criteria;

      docs.push(doc);
    }
  }
  return docs;
}

function publicFields(doc) {
  const out = {};
  for (const [k, v] of Object.entries(doc)) {
    if (!k.startsWith('_')) out[k] = v;
  }
  return out;
}

module.exports = {
  CURRENT_TEMPLATE_VERSION,
  ROOTS,
  SKIP_DIRS,
  UNTYPED_FILES,
  PREFIXES,
  ID_PATTERN,
  ID_EXACT,
  REF_FIELDS,
  repoRoot,
  splitFrontmatter,
  parseFrontmatter,
  loadDocs,
  publicFields,
  walk,
};
