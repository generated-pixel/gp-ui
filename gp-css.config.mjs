import { defineConfig } from './packages/gp-css/dist/index.js';

export default defineConfig({
  content: ['./apps/gp-ui-demo/src/**/*.{html,ts,scss}'],
  inputCss: '@gp-css utilities;',
  output: './apps/gp-ui-demo/src/gp-css.generated.css',
  useLayer: true,
  minify: true
});
