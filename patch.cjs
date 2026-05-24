const fs = require('fs');
const replacements = [
  {
    files: ['node_modules/three-stdlib/libs/lottie.js', 'node_modules/three-stdlib/libs/lottie.cjs'],
    from: /var fetch = null;/gi,
    to: 'var fetch_replaced = null;',
  },
  {
    files: ['node_modules/three-stdlib/controls/ArcballControls.js'],
    from: /\r?\n\/\/# sourceMappingURL=ArcballControls\.js\.map\s*$/,
    to: '',
  },
];

for (const replacement of replacements) {
  for (const file of replacement.files) {
    if (fs.existsSync(file)) {
      const code = fs.readFileSync(file, 'utf8');
      const updated = code.replace(replacement.from, replacement.to);
      if (updated !== code) {
        fs.writeFileSync(file, updated);
        console.log('Patched ' + file);
      }
    }
  }
}
