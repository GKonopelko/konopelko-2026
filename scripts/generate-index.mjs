import fs from 'node:fs';
import path from 'node:path';

const contentDir = './src/content';
const distDir = './dist';
const indexOutput = './INDEX.md';
const contextOutput = './site_context.md';

function getFiles(dir, ext = '.md') {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getFiles(fullPath, ext));
    } else if (entry.name.endsWith(ext) && entry.name !== 'test-article.md') {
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
        meta[key.trim()] = val
          .join(':')
          .trim()
          .replace(/^["']|["']$/g, '');
      }
    }
  }
  return { meta, body };
}

function htmlToCleanMarkdown(html, isHomePage = false) {
  let text = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '');

  // На внутренних страницах вырезаем шапку и футер, чтобы не дублировать их
  if (!isHomePage) {
    text = text
      .replace(/<header[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[\s\S]*?<\/footer>/gi, '');
  }

  text = text
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n* $1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>|<\/div>|<\/section>|<\/footer>|<\/header>/gi, '\n');

  text = text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

  return text
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line, index, arr) => line !== '' || (index > 0 && arr[index - 1] !== ''))
    .join('\n');
}

const files = getFiles(contentDir, '.md');
const articles = [];
const faqs = [];
let contextText = `# ПОЛНЫЙ КОНТЕНТ И СТРАНИЦЫ САЙТА KONOPELKO.COM\n\n`;

// 1. Собираем оригиналы статей и FAQ из src/content
for (const file of files) {
  const raw = fs.readFileSync(file, 'utf-8');
  const stats = fs.statSync(file);
  const updatedDate = stats.mtime.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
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

// 2. Добавляем скомпилированные страницы из dist/ (если сборка уже выполнена)
if (fs.existsSync(distDir)) {
  const htmlFiles = getFiles(distDir, '.html').sort();
  for (const file of htmlFiles) {
    const relPath = path.relative(distDir, file).replace(/\\/g, '/');

    // Пропускаем дубли статей/FAQ, а также закрытые личные и служебные страницы
    if (
      (relPath.startsWith('articles/') && relPath !== 'articles/index.html') ||
      (relPath.startsWith('faq/') && relPath !== 'faq/index.html') ||
      relPath.startsWith('semen/') ||
      relPath.startsWith('sever/') ||
      relPath.startsWith('tatyana/') ||
      relPath.startsWith('pravila')
    ) {
      continue;
    }

    const html = fs.readFileSync(file, 'utf-8');

    // Пропускаем технические HTML-файлы редиректов Astro
    if (html.includes('http-equiv="refresh"')) {
      continue;
    }

    const isHomePage = relPath === 'index.html';
    const cleanText = htmlToCleanMarkdown(html, isHomePage);

    contextText += `\n========================================\nPAGE (RENDERED): /${relPath.replace(/index\.html$/, '')}\n========================================\n${cleanText}\n`;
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
