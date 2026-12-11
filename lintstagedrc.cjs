// .lintstagedrc.cjs — chunked lint-staged tasks (replaces the "lint-staged"
// key in package.json; delete that key, this file takes over).
//
// Why: Windows cmd.exe caps a single command line at 8191 characters.
// lint-staged normally passes ALL staged files to one command, so a bulk
// commit (e.g. the first React commit, 249 files) makes
// `eslint --fix <all files>` exceed the limit and fail with
// "The command line is too long" (husky pre-commit fails, nothing commits).
// Splitting the files into chunks of 40 keeps every command well under
// the limit. Normal day-to-day commits (a few files) are unaffected.
const CHUNK_SIZE = 40;

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function quoted(files) {
  return files.map((f) => `"${f}"`).join(" ");
}

module.exports = {
  "*.{ts,tsx}": (filenames) => {
    const chunks = chunk(filenames, CHUNK_SIZE);
    return [
      ...chunks.map((c) => `eslint --fix ${quoted(c)}`),
      ...chunks.map((c) => `prettier --write ${quoted(c)}`),
    ];
  },
  "*.{json,md,css,html}": (filenames) => {
    const chunks = chunk(filenames, CHUNK_SIZE);
    return chunks.map((c) => `prettier --write ${quoted(c)}`);
  },
};
