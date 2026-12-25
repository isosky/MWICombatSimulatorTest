const path = require('path');
const fs = require('fs');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');

const itemSpritePath = path.resolve(__dirname, 'src/assets/game-items.svg');

module.exports = () => {
  return {
    entry: './src/main.js',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle.js',
      publicPath: './',
      clean: true,
    },
    mode: 'development',
    devtool: 'source-map',
    devServer: {
      devMiddleware: {
        publicPath: '/',
      },
      static: {
        directory: path.join(__dirname, 'dist'),
      },
      compress: true,
      port: 9000,
      open: true,
    },
    plugins: [
      new webpack.DefinePlugin({
        DROP_ITEM_ICON_NAMES: webpack.DefinePlugin.runtimeValue(() => {
          const sprite = fs.readFileSync(itemSpritePath, 'utf8');
          const names = [...sprite.matchAll(/<symbol\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]);
          if (names.length === 0) throw new Error('No item icons found in game-items.svg');
          return JSON.stringify(names);
        }, { fileDependencies: [itemSpritePath] }),
      }),
      new CopyWebpackPlugin({
        patterns: [
          { from: path.resolve(__dirname, 'patchNote.json'), to: 'patchNote.json' },
          { from: path.resolve(__dirname, 'index.html'), to: 'index.html' }, // Correctly copy to dist/index.html
          { from: path.resolve(__dirname, 'js'), to: 'js' },
          { from: path.resolve(__dirname, 'src/talismanTooltips.js'), to: 'js/talismanTooltips.js' },
          { from: path.resolve(__dirname, 'locales'), to: 'locales' },
          { from: itemSpritePath, to: 'assets/game-items.svg' },
        ],
      }),
    ],
  };
};
