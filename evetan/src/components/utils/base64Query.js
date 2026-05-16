// utils/base64Query.js
export const encodeQueryParamsToBase64 = (queryParams = {}) => {
  if (!queryParams || typeof queryParams !== 'object') {
    return btoa(queryParams);
  } else {
    const queryString = Object.entries(queryParams)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');

    return btoa(queryString);
  }
};
export const decodeBase64ToQueryParams = (base64String) => {
  if (!base64String || typeof base64String !== 'string') return {};
  const decodedString = atob(base64String);
  const queryParams = {};
  decodedString.split('&').forEach((pair) => {
    const [key, value] = pair.split('=');
    queryParams[key] = decodeURIComponent(value);
  });
  return queryParams;
};
