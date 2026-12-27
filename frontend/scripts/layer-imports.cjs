const path = require('node:path');

const root = path.resolve(__dirname, '../src');
const allowed = new Map([
  ['app', ['providers', 'screens', 'shared']],
  ['providers', ['shared']],
  ['screens', ['widgets', 'features', 'entities', 'shared']],
  ['widgets', ['features', 'entities', 'shared']],
  ['features', ['entities', 'shared']],
  ['entities', ['shared']],
  ['shared', ['shared']],
]);

function describe(file) {
  const [layer, slice] = path.relative(root, file).split(path.sep);
  const name = ['app', 'providers'].includes(layer) ? layer : [layer, slice].join('/');
  return { layer, name };
}

module.exports = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const source = describe(context.filename);
    function check(node) {
      const specifier = node?.value;
      if (typeof specifier !== 'string') return;
      const alias = specifier.startsWith('@/');
      if (!alias && !specifier.startsWith('.')) return;
      const file = alias
        ? path.resolve(root, specifier.slice(2))
        : path.resolve(path.dirname(context.filename), specifier);
      const target = describe(file);
      if (!allowed.has(source.layer) || !allowed.has(target.layer)) {
        context.report({ node, message: 'Use a declared frontend layer.' });
      } else if (source.name === target.name) {
        const entry = path.join(root, source.name);
        if (alias || file === entry || file.replace(/\.tsx?$/, '') === path.join(entry, 'index')) {
          context.report({
            node,
            message: 'Use a relative internal import, not the public entry.',
          });
        }
      } else if (!allowed.get(source.layer).includes(target.layer)) {
        context.report({ node, message: `Forbidden import: ${source.name} → ${target.name}.` });
      } else if (specifier !== `@/${target.name}`) {
        context.report({ node, message: `Use the public API @/${target.name}.` });
      }
    }
    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      TSImportType: (node) => check(node.source ?? node.argument?.literal),
      "CallExpression[callee.name='require']": (node) => check(node.arguments[0]),
    };
  },
};
