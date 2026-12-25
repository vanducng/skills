#!/usr/bin/env node
/**
 * Smoke tests for file-browser. Boots the server on a random free port,
 * fires HTTP requests at every route, asserts status + key behaviors,
 * shuts down. No external runner - exits non-zero on first failure.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { strToU8, zipSync } = require('fflate');

const { createHttpServer } = require('../lib/http-server.cjs');
const { findAvailablePort } = require('../lib/port-finder.cjs');
const { classify, isMedia } = require('../lib/media-renderer.cjs');
const { classify: classifyText, sniffBinary, isText } = require('../lib/text-renderer.cjs');

let failures = 0;
function test(name, fn) {
  return Promise.resolve()
    .then(() => fn())
    .then(() => console.log(`✓ ${name}`))
    .catch((err) => {
      failures++;
      console.error(`✗ ${name}`);
      console.error(`  ${err.message}`);
    });
}

function xmlEsc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function colName(n) {
  let out = '';
  while (n > 0) {
    n--;
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26);
  }
  return out;
}

function makeXlsx(rows) {
  const sheetRows = rows.map((row, r) => {
    const cells = row.map((value, c) => {
      const ref = `${colName(c + 1)}${r + 1}`;
      if (typeof value === 'number') return `<c r="${ref}"><v>${value}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t>${xmlEsc(value)}</t></is></c>`;
    }).join('');
    return `<row r="${r + 1}">${cells}</row>`;
  }).join('');
  const lastRef = `${colName(Math.max(...rows.map((row) => row.length)))}${rows.length}`;
  const files = {
    '[Content_Types].xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?>
      <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
        <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
        <Default Extension="xml" ContentType="application/xml"/>
        <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
        <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
      </Types>`),
    '_rels/.rels': strToU8(`<?xml version="1.0" encoding="UTF-8"?>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
      </Relationships>`),
    'xl/workbook.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?>
      <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
        <sheets><sheet name="Survey" sheetId="1" r:id="rId1"/></sheets>
      </workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<?xml version="1.0" encoding="UTF-8"?>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
      </Relationships>`),
    'xl/worksheets/sheet1.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?>
      <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
        <dimension ref="A1:${lastRef}"/>
        <sheetData>${sheetRows}</sheetData>
      </worksheet>`)
  };
  return Buffer.from(zipSync(files));
}

function get(port, urlPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: '127.0.0.1', port, path: urlPath, method: 'GET', headers },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks)
          })
        );
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function main() {
  // Sandbox with a fake image, a markdown file, and a subdir
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'file-browser-test-'));
  const imgPath = path.join(sandbox, 'sample.png');
  // 1x1 transparent PNG
  fs.writeFileSync(
    imgPath,
    Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c63000100000005000101a30a3aaa0000000049454e44ae426082',
      'hex'
    )
  );
  const mdPath = path.join(sandbox, 'note.md');
  fs.writeFileSync(mdPath, '# Hello\n\nA paragraph with *italic* and `code`.\n');
  const subDir = path.join(sandbox, 'sub');
  fs.mkdirSync(subDir);
  // Code, plain text, JSON, binary fixtures
  const jsPath = path.join(sandbox, 'hello.js');
  fs.writeFileSync(jsPath, "const greet = (name) => `hi ${name}`;\nconsole.log(greet('world'));\n");
  const txtPath = path.join(sandbox, 'notes.txt');
  fs.writeFileSync(txtPath, 'plain text line\nanother line\n');
  const jsonPath = path.join(sandbox, 'data.json');
  fs.writeFileSync(jsonPath, '{"a":1,"b":[2,3]}');
  const csvPath = path.join(sandbox, 'people.csv');
  fs.writeFileSync(csvPath, 'name,score,note\nAda,99,"quoted, comma"\nGrace,100,"multi\nline"\n');
  const xlsxPath = path.join(sandbox, 'workbook.xlsx');
  fs.writeFileSync(xlsxPath, makeXlsx([
    ['Name', 'Score', 'Note'],
    ['Ada', 99, 'XLSX row'],
    ['Grace', 100, 'Second row']
  ]));
  const binPath = path.join(sandbox, 'mystery.dat');
  fs.writeFileSync(binPath, Buffer.from([0x00, 0xff, 0x00, 0x42, 0x00, 0x99]));
  const pdfPath = path.join(sandbox, 'doc.pdf');
  fs.writeFileSync(pdfPath, '%PDF-1.4\n%fake pdf\n');

  const assetsDir = path.join(__dirname, '..', '..', 'assets');
  const port = await findAvailablePort(3590);
  const server = createHttpServer({ assetsDir, allowedDirs: [sandbox, assetsDir], treeRoot: sandbox });

  await new Promise((r) => server.listen(port, '127.0.0.1', r));

  await test('classify image/video/audio', () => {
    if (classify('foo.png') !== 'image') throw new Error('png not image');
    if (classify('foo.mp4') !== 'video') throw new Error('mp4 not video');
    if (classify('foo.mp3') !== 'audio') throw new Error('mp3 not audio');
    if (classify('foo.txt') !== null) throw new Error('txt should be null');
    if (!isMedia('a.JPG')) throw new Error('JPG case-insensitive failed');
  });

  await test('GET / returns welcome', async () => {
    const r = await get(port, '/');
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    if (!r.body.toString().includes('file-browser')) throw new Error('missing title');
  });

  await test('GET /browse renders gallery', async () => {
    const r = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!html.includes('sample.png')) throw new Error('missing sample.png');
    if (!html.includes('Folders')) throw new Error('missing Folders section');
  });

  await test('GET /view renders single image', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(imgPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    if (!r.body.toString().includes('<img class="media"')) throw new Error('no img tag');
  });

  await test('GET /view dispatches markdown to novel-theme', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(mdPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!/<h1[^>]*>Hello/.test(html)) throw new Error('h1 Hello missing');
    if (!html.includes('<em>italic</em>')) throw new Error('italic missing');
  });

  await test('Gallery surfaces markdown + pdf in Documents section', async () => {
    const r = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}`);
    const html = r.body.toString();
    // sandbox contains note.md, doc.pdf, people.csv, and workbook.xlsx - all should land in Documents.
    if (!html.includes('Documents (4)')) throw new Error('docs section count != 4');
    if (!html.includes('note.md')) throw new Error('note.md not listed');
    if (!html.includes('doc.pdf')) throw new Error('doc.pdf not listed in Documents');
    if (!html.includes('people.csv')) throw new Error('people.csv not listed in Documents');
    if (!html.includes('workbook.xlsx')) throw new Error('workbook.xlsx not listed in Documents');
    // PDF must be in Documents lane, not below "Other".
    const docIdx = html.search(/Documents \(/);
    const pdfIdx = html.indexOf('doc.pdf');
    const otherIdx = html.search(/Other files \(/);
    if (docIdx < 0 || pdfIdx < 0) throw new Error('missing markup');
    if (otherIdx > 0 && pdfIdx > otherIdx) throw new Error('pdf grouped under Other');
  });

  await test('GET /file streams with correct mime', async () => {
    const r = await get(port, '/file' + imgPath);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    if (r.headers['content-type'] !== 'image/png')
      throw new Error(`mime ${r.headers['content-type']}`);
    if (r.headers['accept-ranges'] !== 'bytes')
      throw new Error('accept-ranges header missing');
  });

  await test('GET /file streams CSV with text/csv mime', async () => {
    const r = await get(port, '/file' + csvPath);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    if (!String(r.headers['content-type'] || '').startsWith('text/csv')) {
      throw new Error(`mime ${r.headers['content-type']}`);
    }
  });

  await test('GET /file streams XLSX with workbook mime', async () => {
    const r = await get(port, '/file' + xlsxPath);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    if (r.headers['content-type'] !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      throw new Error(`mime ${r.headers['content-type']}`);
    }
  });

  await test('GET /file with Sec-Fetch-Dest: document redirects to /view (sidebar wrapper)', async () => {
    const r = await get(port, '/file' + imgPath, {
      Accept: 'text/html,application/xhtml+xml',
      'Sec-Fetch-Dest': 'document'
    });
    if (r.status !== 302) throw new Error(`expected 302 got ${r.status}`);
    const loc = r.headers.location || '';
    if (!loc.startsWith('/view?file=')) throw new Error(`bad location ${loc}`);
    if (!loc.includes(encodeURIComponent(imgPath))) throw new Error(`location missing path: ${loc}`);
  });

  await test('GET /file?raw=1 streams raw even from a top-level click', async () => {
    // "Open raw" buttons add ?raw=1 so the user actually lands on bytes
    // instead of being redirected back to the chrome view.
    const r = await get(port, '/file' + imgPath + '?raw=1', {
      Accept: 'text/html,application/xhtml+xml',
      'Sec-Fetch-Dest': 'document'
    });
    if (r.status !== 200) throw new Error(`expected 200 got ${r.status}`);
    if (r.headers['content-type'] !== 'image/png')
      throw new Error(`expected raw stream, got ${r.headers['content-type']}`);
  });

  await test('HTML view "Open raw" link includes ?raw=1 + rel="noopener"', async () => {
    const htmlPath2 = path.join(sandbox, 'page2.html');
    fs.writeFileSync(htmlPath2, '<!doctype html><h1>x</h1>');
    const r = await get(port, `/view?file=${encodeURIComponent(htmlPath2)}`);
    const body = r.body.toString();
    const re = new RegExp(`href="/file${htmlPath2}\\?raw=1"[^>]*rel="noopener noreferrer"`);
    if (!re.test(body)) throw new Error('Open raw link missing ?raw=1 or rel=noopener');
  });

  await test('GET /file from <iframe> streams raw (no recursive /view redirect)', async () => {
    // Regression: HTML viewer's <iframe src=/file/...> sends Accept: text/html
    // with Sec-Fetch-Dest: iframe. Redirecting on Accept alone caused the
    // iframe to reload the chrome → infinite nesting.
    const r = await get(port, '/file' + imgPath, {
      Accept: 'text/html,application/xhtml+xml',
      'Sec-Fetch-Dest': 'iframe'
    });
    if (r.status !== 200) throw new Error(`expected 200 got ${r.status}`);
    if (r.headers['content-type'] !== 'image/png')
      throw new Error(`expected raw stream, got ${r.headers['content-type']}`);
  });

  await test('Range request returns 206 + Content-Range', async () => {
    const r = await get(port, '/file' + imgPath, { Range: 'bytes=0-9' });
    if (r.status !== 206) throw new Error(`expected 206 got ${r.status}`);
    if (!/^bytes 0-9\/\d+$/.test(r.headers['content-range']))
      throw new Error(`bad content-range ${r.headers['content-range']}`);
    if (r.body.length !== 10) throw new Error(`expected 10 bytes got ${r.body.length}`);
  });

  await test('path traversal is blocked', async () => {
    const evil = '/etc/passwd';
    const r = await get(port, '/file' + evil);
    if (r.status !== 403) throw new Error(`expected 403 got ${r.status}`);
  });

  await test('malformed percent-encoding returns 400 and the server stays up', async () => {
    const r = await get(port, '/%ff');
    if (r.status !== 400) throw new Error(`expected 400 got ${r.status}`);
    if ((await get(port, '/')).status !== 200) throw new Error('server did not survive');
  });

  await test('an unreadable file does not stop the server', async () => {
    for (const name of ['locked.md', 'locked.txt', 'locked.png']) {
      const locked = path.join(sandbox, name);
      fs.writeFileSync(locked, 'x');
      fs.chmodSync(locked, 0);
      for (const route of ['/file' + locked, '/view?file=' + encodeURIComponent(locked)]) await get(port, route).catch(() => {});
      fs.unlinkSync(locked);
    }
    if ((await get(port, '/')).status !== 200) throw new Error('server did not survive');
  });

  await test('unknown Host is refused; loopback names pass', async () => {
    for (const [host, want] of [
      ['evil.example', 403], ['localhost.evil.example', 403], ['192.0.2.7', 403],
      [`localhost:${port}`, 200], ['127.0.0.1', 200], [`[::1]:${port}`, 200]
    ]) {
      const r = await get(port, '/file' + txtPath, { Host: host });
      if (r.status !== want) throw new Error(`${host}: expected ${want} got ${r.status}`);
    }
  });

  await test('--host value, FILE_BROWSER_ALLOWED_HOSTS and 0.0.0.0 widen the Host check', async () => {
    const statusFor = async (bindHost, header) => {
      const s = createHttpServer({ assetsDir, host: bindHost });
      await new Promise((r) => s.listen(0, '127.0.0.1', r));
      const r = await get(s.address().port, '/', { Host: header });
      s.close();
      return r.status;
    };
    process.env.FILE_BROWSER_ALLOWED_HOSTS = 'box.tail.example, Other.example';
    const lan = Object.values(os.networkInterfaces()).flat().find((i) => i.family === 'IPv4' && !i.internal);
    const cases = [
      ['localhost', 'box.tail.example', 200], ['localhost', 'other.example:443', 200],
      ['192.0.2.7', '192.0.2.7:3556', 200], ['localhost', '192.0.2.7', 403],
      ['0.0.0.0', os.hostname(), 200], ['localhost', 'some-host', 403], ['0.0.0.0', 'evil.example', 403]
    ];
    if (lan) cases.push(['0.0.0.0', `${lan.address}:3556`, 200], ['localhost', lan.address, 403]);
    try {
      for (const [bindHost, header, want] of cases) {
        const got = await statusFor(bindHost, header);
        if (got !== want) throw new Error(`--host ${bindHost}, Host ${header}: expected ${want} got ${got}`);
      }
    } finally {
      delete process.env.FILE_BROWSER_ALLOWED_HOSTS;
    }
  });

  await test('HTML and SVG files are served with an opaque origin', async () => {
    const tokens = 'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads';
    for (const name of ['untrusted.html', 'untrusted.svg']) {
      const p = path.join(sandbox, name);
      fs.writeFileSync(p, '<svg xmlns="http://www.w3.org/2000/svg"/>');
      for (const suffix of ['', '?raw=1']) {
        const csp = (await get(port, '/file' + p + suffix)).headers['content-security-policy'];
        if (csp !== `sandbox ${tokens}`) throw new Error(`${name}${suffix}: ${csp}`);
      }
    }
    const page = (await get(port, `/view?file=${encodeURIComponent(path.join(sandbox, 'untrusted.html'))}`)).body.toString();
    if (!page.includes(`sandbox="${tokens}"`)) throw new Error('iframe sandbox attribute');
    if ((await get(port, '/file' + txtPath)).headers['content-security-policy']) throw new Error('CSP on a text file');
  });

  await test('a file that is not a script cannot be loaded as one', async () => {
    for (const name of ['.env', 'conf.toml', 'credentials', 'sibling.js']) {
      const p = path.join(sandbox, name);
      fs.writeFileSync(p, 'KEY = "x"\n');
      for (const headers of [{}, { Range: 'bytes=0-3' }]) {
        const h = (await get(port, '/file' + p, headers)).headers;
        if (h['x-content-type-options'] !== 'nosniff') throw new Error(`${name}: no nosniff`);
        if (h['content-type'].includes('javascript') !== name.endsWith('.js')) throw new Error(`${name}: ${h['content-type']}`);
      }
      fs.unlinkSync(p);
    }
  });

  await test('a markdown document cannot run a script', async () => {
    const p = path.join(sandbox, 'untrusted.md');
    fs.writeFileSync(p, [
      '---', 'note: "$`1;evil();//</script><!--<script>"', '---', '# T', '',
      '<script>evil()</script>', '<script nonce="{{nonce}}" src="/file/x.js"></script>', '', "`IFS=$'x'`", ''
    ].join('\n'));
    const [a, b] = [await get(port, `/view?file=${encodeURIComponent(p)}`), await get(port, `/view?file=${encodeURIComponent(p)}`)];
    const csp = a.headers['content-security-policy'] || '';
    const nonce = (/^script-src 'nonce-([^']+)'; object-src 'none'; base-uri 'none'$/.exec(csp) || [])[1];
    if (!nonce) throw new Error(`CSP: ${csp}`);
    if (b.headers['content-security-policy'] === csp) throw new Error('nonce reused');
    const html = a.body.toString();
    const trusted = html.split(`<script nonce="${nonce}"`).slice(1).map((s) => s.slice(0, s.indexOf('</script>')));
    if (trusted.length !== 6) throw new Error(`expected the page's 6 scripts, got ${trusted.length}`);
    const front = trusted.find((s) => s.includes('__frontmatter'));
    if (JSON.parse(front.match(/= (.*);/)[1]).note !== '$`1;evil();//</script><!--<script>') throw new Error('frontmatter mangled');
    if (!html.includes('<script>evil()</script>') || !html.includes('<script nonce="{{nonce}}"')) throw new Error('document text rewritten');
    if (!html.includes('IFS=$&#39;x&#39;')) throw new Error('$ sequence in document text rewritten');
  });

  await test('missing query params return 400', async () => {
    const r = await get(port, '/view');
    if (r.status !== 400) throw new Error(`expected 400 got ${r.status}`);
  });

  await test('non-existent file returns 404', async () => {
    const ghost = path.join(sandbox, 'no-such-file.png');
    const r = await get(port, `/view?file=${encodeURIComponent(ghost)}`);
    if (r.status !== 404) throw new Error(`expected 404 got ${r.status}`);
  });

  await test('GET /api/tree lists directory entries as JSON', async () => {
    const r = await get(port, `/api/tree?dir=${encodeURIComponent(sandbox)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const data = JSON.parse(r.body.toString());
    if (data.path !== sandbox) throw new Error('path mismatch');
    const names = data.entries.map((e) => e.name);
    if (!names.includes('sample.png')) throw new Error('sample.png missing');
    if (!names.includes('note.md')) throw new Error('note.md missing');
    if (!names.includes('sub')) throw new Error('sub dir missing');
    const md = data.entries.find((e) => e.name === 'note.md');
    if (md.fileType !== 'markdown') throw new Error('markdown not classified');
    const sub = data.entries.find((e) => e.name === 'sub');
    if (sub.kind !== 'dir') throw new Error('sub not dir');
  });

  await test('classify text/code/data/pdf', () => {
    if (classifyText('foo.js') !== 'code') throw new Error('js not code');
    if (classifyText('foo.txt') !== 'text') throw new Error('txt not text');
    if (classifyText('foo.json') !== 'data') throw new Error('json not data');
    if (classifyText('foo.csv') !== 'table') throw new Error('csv not table');
    if (classifyText('foo.TSV') !== 'table') throw new Error('TSV not table');
    if (classifyText('foo.XLSX') !== 'table') throw new Error('XLSX not table');
    if (classifyText('foo.pdf') !== 'pdf') throw new Error('pdf not pdf');
    if (classifyText('foo.png') !== null) throw new Error('png leaked into text');
    if (!isText('a.PY')) throw new Error('PY case-insensitive failed');
  });

  await test('sniffBinary detects null byte', () => {
    if (!sniffBinary(Buffer.from([0x48, 0x00, 0x49]))) throw new Error('miss null');
    if (sniffBinary(Buffer.from('hello world'))) throw new Error('false positive');
  });

  await test('GET /view renders code with hljs', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(jsPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!html.includes('hljs')) throw new Error('no hljs class');
    if (!html.includes('language-javascript')) throw new Error('lang not javascript');
    if (!html.includes('class="ln"')) throw new Error('line numbers missing');
    if (!html.includes('id="copy-btn"')) throw new Error('copy button missing');
  });

  await test('GET /view renders plain text', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(txtPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!html.includes('plain text line')) throw new Error('content missing');
    if (!html.includes('class="ln"')) throw new Error('line numbers missing');
  });

  await test('GET /view pretty-prints JSON', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(jsonPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    // hljs escapes quotes to &quot; - pretty-print indents to multi-line.
    if (!/&quot;a&quot;/.test(html)) throw new Error('json key missing');
    if (!/data-n="3"/.test(html)) throw new Error('json not pretty-printed (no line 3)');
  });

  await test('GET /view renders CSV as a table', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(csvPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!html.includes('class="csv-table"')) throw new Error('csv table missing');
    if (!html.includes('<th scope="col">name</th>')) throw new Error('header missing');
    if (!html.includes('<td>quoted, comma</td>')) throw new Error('quoted comma not parsed');
    if (!html.includes('multi\nline')) throw new Error('quoted newline not preserved');
    if (!html.includes('>Source</a>')) throw new Error('source toggle missing');
    if (html.includes('id="copy-btn"')) throw new Error('copy button should be hidden in table view');
  });

  await test('GET /view?file=*.csv&raw=1 bypasses table renderer', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(csvPath)}&raw=1`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (html.includes('class="csv-table"')) throw new Error('table leaked into raw view');
    if (!html.includes('language-plaintext')) throw new Error('raw csv source view missing');
  });

  await test('GET /view renders XLSX first sheet as a table', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(xlsxPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!html.includes('class="csv-table"')) throw new Error('xlsx table missing');
    if (!html.includes('<th scope="col">Name</th>')) throw new Error('xlsx header missing');
    if (!html.includes('<td>XLSX row</td>')) throw new Error('xlsx row missing');
    if (!html.includes('sheet: Survey')) throw new Error('sheet name missing');
    if (html.includes('>Source</a>')) throw new Error('source toggle should not show for xlsx');
  });

  await test('GET /view shows "binary" card for null-byte file', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(binPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!html.includes('looks binary')) throw new Error('binary notice missing');
    if (!html.includes('Open raw')) throw new Error('raw fallback link missing');
  });

  await test('classify html as html kind', () => {
    if (classifyText('foo.html') !== 'html') throw new Error('html not html');
    if (classifyText('foo.HTM') !== 'html') throw new Error('HTM not html');
  });

  await test('GET /view renders HTML via <iframe>', async () => {
    const htmlPath = path.join(sandbox, 'page.html');
    fs.writeFileSync(htmlPath, '<!doctype html><h1>Hi</h1>');
    const r = await get(port, `/view?file=${encodeURIComponent(htmlPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!/<iframe[^>]*class="html-frame"/.test(html)) throw new Error('iframe missing');
    if (!/sandbox=/.test(html)) throw new Error('sandbox attr missing');
    // raw=1 toggle returns source view with Render toggle, no Copy button
    const raw = await get(port, `/view?file=${encodeURIComponent(htmlPath)}&raw=1`);
    const rawHtml = raw.body.toString();
    if (!/class="ln"/.test(rawHtml)) throw new Error('raw=1 should show source with line numbers');
    if (!/href="\/view\?file=[^"]+"[^>]*>Render</.test(rawHtml)) throw new Error('Render toggle missing on HTML source view');
    if (/id="copy-btn"/.test(rawHtml)) throw new Error('Copy button should be hidden on HTML source view');
  });

  await test('non-HTML source view keeps Copy button + omits Render toggle', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(jsPath)}`);
    const html = r.body.toString();
    if (!/id="copy-btn"/.test(html)) throw new Error('Copy button missing for code view');
    if (/>Render</.test(html)) throw new Error('Render toggle leaked into non-HTML view');
  });

  await test('GET /view renders PDF via PDF.js viewer iframe', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(pdfPath)}`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (!/<iframe[^>]*\/assets\/pdfjs-viewer\/viewer\.html\?file=/.test(html)) {
      throw new Error('viewer iframe missing');
    }
    if (/<embed[^>]*application\/pdf/.test(html)) throw new Error('legacy <embed> still present');
  });

  await test('GET /view?file=*.pdf&raw=1 bypasses the PDF viewer', async () => {
    const r = await get(port, `/view?file=${encodeURIComponent(pdfPath)}&raw=1`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const html = r.body.toString();
    if (/pdfjs-viewer\/viewer\.html/.test(html)) throw new Error('viewer leaked into raw view');
    // raw=1 routes through renderTextView; for the synthetic fixture (no NUL
    // bytes) that produces a hljs source view, real binary PDFs would show
    // the binary fallback card. Either way the viewer must be absent - that's
    // the actual contract.
  });

  await test('tree-api classifies pdf', () => {
    const { classifyFile } = require('../lib/tree-api.cjs');
    if (classifyFile('/tmp/foo.pdf') !== 'pdf') throw new Error('lowercase pdf missed');
    if (classifyFile('/tmp/FOO.PDF') !== 'pdf') throw new Error('uppercase PDF missed');
    if (classifyFile('/tmp/foo.pdfx') === 'pdf') throw new Error('false positive on .pdfx');
    if (classifyFile('/tmp/foo.md') !== 'markdown') throw new Error('md regression');
    if (classifyFile('/tmp/foo.csv') !== 'table') throw new Error('csv not table');
    if (classifyFile('/tmp/foo.xlsx') !== 'table') throw new Error('xlsx not table');
  });

  await test('GET /assets/pdfjs-viewer/build/pdf.worker.mjs has javascript MIME', async () => {
    const r = await get(port, '/assets/pdfjs-viewer/build/pdf.worker.mjs');
    // Skip gracefully if postinstall hasn't populated assets (e.g. CI without npm install).
    if (r.status === 404) {
      console.log('  (skipped - assets not vendored; run `npm install` or postinstall)');
      return;
    }
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const ct = String(r.headers['content-type'] || '');
    if (!/javascript/.test(ct)) throw new Error(`expected javascript MIME, got ${ct}`);
  });

  await test('?root= override rebases sidebar treeRoot', async () => {
    // Default treeRoot is sandbox; override to subDir.
    const v = await get(port, `/view?file=${encodeURIComponent(imgPath)}&root=${encodeURIComponent(subDir)}`);
    if (v.status !== 200) throw new Error(`status ${v.status}`);
    if (!v.body.toString().includes(`data-tree-root="${subDir}"`)) {
      throw new Error('?root= override not reflected in sidebar');
    }
    // Invalid path falls back to default.
    const bad = await get(port, `/view?file=${encodeURIComponent(imgPath)}&root=${encodeURIComponent('/etc')}`);
    if (!bad.body.toString().includes(`data-tree-root="${sandbox}"`)) {
      throw new Error('disallowed ?root= should fall back to default');
    }
  });

  await test('?root= on /browse rebases sidebar', async () => {
    const r = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}&root=${encodeURIComponent(subDir)}`);
    if (!r.body.toString().includes(`data-tree-root="${subDir}"`)) {
      throw new Error('?root= override not applied on /browse');
    }
  });

  await test('Sidebar exposes rebase-up button', async () => {
    const r = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}`);
    if (!r.body.toString().includes('class="fb-sidebar-up"')) {
      throw new Error('rebase-up button missing');
    }
  });

  await test('Sidebar exposes resize handle', async () => {
    const r = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}`);
    const body = r.body.toString();
    if (!body.includes('class="fb-sidebar-resize"')) {
      throw new Error('resize handle missing');
    }
    if (!body.includes('aria-label="Resize file tree sidebar"')) {
      throw new Error('resize handle missing accessible label');
    }
  });

  await test('Gallery + single-view + markdown inject sidebar', async () => {
    const g = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}`);
    if (!g.body.toString().includes('class="fb-sidebar"')) throw new Error('gallery missing fb-sidebar');
    if (!g.body.toString().includes('/assets/sidebar.js')) throw new Error('gallery missing sidebar.js');
    const v = await get(port, `/view?file=${encodeURIComponent(imgPath)}`);
    if (!v.body.toString().includes('class="fb-sidebar"')) throw new Error('single-view missing fb-sidebar');
    const m = await get(port, `/view?file=${encodeURIComponent(mdPath)}`);
    if (!m.body.toString().includes('class="fb-sidebar"')) throw new Error('markdown missing fb-sidebar');
    if (!/has-fb-sidebar/.test(m.body.toString())) throw new Error('markdown body missing has-fb-sidebar class');
  });

  await test('sidebar.js reconciles tree-root in localStorage', async () => {
    const js = await get(port, '/assets/sidebar.js');
    if (js.status !== 200) throw new Error(`status ${js.status}`);
    const body = js.body.toString();
    if (!body.includes("'fb-tree-root'")) throw new Error('ROOT_KEY constant missing');
    if (!body.includes("'fb-sidebar-width'")) throw new Error('WIDTH_KEY constant missing');
  });

  await test('pages with sidebar inject blocking <head> redirect script', async () => {
    // The script runs synchronously during head parse so URL→localStorage
    // restore happens before any body paint (no flash on click).
    for (const url of [
      `/browse?dir=${encodeURIComponent(sandbox)}`,
      `/view?file=${encodeURIComponent(imgPath)}`,
      `/view?file=${encodeURIComponent(mdPath)}`,
      `/view?file=${encodeURIComponent(jsPath)}`,
    ]) {
      const r = await get(port, url);
      const body = r.body.toString();
      if (!/fb-tree-root[^]*location\.replace/.test(body)) {
        throw new Error(`head-blocking redirect script missing in ${url}`);
      }
    }
  });

  await test('GET /api/search recursively matches by basename', async () => {
    // Create a nested file the basename-substring "needle" can find.
    const deep = path.join(subDir, 'deep');
    fs.mkdirSync(deep);
    const target = path.join(deep, 'find-needle-here.md');
    fs.writeFileSync(target, '# match');

    const r = await get(port, `/api/search?dir=${encodeURIComponent(sandbox)}&q=needle&limit=10`);
    if (r.status !== 200) throw new Error(`status ${r.status}`);
    const data = JSON.parse(r.body.toString());
    if (!Array.isArray(data.results) || data.results.length === 0) {
      throw new Error('expected at least one result');
    }
    if (!data.results.some((x) => x.path === target)) {
      throw new Error('did not find nested target');
    }
  });

  await test('GET /api/tree hides dot entries by default; ?hidden=1 surfaces them', async () => {
    const dotFile = path.join(sandbox, '.secret');
    const dotDir = path.join(sandbox, '.config');
    fs.writeFileSync(dotFile, 'shh');
    fs.mkdirSync(dotDir, { recursive: true });

    const def = await get(port, `/api/tree?dir=${encodeURIComponent(sandbox)}`);
    const defNames = JSON.parse(def.body.toString()).entries.map((e) => e.name);
    if (defNames.includes('.secret') || defNames.includes('.config')) {
      throw new Error('dot entries leaked into default listing');
    }

    const shown = await get(port, `/api/tree?dir=${encodeURIComponent(sandbox)}&hidden=1`);
    const shownNames = JSON.parse(shown.body.toString()).entries.map((e) => e.name);
    if (!shownNames.includes('.secret')) throw new Error('.secret missing with hidden=1');
    if (!shownNames.includes('.config')) throw new Error('.config missing with hidden=1');
  });

  await test('GET /api/search ?hidden=1 includes dot-prefixed matches', async () => {
    const dotMatch = path.join(sandbox, '.secret-needle.txt');
    fs.writeFileSync(dotMatch, '');

    const off = await get(port, `/api/search?dir=${encodeURIComponent(sandbox)}&q=secret-needle`);
    const offData = JSON.parse(off.body.toString());
    if (offData.results.some((r) => r.path === dotMatch)) {
      throw new Error('dot file leaked into default search');
    }

    const on = await get(port, `/api/search?dir=${encodeURIComponent(sandbox)}&q=secret-needle&hidden=1`);
    const onData = JSON.parse(on.body.toString());
    if (!onData.results.some((r) => r.path === dotMatch)) {
      throw new Error('dot file missing with hidden=1');
    }
  });

  await test('Sidebar exposes hidden-toggle button', async () => {
    const r = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}`);
    if (!r.body.toString().includes('class="fb-sidebar-hidden"')) {
      throw new Error('hidden-toggle button missing');
    }
  });

  await test('GET /api/search rejects disallowed dir + missing params', async () => {
    const r1 = await get(port, `/api/search?dir=${encodeURIComponent('/etc')}&q=foo`);
    if (r1.status !== 403) throw new Error(`expected 403, got ${r1.status}`);
    const r2 = await get(port, `/api/search?dir=${encodeURIComponent(sandbox)}`);
    if (r2.status !== 400) throw new Error(`expected 400 for missing q, got ${r2.status}`);
  });

  await test('?root= propagates into rendered links', async () => {
    // Gallery folder cards include &root= so navigation never triggers redirect.
    // HTML-escapes the &, so check for &amp;root= in the served body.
    const g = await get(port, `/browse?dir=${encodeURIComponent(sandbox)}&root=${encodeURIComponent(sandbox)}`);
    const body = g.body.toString();
    if (!body.includes(`/browse?dir=${encodeURIComponent(subDir)}&amp;root=${encodeURIComponent(sandbox)}`)) {
      throw new Error('gallery folder link missing &root=');
    }
    if (!body.includes(`/view?file=${encodeURIComponent(mdPath)}&amp;root=${encodeURIComponent(sandbox)}`)) {
      throw new Error('gallery doc link missing &root=');
    }
  });

  server.close();
  fs.rmSync(sandbox, { recursive: true, force: true });

  if (failures > 0) {
    console.error(`\n${failures} test(s) failed`);
    process.exit(1);
  }
  console.log('\nAll tests passed');
}

main().catch((err) => {
  console.error('Test runner crashed:', err);
  process.exit(1);
});
