const { composePlugins, withNx } = require('@nx/webpack');
const { withReact } = require('@nx/react');
const { withModuleFederation } = require('@nx/module-federation/webpack');
const { DefinePlugin } = require('webpack');
const dotenv = require('dotenv');
const path = require('path');

const baseConfig = require('./module-federation.config');

const config = {
  ...baseConfig,
};

// Load .env.local from workspace root
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

module.exports = composePlugins(
  withNx(),
  withReact(),
  withModuleFederation(config, { dts: false }),
  (config) => {
    // Inject all NX_ prefixed vars
    const nxEnvVars = Object.keys(process.env)
      .filter((key) => key.startsWith('NX_') && key !== 'NX_MF_DEV_REMOTES')
      .reduce((acc, key) => {
        acc[`process.env.${key}`] = JSON.stringify(process.env[key]);
        return acc;
      }, {});

    config.plugins.push(new DefinePlugin(nxEnvVars));

    return config;
  }
);