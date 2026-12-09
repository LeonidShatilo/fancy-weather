const path = require('node:path');
const HTMLWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const Dotenv = require('dotenv-webpack');
const ESLintPlugin = require('eslint-webpack-plugin');
const { version: coreJsVersion } = require('core-js/package.json');

const isDev = process.env.NODE_ENV === 'development';
const isProd = !isDev;

const filename = (ext) =>
  isDev ? `[name].${ext}` : `[name].[contenthash].${ext}`;

const optimization = () => {
  const config = { splitChunks: { chunks: 'all' } };
  if (isProd) {
    config.minimize = true;
    config.minimizer = ['...', new CssMinimizerPlugin()];
  }

  return config;
};

const plugins = () => [
  new HTMLWebpackPlugin({
    template: './index.html',
    minify: { collapseWhitespace: isProd },
  }),
  new MiniCssExtractPlugin({ filename: filename('css') }),
  new CopyWebpackPlugin({
    patterns: [
      {
        from: path.resolve(__dirname, 'src/assets'),
        to: path.resolve(__dirname, 'dist/assets'),
        noErrorOnMissing: true,
      },
    ],
  }),
  new Dotenv({ systemvars: true }),
  new ESLintPlugin(),
];

module.exports = {
  context: path.resolve(__dirname, 'src'),
  mode: isDev ? 'development' : 'production',
  entry: './app.js',
  output: {
    filename: `scripts/${filename('js')}`,
    path: path.resolve(__dirname, 'dist'),
    publicPath: '/',
    clean: true,
  },
  resolve: {
    extensions: ['.js', '.json', '.png'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@assets': path.resolve(__dirname, 'src/assets'),
      '@images': path.resolve(__dirname, 'src/assets/images'),
      '@scripts': path.resolve(__dirname, 'src/scripts'),
      '@styles': path.resolve(__dirname, 'src/styles'),
    },
  },
  devServer: {
    port: 8080,
    static: { directory: path.resolve(__dirname, 'dist') },
    hot: true,
    open: false,
    compress: true,
    historyApiFallback: true,
  },
  plugins: plugins(),
  optimization: optimization(),
  devtool: isDev ? 'source-map' : false,
  module: {
    rules: [
      { test: /\.html/, loader: 'html-loader' },
      {
        test: /\.css$/i,
        use: [MiniCssExtractPlugin.loader, 'css-loader'],
      },
      {
        test: /\.s[ac]ss$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          {
            loader: 'resolve-url-loader',
            options: {
              sourceMap: isDev,
            },
          },
          {
            loader: 'sass-loader',
            options: {
              sourceMap: true,
            },
          },
        ],
      },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            targets: '>= 0%',
            presets: ['@babel/preset-env'],
            plugins: [
              [
                'babel-plugin-polyfill-corejs3',
                { method: 'usage-global', version: coreJsVersion },
              ],
            ],
          },
        },
      },
      {
        test: /\.(?:svg|png|jpg|jpeg|gif)$/i,
        type: 'asset/resource',
        generator: { filename: 'assets/images/[name][ext]' },
      },
      {
        test: /\.(?:ttf|woff|woff2|eot)$/i,
        type: 'asset/resource',
        generator: { filename: 'assets/fonts/[name][ext]' },
      },
    ],
  },
};
