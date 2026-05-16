const fs = require('fs');
const path = require('path');

try {
  const packageJsonPath = path.join(
    __dirname,
    '../node_modules/react-dropzone/dist/es/package.json'
  );

  const packageJson = {
    type: 'module',
    version: '14.3.8',
  };

  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  // console.log('✓ Fixed react-dropzone package.json with version 14.3.8');
} catch (error) {
  console.warn('⚠ Could not fix react-dropzone package.json:', error.message);
}