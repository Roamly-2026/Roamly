import withNuxt from './.nuxt/eslint.config.mjs';
import prettierConfig from 'eslint-config-prettier';

const TAILWIND_CONCAT_RULES = [
  {
    selector:
      'TemplateLiteral > TemplateElement[tail=false][value.raw=/(^|\\s)[\\w&>=*.():\\[\\]-]+:$/]',
    message:
      'Tailwind cannot see a variant glued to an interpolation (e.g. `md:${X}`). Write the full class literally.',
  },
  {
    selector: 'TemplateLiteral > TemplateElement[value.raw=/^!/]',
    message:
      'Tailwind cannot see `${X}!`. Use a literal important class or an *Important spacing token.',
  },
  {
    selector: 'TemplateLiteral > TemplateElement[value.raw=/(^|\\s)!$/]',
    message: 'Tailwind cannot see `!${X}`. Write the full class literally.',
  },
];

export default withNuxt(
  prettierConfig, // Integrate Prettier configuration into the ESLint setup
  {
    // Customize ESLint rules
    rules: {
      'vue/multi-word-component-names': 'off',
      // Tailwind only generates classes that appear literally in the source, so a variant or the
      // important modifier glued to an interpolated token (`md:${X}`, `${X}!`) never gets CSS
      'no-restricted-syntax': ['error', ...TAILWIND_CONCAT_RULES],
      'vue/no-restricted-syntax': ['error', ...TAILWIND_CONCAT_RULES],
    },
  },
);
