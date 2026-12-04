import fs from 'node:fs';
import path from 'node:path';

const contentDir = './src/content';
const indexOutput = './INDEX.md';
const contextOutput = './site_context.md';

function getFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getFiles(fullPath));
    } else if (entry.name.endsWith('.md') && entry.name !== 'test-article.md') {
      results.push(fullPath);
    }
  }
  return results;
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const meta = {};
  const body = match ? raw.slice(match[0].length).trim() : raw;
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const [key, ...val] = line.split(':');
      if (key && val.length) {
        meta[key.trim()] = val.join(':').trim().replace(/^["']|["']$/g, '');
      }
    }
  }
  return { meta, body };
}

const files = getFiles(contentDir);
const articles = [];
const faqs = [];
let contextText = `# ПОЛНЫЙ КОНТЕНТ САЙТА KONOPELKO.COM\n\n`;

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf-8');
  const stats = fs.statSync(file);
  const updatedDate = stats.mtime.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit' });
  const relPath = path.relative(contentDir, file).replace(/\\/g, '/');
  const { meta, body } = parseFrontmatter(raw);

  contextText += `\n========================================\nFILE: ${relPath}\n========================================\n${raw}\n`;

  if (relPath.startsWith('faq/')) {
    const questions = body
      .split(/^## /m)
      .slice(1)
      .map((s) => s.split('\n')[0].trim())
      .filter(Boolean);

    faqs.push({ file: relPath, questions });
  } else {
    const slug = path.basename(file, '.md');
    const internalLinks = (body.match(/\]\(\//g) || []).length;

    articles.push({
      title: meta.title || slug,
      slug,
      lang: meta.lang || 'ru',
      draft: meta.draft === 'true',
      order: Number(meta.order) || 100,
      updatedDate,
      internalLinks,
      rvf: meta.fb_rvf || '⬜',
      helsinki: meta.fb_helsinki || '⬜',
      pmzh: meta.fb_pmzh || '⬜',
    });
  }
}

articles.sort((a, b) => a.order - b.order);

let indexText = `# Пульт управления контентом konopelko.com\n_Обновлено: ${new Date().toLocaleString('ru-RU')}_\n\n`;

indexText += `## 1. Статьи и продвижение\n\n`;
indexText += `| Заголовок статьи | Ссылки | Обновл. | РвФ (32,1к) | Хельсинки (26,4к) | ПМЖ (15,9к) |\n`;
indexText += `| :--- | :---: | :---: | :---: | :---: | :---: |\n`;

for (const a of articles) {
  if (a.lang !== 'ru') continue;
  const draftMark = a.draft ? '📝 ' : '';
  indexText += `| ${draftMark}[${a.title}](/articles/${a.slug}/) | ${a.internalLinks} | ${a.updatedDate} | ${a.rvf} | ${a.helsinki} | ${a.pmzh} |\n`;
}

indexText += `\n## 2. База вопросов ЧАВО (FAQ)\n\n`;
for (const f of faqs) {
  indexText += `### Файл: \`${f.file}\` (${f.questions.length} вопр.)\n`;
  for (const q of f.questions) {
    indexText += `- ${q}\n`;
  }
  indexText += `\n`;
}

fs.writeFileSync(indexOutput, indexText, 'utf-8');
fs.writeFileSync(contextOutput, contextText, 'utf-8');
console.log(`✅ Готово! Обновлены INDEX.md и site_context.md`);
