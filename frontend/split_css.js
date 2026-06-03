const fs = require('fs');
const path = require('path');

const indexCssPath = path.join(__dirname, 'src', 'index.css');
const componentsDir = path.join(__dirname, 'src', 'components');

let css = fs.readFileSync(indexCssPath, 'utf8');
const lines = css.split('\n');

// Helper to extract lines (1-indexed)
function extractLines(start, end) {
  return lines.slice(start - 1, end).join('\n');
}

// We will write the components CSS
const authCss = extractLines(808, 882);
const createPostCss = extractLines(602, 668);
const profileCss = extractLines(669, 807);
const postCardCss1 = extractLines(240, 517);
const postCardCss2 = extractLines(883, 931);
const postCardCss = postCardCss1 + '\n\n' + postCardCss2;

fs.writeFileSync(path.join(componentsDir, 'Auth.css'), authCss);
fs.writeFileSync(path.join(componentsDir, 'CreatePost.css'), createPostCss);
fs.writeFileSync(path.join(componentsDir, 'Profile.css'), profileCss);
fs.writeFileSync(path.join(componentsDir, 'PostCard.css'), postCardCss);

// Remove extracted lines from index.css
// To avoid index shifting, we replace the lines with empty strings, or we can just filter them out.
const linesToRemove = new Set([
  ...Array.from({length: 882 - 808 + 1}, (_, i) => i + 808),
  ...Array.from({length: 668 - 602 + 1}, (_, i) => i + 602),
  ...Array.from({length: 807 - 669 + 1}, (_, i) => i + 669),
  ...Array.from({length: 517 - 240 + 1}, (_, i) => i + 240),
  ...Array.from({length: 931 - 883 + 1}, (_, i) => i + 883),
]);

const newCssLines = lines.filter((_, i) => !linesToRemove.has(i + 1));
fs.writeFileSync(indexCssPath, newCssLines.join('\n'));

console.log('CSS split successfully');
