/**
 * Dynamically load a remoteEntry.js script for module federation.
 * @param {string} remoteName - The remote name (e.g. 'pos')
 * @param {string} remoteUrl - The URL to the remoteEntry.js script
 * @returns {Promise<void>}
 */
export function loadRemote(remoteName, remoteUrl) {
  return new Promise((resolve, reject) => {
    if (window[remoteName]) {
      // Remote already loaded
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = remoteUrl;
    script.type = 'text/javascript';
    script.async = true;
    script.onload = () => {
      resolve();
    };
    script.onerror = () => {
      reject(new Error(`Failed to load remote: ${remoteName} from ${remoteUrl}`));
    };
    document.head.appendChild(script);
  });
}
