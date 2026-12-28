// Package the current single-entry build for opening directly on a computer.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const read = (file) => readFileSync(file, 'utf8');
const notices = read('dist/third-party-notices.txt');
const source = read('dist/index.html');
const script = read('dist/' + source.match(/src="([^"]+\.js)"/)[1]);
const css = read('dist/' + source.match(/href="([^"]+\.css)"/)[1]);
if (css.includes('url(./') || script.toLowerCase().includes('</script'))
  throw Error('Expected a standalone bundle');
const hash = createHash('sha256').update(script.replace(/\r\n?/g, '\n')).digest('base64');
const html = source
  .replace("script-src 'self'", "script-src 'sha256-" + hash + "'")
  .replace(/<script [^>]+><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace('</body>', () => '<script type="module">' + script + '</script></body>');
writeFileSync('LoopMukt.html', html + '\n<!--\n' + notices.replaceAll('--', '- -') + '\n-->');
