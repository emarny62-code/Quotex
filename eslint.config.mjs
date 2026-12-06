import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'functions-reference/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
