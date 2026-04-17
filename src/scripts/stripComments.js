const fs = require('fs');
const path = require('path');

const SRC_DIR = path.resolve(__dirname, '..');

const TARGET_DIRS = [
  'config',
  'controllers',
  'middlewares',
  'models',
  'services',
  'utils',
  'validators',
  'scripts',

];

const ROUTES_DIR = path.join(SRC_DIR, 'routes');
const ROOT_FILES  = ['app.js', 'server.js'];

function stripComments(source, keepSwagger = false) {
  let result = '';
  let i = 0;

  while (i < source.length) {

    if (source[i] === "'" && !isEscaped(source, i)) {
      const [str, end] = readString(source, i, "'");
      result += str;
      i = end;
      continue;
    }


    if (source[i] === '"' && !isEscaped(source, i)) {
      const [str, end] = readString(source, i, '"');
      result += str;
      i = end;
      continue;
    }


    if (source[i] === '`') {
      const [str, end] = readTemplateLiteral(source, i);
      result += str;
      i = end;
      continue;
    }


    if (source[i] === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      if (end === -1) { i++; continue; }

      const comment = source.slice(i, end + 2);


      if (keepSwagger && comment.includes('@swagger')) {
        result += comment;
      }


      i = end + 2;
      continue;
    }


    if (source[i] === '/' && source[i + 1] === '/') {
      const lineEnd = source.indexOf('\n', i);
      if (lineEnd === -1) { i = source.length; continue; }

      i = lineEnd; 
      continue;
    }

    result += source[i++];
  }


  result = result.replace(/\n{3,}/g, '\n\n');


  result = result.replace(/^[ \t]+$/gm, '');

  return result.trim() + '\n';
}

function readString(source, start, quote) {
  let i = start + 1;
  let str = quote;
  while (i < source.length) {
    if (source[i] === '\\') { str += source[i] + source[i + 1]; i += 2; continue; }
    str += source[i];
    if (source[i] === quote) { i++; break; }
    i++;
  }
  return [str, i];
}

function readTemplateLiteral(source, start) {
  let i = start + 1;
  let str = '`';
  while (i < source.length) {
    if (source[i] === '\\') { str += source[i] + source[i + 1]; i += 2; continue; }
    if (source[i] === '$' && source[i + 1] === '{') {
      str += '${';
      i += 2;
      let depth = 1;
      while (i < source.length && depth > 0) {
        if (source[i] === '{') depth++;
        else if (source[i] === '}') depth--;
        if (depth > 0) str += source[i];
        i++;
      }
      str += '}';
      continue;
    }
    str += source[i];
    if (source[i] === '`') { i++; break; }
    i++;
  }
  return [str, i];
}

function isEscaped(source, i) {
  let count = 0;
  i--;
  while (i >= 0 && source[i] === '\\') { count++; i--; }
  return count % 2 === 1;
}

function processFile(filePath, keepSwagger = false) {
  const original = fs.readFileSync(filePath, 'utf8');
  const stripped = stripComments(original, keepSwagger);

  if (original !== stripped) {
    fs.writeFileSync(filePath, stripped, 'utf8');
    return true;
  }
  return false;
}

function processDir(dir, keepSwagger = false) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let count = 0;

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += processDir(fullPath, keepSwagger);
    } else if (entry.name.endsWith('.js')) {
      const changed = processFile(fullPath, keepSwagger);
      if (changed) {
        console.log(`  ✅ ${path.relative(SRC_DIR, fullPath)}`);
        count++;
      }
    }
  }
  return count;
}

console.log('🧹 Đang xóa comments khỏi source files...\n');
let total = 0;

for (const dir of TARGET_DIRS) {
  const fullDir = path.join(SRC_DIR, dir);
  const count = processDir(fullDir, false);
  total += count || 0;
}

console.log('\n  [routes] — giữ @swagger JSDoc...');
total += processDir(ROUTES_DIR, true) || 0;

for (const file of ROOT_FILES) {
  const fullPath = path.join(SRC_DIR, file);
  if (fs.existsSync(fullPath)) {
    const changed = processFile(fullPath, false);
    if (changed) { console.log(`  ✅ ${file}`); total++; }
  }
}

console.log(`\n✨ Hoàn tất! Đã xử lý ${total} files.`);
