import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const root = process.cwd();
const locales = Object.fromEntries(['en', 'si', 'ta'].map((code) => [
  code,
  JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales', `${code}.json`), 'utf8')),
]));

const flatten = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) => (
  child && typeof child === 'object'
    ? flatten(child, prefix ? `${prefix}.${key}` : key)
    : [[prefix ? `${prefix}.${key}` : key, String(child)]]
));
const catalogs = Object.fromEntries(Object.entries(locales).map(([code, data]) => [code, new Map(flatten(data))]));
const canonicalKeys = new Set(catalogs.en.keys());
const missing = [];
const mismatchedPlaceholders = [];
for (const code of ['si', 'ta']) {
  for (const key of canonicalKeys) {
    if (!catalogs[code].has(key)) missing.push(`${code}: ${key}`);
    const englishPlaceholders = [...(catalogs.en.get(key)?.matchAll(/{{\s*([^}\s]+)\s*}}/g) || [])].map((match) => match[1]).sort();
    const translatedPlaceholders = [...(catalogs[code].get(key)?.matchAll(/{{\s*([^}\s]+)\s*}}/g) || [])].map((match) => match[1]).sort();
    if (JSON.stringify(englishPlaceholders) !== JSON.stringify(translatedPlaceholders)) mismatchedPlaceholders.push(`${code}: ${key}`);
  }
  for (const key of catalogs[code].keys()) if (!canonicalKeys.has(key)) missing.push(`${code}: extra key ${key}`);
}

const sourceFiles = [];
const usedKeys = new Set();
function collect(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(full);
    else if (/\.(jsx?|mjs)$/.test(entry.name) && !full.includes(`${path.sep}test${path.sep}`)) sourceFiles.push(full);
  }
}
collect(path.join(root, 'src'));

for (const file of sourceFiles.filter((entry) => !entry.includes(`${path.sep}i18n${path.sep}locales${path.sep}`))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/['"]([a-z][A-Za-z0-9]*(?:\.[A-Za-z][A-Za-z0-9]*)+)['"]/g)) {
    if (canonicalKeys.has(match[1])) usedKeys.add(match[1]);
  }
}
const literalCounts = new Map();
const literalSamples = new Map();
const localizedFiles = new Set();
const attributeNames = new Set(['label', 'title', 'placeholder', 'aria-label', 'alt', 'description', 'helperText', 'emptyText']);
for (const file of sourceFiles) {
  const text = fs.readFileSync(file, 'utf8');
  const relative = path.relative(root, file).replaceAll(path.sep, '/');
  const moduleName = relative.startsWith('src/pages/') ? relative.split('/')[2] : relative.startsWith('src/components/') ? 'shared' : 'other';
  let localized = false;
  try {
    const ast = parser.parse(text, { sourceType: 'module', plugins: ['jsx', 'typescript'] });
    traverse(ast, {
      CallExpression(callPath) {
        const { callee, arguments: args } = callPath.node;
        const name = callee.type === 'Identifier' ? callee.name : callee.type === 'MemberExpression' ? callee.property.name : '';
        if (['t', 'i18next.t'].includes(name) && args[0]?.type === 'StringLiteral') usedKeys.add(args[0].value);
        if (name === 'useTranslation' || name === 'withTranslation') localized = true;
      },
      JSXElement(elementPath) {
        for (const child of elementPath.node.children) {
          if (child.type !== 'JSXText') continue;
          const value = child.value.replace(/\s+/g, ' ').trim();
          if (/[A-Za-z]{2,}/.test(value) && !/^[\d\W]+$/.test(value)) {
            literalCounts.set(moduleName, (literalCounts.get(moduleName) || 0) + 1);
            if (!literalSamples.has(moduleName)) literalSamples.set(moduleName, []);
            literalSamples.get(moduleName).push(`${relative}: ${value.slice(0, 100)}`);
          }
        }
        for (const attr of elementPath.node.openingElement.attributes) {
          if (attr.type !== 'JSXAttribute' || !attributeNames.has(attr.name.name) || attr.value?.type !== 'StringLiteral') continue;
          if (/[A-Za-z]{2,}/.test(attr.value.value)) {
            literalCounts.set(moduleName, (literalCounts.get(moduleName) || 0) + 1);
            if (!literalSamples.has(moduleName)) literalSamples.set(moduleName, []);
            literalSamples.get(moduleName).push(`${relative}: ${attr.name.name}="${attr.value.value.slice(0, 80)}"`);
          }
        }
      },
    });
  } catch (error) {
    console.error(`Could not inspect ${relative}: ${error.message}`);
  }
  if (localized) localizedFiles.add(relative);
}

const unknownReferences = [...usedKeys].filter((key) => !canonicalKeys.has(key));
const dynamicKeyPrefixes = ['language.', 'status.'];
const unusedKeyCandidates = [...canonicalKeys].filter((key) => (
  !usedKeys.has(key) && !dynamicKeyPrefixes.some((prefix) => key.startsWith(prefix))
));

const modules = [...new Set(sourceFiles.map((file) => {
  const rel = path.relative(root, file).replaceAll(path.sep, '/');
  return rel.startsWith('src/pages/') ? rel.split('/')[2] : rel.startsWith('src/components/') ? 'shared' : 'other';
}))].sort();
const lines = [
  '# Localization coverage audit',
  '',
  'Generated by `npm run i18n:audit`. The literal scan is heuristic: it counts JSX text and selected static accessibility/form attributes containing Latin text. API/user-generated content and comments are excluded.',
  '',
  `Catalog keys: ${canonicalKeys.size} English keys; ${missing.length === 0 ? 'all locale catalogs have matching keys' : `${missing.length} key mismatches`}.`,
  `Interpolation mismatches: ${mismatchedPlaceholders.length}.`,
  `Source files with a direct i18n hook/call: ${localizedFiles.size} of ${sourceFiles.length}.`,
  `Unknown statically referenced keys: ${unknownReferences.length}. Unused key candidates (dynamic keys excluded): ${unusedKeyCandidates.length}.`,
  '',
  '| Module | Files with i18n | Files scanned | Remaining English literal candidates |',
  '|---|---:|---:|---:|',
];
for (const moduleName of modules) {
  const files = sourceFiles.filter((file) => {
    const rel = path.relative(root, file).replaceAll(path.sep, '/');
    return (rel.startsWith('src/pages/') ? rel.split('/')[2] : rel.startsWith('src/components/') ? 'shared' : 'other') === moduleName;
  });
  const localizedCount = files.filter((file) => localizedFiles.has(path.relative(root, file).replaceAll(path.sep, '/'))).length;
  lines.push(`| ${moduleName} | ${localizedCount} | ${files.length} | ${literalCounts.get(moduleName) || 0} |`);
}
lines.push('', '## Missing or extra keys', '', ...(missing.length ? missing.map((entry) => `- ${entry}`) : ['None.']), '', '## Interpolation mismatches', '', ...(mismatchedPlaceholders.length ? mismatchedPlaceholders.map((entry) => `- ${entry}`) : ['None.']), '');
lines.push('## Unknown source key references', '', ...(unknownReferences.length ? unknownReferences.map((entry) => `- ${entry}`) : ['None.']), '', '## Unused key candidates', '', ...(unusedKeyCandidates.length ? unusedKeyCandidates.map((entry) => `- ${entry}`) : ['None.']), '');
lines.push('## Hardcoded English examples by module', '');
for (const moduleName of modules) {
  const samples = [...new Set(literalSamples.get(moduleName) || [])].slice(0, 12);
  if (samples.length) lines.push(`### ${moduleName}`, '', ...samples.map((sample) => `- ${sample}`), '');
}
fs.writeFileSync(path.join(root, 'docs/i18n-coverage.md'), lines.join('\n'));
console.log(`Wrote docs/i18n-coverage.md; ${canonicalKeys.size} keys, ${missing.length} key mismatches, ${mismatchedPlaceholders.length} interpolation mismatches, ${localizedFiles.size}/${sourceFiles.length} source files with i18n usage.`);
if (missing.length || mismatchedPlaceholders.length) process.exitCode = 1;
