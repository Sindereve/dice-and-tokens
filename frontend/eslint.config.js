const expo = require('eslint-config-expo/flat');
module.exports = [
  ...expo,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { fami: { rules: { 'layer-imports': require('./scripts/layer-imports.cjs') } } },
    rules: {
      'fami/layer-imports': 'error',
      'import/no-cycle': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      'react/prefer-stateless-function': 'error',
    },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['axios', '@/shared/api'],
          patterns: ['**/api/**', '**/api'],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.name='fetch']",
          message: 'Keep requests in api modules.',
        },
        { selector: 'JSXText[value=/\\S/]', message: 'Use i18next for visible text.' },
        {
          selector:
            "Property[key.name=/^(padding|margin|gap|rowGap|columnGap)/][value.type='Literal']",
          message: 'Use SPACE tokens.',
        },
        {
          selector:
            "Property[key.name=/^(fontSize|fontWeight|fontFamily|letterSpacing|lineHeight)$/][value.type='Literal']",
          message: 'Use TYPOGRAPHY tokens.',
        },
        {
          selector: "Property[key.name=/^(color|.*Color)$/][value.type='Literal']",
          message: 'Use theme color tokens.',
        },
      ],
    },
  },
  { ignores: ['android/**', 'ios/**', '.expo/**', 'dist/**', 'coverage/**'] },
];
