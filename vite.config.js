import { build, defineConfig } from 'vite';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// This small inline entry must run even when a webview stalls fetching the
// game's stylesheet, Three.js or a stale cached version of the entry point.
function arrival() {
  return {
    name: 'baltym-invite',
    transformIndexHtml: {
      order: 'post',
      async handler(html, ctx) {
        const { output } = [
          await build({
            configFile: false,
            logLevel: 'error',
            publicDir: false,
            build: {
              lib: { entry: resolve('src/arrival.js'), formats: ['iife'], name: 'IceArrival' },
              minify: 'oxc',
              target: 'es2017',
              write: false,
            },
          }),
        ].flat()[0];
        const css = await readFile('src/arrival.css', 'utf8');
        const styles = html.match(/<link [^>]*rel="stylesheet"[^>]*>/g) || [];
        const urls = styles.map((tag) => tag.match(/href="([^"]+)"/)[1]);
        // Static modulepreload is fetched by the browser's parser before
        // the messenger can hand off to Safari or Chrome. Restore these
        // hints only when this document will actually run the game.
        const hints = html.match(/<link [^>]*rel="modulepreload"[^>]*>/g) || [];
        const preload = hints.map((tag) => tag.match(/href="([^"]+)"/)[1]);
        for (const tag of [...styles, ...hints]) html = html.replace(tag, '');
        // Do not start a second game behind Telegram while switching to
        // Safari or Chrome. Leave Vite's development client untouched.
        const entry = html.match(
          /<script [^>]*type="module"[^>]*src="([^"]*(?:assets\/index-[\w-]+|src\/main)\.js)"[^>]*><\/script>/
        );
        if (!entry) throw new Error('Missing game module for the invitation screen');
        html = html.replace(entry[0], '');
        const bench = Object.values(ctx.bundle || {}).find(
          (item) => item.isEntry && item.name === 'road-test'
        );
        if (ctx.bundle && !bench) throw Error('Missing performance test entry');
        const trial = bench ? './' + bench.fileName : './src/road-test.js';
        const extra = [...(bench?.viteMetadata?.importedCss || [])].map((file) => './' + file);
        return html
          .replace('<!--arrival-style-->', () => '<style>' + css + '</style>')
          .replace(
            '<!--arrival-script-->',
            () =>
              '<script>' +
              output[0].code +
              '\nwindow.baltymArrival.start(' +
              JSON.stringify(entry[1]) +
              ',' +
              JSON.stringify(urls) +
              ',' +
              JSON.stringify(trial) +
              ',' +
              JSON.stringify(extra) +
              ',' +
              JSON.stringify(preload) +
              ');</script>'
          );
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [arrival()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 840,
    rolldownOptions: {
      input: { index: resolve('index.html'), 'road-test': resolve('src/road-test.js') },
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: /[\\/]node_modules[\\/]three[\\/](build|examples)[\\/]/ }],
        },
      },
    },
  },
});
