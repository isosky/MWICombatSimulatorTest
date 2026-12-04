const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = (env = {}) => {
  const useStableMain = env['stable-main'];
  return {
    entry: './src/main.js',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle.js',
      clean: true,
    },
    mode: 'development',
    devtool: 'source-map',
    devServer: {
      static: {
        directory: path.join(__dirname, useStableMain ? 'docs' : 'dist'),
      },
      devMiddleware: useStableMain ? {
        publicPath: '/test/',
      } : undefined,
      compress: true,
      port: 9000,
      open: true,
    },
    plugins: [
      new CopyWebpackPlugin({
        patterns: [
          { from: path.resolve(__dirname, 'patchNote.json'), to: 'patchNote.json' },
          { from: path.resolve(__dirname, 'index.html'), to: 'index.html' }, // Correctly copy to dist/index.html
          { from: path.resolve(__dirname, 'js'), to: 'js' },
          { from: path.resolve(__dirname, 'src/talismanTooltips.js'), to: 'js/talismanTooltips.js' },
          { from: path.resolve(__dirname, 'locales'), to: 'locales' },
          { from: path.resolve(__dirname, 'src/assets/drop-items.svg'), to: 'assets/drop-items.svg' },
          ...(useStableMain ? [] : [{ from: path.resolve(__dirname, 'docs/test'), to: 'test' }]),
        ],
      }),
    ],
  };
};
