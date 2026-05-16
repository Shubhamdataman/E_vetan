const isProduction = process.env.NODE_ENV === 'production';

const remotes = isProduction
  ? {
      evetan: 'evetan@/evetan/remoteEntry.js',
    }
  : ['evetan'];

module.exports = {
  name: 'main_app',
  remotes,
  exposes: {
    './self': './src/self',
    './DmContext': './src/context/DmContext',
  },
  shared: (libraryName, defaultConfig) => {
      if(libraryName === 'react' || libraryName === 'react-dom') {
        return {
          ...defaultConfig,
          singleton: true,
          eager: true,
          requiredVersion: '18.3.1',
          strictVersion: false,
        }
    } 
       return defaultConfig;
  }
};