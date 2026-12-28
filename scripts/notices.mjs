import { readFileSync, writeFileSync } from 'node:fs';
const read = (file) => readFileSync(file, 'utf8');
const notices = ['react', 'react-dom', 'scheduler', 'lucide-react', '@fontsource-variable/manrope']
  .map((pkg) => pkg + '\n' + read('node_modules/' + pkg + '/LICENSE'))
  .join('\n\n');
writeFileSync('dist/third-party-notices.txt', notices);
