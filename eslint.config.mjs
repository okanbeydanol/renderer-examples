import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import jsdoc from 'eslint-plugin-jsdoc';
import preferArrow from 'eslint-plugin-prefer-arrow';
import promise from 'eslint-plugin-promise';
import importX from 'eslint-plugin-import-x';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import unusedImports from 'eslint-plugin-unused-imports';
import jest from 'eslint-plugin-jest';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';

export default [
  /* ======================================================
   * IGNORE / FILE SCOPE
   * ====================================================== */
  {
    ignores: [
      'dist',
      'build',
      'node_modules',
      'coverage',
      'public',
      'src/assets/**/*.js',
      // Root-level config files are written in plain JS and are NOT in
      // tsconfig.eslint.json's `include`. Linting them would crash the
      // @typescript-eslint parser with "file not found in any of the
      // provided project(s)". They're config, not application code —
      // no lint value.
      'prettier.config.js',
    ],
  },

  /* ======================================================
   * GLOBAL CONFIG
   * ====================================================== */
  {
    files: ['**/*.{ts,tsx,js}'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'module',
      globals: {
        ...globals.es2021,
        ...globals.node,
        node: true,
        NodeJS: true,
      },
      parser: tseslint.parser,
      parserOptions: {
        project: ['./tsconfig.eslint.json'],
        parser: '@typescript-eslint/parser',
      },
    },
    settings: {
      'import-x/resolver': {
        typescript: {
          project: ['./tsconfig.eslint.json'],
          alwaysTryTypes: true,
        },
        node: {
          extensions: ['.js', '.ts', '.tsx', '.d.ts'],
        },
      },
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          project: ['./tsconfig.eslint.json'],
          alwaysTryTypes: true,
          extensions: ['.ts', '.tsx', '.d.ts', '.json'],
        }),
      ],

      'import-x/ignore': ['bun:*'],
      jsdoc: { mode: 'typescript' },
    },
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      jsdoc,
      'prefer-arrow': preferArrow,
      promise,
      'import-x': importX,
      'unused-imports': unusedImports,
      jest,
      prettier: prettierPlugin,
    },

    /* ======================================================
     * RULES
     * ====================================================== */
    rules: {
      /* ------------------------------------------------------
     * BASE / TYPESCRIPT / NODE RULES
     * ------------------------------------------------------ */
      ...js.configs.recommended.rules,
      ...tseslint.configs.recommendedTypeChecked[0].rules,
      ...tseslint.configs.stylisticTypeChecked[0].rules,

      /* ------------------------------------------------------
       * TYPESCRIPT RULES
       * ------------------------------------------------------ */
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/no-use-before-define': ['error', {
        functions: false,
        classes: true,
        variables: true
      }],
      '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/explicit-module-boundary-types': ['error', { allowArgumentsExplicitlyTypedAsAny: true }],
      '@typescript-eslint/no-misused-promises': 'warn',
      '@typescript-eslint/no-empty-function': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-inferrable-types': ['error', { ignoreParameters: true }],
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/no-redeclare': 'error',
      '@typescript-eslint/no-this-alias': 'error',
      '@typescript-eslint/no-unused-vars': ['warn', {
        vars: 'all',
        args: 'none',
        ignoreRestSiblings: true
      }],
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: { regex: '^I[A-Z]', match: true },
        },
        { selector: 'typeLike', format: ['PascalCase'] },
      ],
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-check': false,
        },
      ],
      'no-unused-vars': 'off',
      '@typescript-eslint/consistent-indexed-object-style': ['error', 'record'],
      '@typescript-eslint/no-misused-new': 'error',
      '@typescript-eslint/no-namespace': 'error',
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/no-var-requires': 'error',
      '@typescript-eslint/prefer-as-const': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/prefer-readonly': 'error',
      '@typescript-eslint/unified-signatures': 'error',
      '@typescript-eslint/adjacent-overload-signatures': 'error',


      /* ------------------------------------------------------
       * IMPORT RULES
       * ------------------------------------------------------ */
      'import-x/order': [
        'error',
        {
          groups: [['builtin', 'external'], 'internal', ['parent', 'sibling', 'index']],
          'newlines-between': 'always',
        },
      ],
      'import-x/no-duplicates': 'error',
      'import-x/no-unresolved': 'error',
      'import-x/no-named-as-default': 'error',
      'import-x/no-named-as-default-member': 'warn',
      'import-x/no-deprecated': 'warn',
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: ['**/*.test.ts', '**/*.spec.ts'] }],
      'import-x/first': 'error',
      'import-x/no-absolute-path': 'error',
      'import-x/no-cycle': 'warn',
      'import-x/no-self-import': 'error',
      'import-x/no-useless-path-segments': 'error',
      'import-x/extensions': ['error', 'never', { ts: 'never', json: 'always' }],
      'import-x/prefer-default-export': 'off',
      'import-x/no-default-export': 'off',
      'import-x/no-named-default': 'error',
      'import-x/newline-after-import': 'error',
      'import-x/no-mutable-exports': 'error',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'import-x/no-relative-parent-imports': 'off',

      /* ------------------------------------------------------
       * PROMISE RULES
       * ------------------------------------------------------ */
      'promise/catch-or-return': ['warn', {
        allowFinally: true,
        terminationMethod: ['catch', 'finally']
      }],
      'promise/always-return': 'warn',
      'promise/no-return-wrap': 'error',
      'promise/no-nesting': 'warn',
      'promise/no-new-statics': 'error',
      'promise/no-callback-in-promise': 'warn',
      'promise/param-names': 'error',
      'promise/prefer-await-to-then': 'warn',
      'promise/avoid-new': 'warn',

      /* ------------------------------------------------------
       * GENERAL JS BEST PRACTICES
       * ------------------------------------------------------ */
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      curly: 'error',
      eqeqeq: 'error',
      'array-callback-return': 'error',
      'constructor-super': 'error',
      'for-direction': 'error',
      'getter-return': 'error',
      'no-async-promise-executor': 'error',
      'no-await-in-loop': 'warn',
      'no-class-assign': 'error',
      'no-compare-neg-zero': 'error',
      'no-cond-assign': 'error',
      'no-const-assign': 'error',
      'no-constant-binary-expression': 'error',
      'no-constant-condition': 'error',
      'no-constructor-return': 'error',
      'no-control-regex': 'error',
      'no-debugger': 'error',
      'no-dupe-args': 'error',
      'no-dupe-class-members': 'error',
      'no-dupe-else-if': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-duplicate-imports': 'error',
      'no-empty-character-class': 'error',
      'no-empty-pattern': 'error',
      'no-ex-assign': 'error',
      'no-fallthrough': 'error',
      'no-func-assign': 'error',
      'no-import-assign': 'error',
      'no-inner-declarations': 'error',
      'no-invalid-regexp': 'error',
      'no-irregular-whitespace': 'error',
      'no-loss-of-precision': 'error',
      'no-misleading-character-class': 'error',
      'no-new-native-nonconstructor': 'error',
      'no-obj-calls': 'error',
      'no-promise-executor-return': 'error',
      'no-prototype-builtins': 'error',
      'no-self-assign': 'error',
      'no-self-compare': 'error',
      'no-setter-return': 'error',
      'no-sparse-arrays': 'error',
      'no-template-curly-in-string': 'error',
      'no-this-before-super': 'error',
      'no-unassigned-vars': 'error',
      'no-unexpected-multiline': 'error',
      'no-unmodified-loop-condition': 'error',
      'no-unreachable': 'error',
      'no-unreachable-loop': 'error',
      'no-unsafe-finally': 'error',
      'no-unsafe-negation': 'error',
      'no-unsafe-optional-chaining': 'error',
      'no-unused-private-class-members': 'error',
      'no-use-before-define': 'error',
      'no-useless-backreference': 'error',
      'no-useless-concat': 'error',
      'no-useless-return': 'error',
      'no-var': 'error',
      'use-isnan': 'error',
      'valid-typeof': 'error',

      /* ------------------------------------------------------
       * STYLISTIC RULES
       * ------------------------------------------------------ */
      'accessor-pairs': 'error',
      'arrow-body-style': ['error', 'as-needed'],
      'block-scoped-var': 'error',
      camelcase: 'error',
      'class-methods-use-this': 'error',
      complexity: 'error',
      'consistent-return': 'error',
      'consistent-this': 'error',
      'default-case': 'error',
      'default-case-last': 'error',
      'default-param-last': 'error',
      'dot-notation': 'error',
      'func-name-matching': 'error',
      'func-names': ['error', 'as-needed'],
      'func-style': 'error',
      'grouped-accessor-pairs': 'error',
      'guard-for-in': 'error',
      'id-denylist': 'error',
      'id-match': 'error',
      'init-declarations': 'error',
      'logical-assignment-operators': 'error',
      'max-classes-per-file': 'error',
      'max-depth': 'error',
      'max-nested-callbacks': 'error',
      'no-alert': 'error',
      'no-array-constructor': 'error',
      'no-bitwise': 'error',
      'no-caller': 'error',
      'no-case-declarations': 'error',
      'no-continue': 'error',
      'no-delete-var': 'error',
      'no-div-regex': 'error',
      'no-else-return': 'error',
      'no-empty': 'error',
      'no-empty-function': 'error',
      'no-empty-static-block': 'error',
      'no-eq-null': 'error',
      'no-eval': 'error',
      'no-extend-native': 'error',
      'no-extra-bind': 'error',
      'no-extra-boolean-cast': 'error',
      'no-extra-label': 'error',
      'no-global-assign': 'error',
      'no-implicit-coercion': 'error',
      'no-implicit-globals': 'error',
      'no-implied-eval': 'error',
      'no-inline-comments': 'error',
      'no-invalid-this': 'error',
      'no-iterator': 'error',
      'no-label-var': 'error',
      'no-labels': 'error',
      'no-lone-blocks': 'error',
      'no-lonely-if': 'error',
      'require-atomic-updates': 'error',
      'no-loop-func': 'error',
      'no-multi-assign': 'error',
      'no-multi-str': 'error',
      'no-negated-condition': 'error',
      'no-new': 'error',
      'no-new-func': 'error',
      'no-multi-spaces': 'error',
      'no-new-wrappers': 'error',
      'no-nonoctal-decimal-escape': 'error',
      'no-object-constructor': 'error',
      'no-octal': 'error',
      'no-octal-escape': 'error',
      'no-param-reassign': 'error',
      'no-plusplus': 'error',
      'no-proto': 'error',
      'no-redeclare': 'error',
      'no-regex-spaces': 'error',
      'no-return-assign': 'error',
      'no-script-url': 'error',
      'no-sequences': 'error',
      'no-shadow-restricted-names': 'error',
      'no-throw-literal': 'error',
      'no-undef-init': 'error',
      'no-undefined': 'warn',
      'no-undef': 'off',
      'no-unneeded-ternary': 'error',
      'no-unused-expressions': 'error',
      'no-unused-labels': 'error',
      'no-useless-call': 'error',
      'no-useless-catch': 'error',
      'no-useless-computed-key': 'error',
      'no-useless-constructor': 'error',
      'no-useless-escape': 'error',
      'no-useless-rename': 'error',
      'no-warning-comments': 'error',
      'no-with': 'error',
      'object-shorthand': ['error', 'always'],
      'one-var': ['error', 'never'],
      'operator-assignment': 'error',
      'prefer-arrow-callback': 'error',
      'prefer-const': 'error',
      'prefer-destructuring': 'error',
      'prefer-exponentiation-operator': 'error',
      'prefer-named-capture-group': 'error',
      'prefer-numeric-literals': 'error',
      'prefer-object-has-own': 'error',
      'prefer-object-spread': 'error',
      'prefer-regex-literals': 'error',
      'prefer-rest-params': 'error',
      'prefer-spread': 'error',
      'prefer-template': 'error',
      radix: 'error',
      'require-await': 'error',
      'require-unicode-regexp': 'error',
      'require-yield': 'error',
      'sort-imports': ['error', { ignoreDeclarationSort: true, ignoreMemberSort: false }],
      'sort-keys': 'error',
      'sort-vars': 'error',
      strict: 'error',
      'symbol-description': 'error',
      'vars-on-top': 'error',
      yoda: 'error',
      'wrap-iife': ['error', 'inside'],
      'prefer-promise-reject-errors': ['error', { allowEmptyReject: true }],
      'array-bracket-spacing': ['error', 'never'],

      /* ------------------------------------------------------
       * FORMATTING / STYLE / PRETTIER
       * ------------------------------------------------------ */
      'object-curly-spacing': ['error', 'always'],
      'comma-dangle': ['error', 'always-multiline'],
      'no-trailing-spaces': 'error',
      'eol-last': 'error',
      'key-spacing': ['error', { beforeColon: false, afterColon: true }],
      'linebreak-style': ['error', 'unix'],
      'max-len': ['error', { code: 140 }],
      'function-call-argument-newline': ['error', 'consistent'],
      'function-paren-newline': ['error', 'multiline-arguments'],
      'new-parens': 'error',
      'padded-blocks': ['error', { classes: 'always', blocks: 'never', switches: 'never' }],
      'padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: '*', next: 'function' },
      ],
      'prefer-arrow/prefer-arrow-functions': ['error', {
        singleReturnOnly: true,
        allowStandaloneDeclarations: true
      }],
      'quote-props': ['error', 'consistent-as-needed'],
      semi: ['error', 'always'],
      quotes: ['error', 'single', { avoidEscape: true }],
      'space-infix-ops': 'error',
      'space-before-blocks': 'error',
      'space-before-function-paren': ['error', 'never'],
      'spaced-comment': ['error', 'always', { exceptions: ['-', '+'], markers: ['/'] }],
      'arrow-spacing': ['error', { before: true, after: true }],
      'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1 }],
      'template-curly-spacing': ['error', 'never'],
      'no-whitespace-before-property': 'error',
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'pow', message: 'Use the exponentiation operator (**) instead.' },
      ],
      'no-shadow': 'error',
      'array-element-newline': ['error', 'consistent'],
      'computed-property-spacing': ['error', 'never'],
      'react/jsx-tag-spacing': [
        'error',
        {
          closingSlash: 'never',
          beforeSelfClosing: 'always',
          afterOpening: 'never',
          beforeClosing: 'never',
        },
      ],
      'capitalized-comments': 'error',
      'no-restricted-exports': 'error',
      'no-restricted-globals': 'error',
      'no-restricted-imports': 'error',
      'no-restricted-syntax': 'error',

      /* ------------------------------------------------------
       * JSDOC RULES
       * ------------------------------------------------------ */
      'jsdoc/check-alignment': 'error',
      'jsdoc/check-tag-names': 'error',
      'jsdoc/require-description': 'warn',
      'jsdoc/check-param-names': 'error',
      'jsdoc/check-types': 'error',
      'jsdoc/require-param': 'error',
      'jsdoc/require-param-type': 'error',
      'jsdoc/require-param-description': 'error',
      'jsdoc/require-returns': 'error',
      'jsdoc/require-returns-type': 'error',
      'jsdoc/require-returns-description': 'error',

      /* ------------------------------------------------------
       * JEST RULES
       * ------------------------------------------------------ */
      'jest/no-disabled-tests': 'warn',
      'jest/no-identical-title': 'error',
      'jest/prefer-to-have-length': 'warn',
      'jest/valid-expect': 'error',
      'jest/no-conditional-expect': 'error',
      'jest/no-standalone-expect': 'error',
      'jest/expect-expect': 'off',
      'jest/no-done-callback': 'off',

      /* ------------------------------------------------------
       * PRETTIER RULES
       * ------------------------------------------------------ */
      ...prettierConfig.rules,
      'prettier/prettier': 'error',
    },
  },
  {
    /* ------------------------------------------------------
     * PROJECT OVERRIDES (mock-api skeleton)
     * sort-keys forces alphabetical object keys in every schema/config object.
     * That fights fast resource authoring and makes freshly generated
     * scaffolds fail lint immediately, with no correctness benefit — disabled.
     * ------------------------------------------------------ */
    rules: {
      'sort-keys': 'off',
    },
  },
];
