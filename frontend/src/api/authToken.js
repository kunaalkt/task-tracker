let accessToken = null;
let onAuthExpired = null;

let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function clearAccessToken() {
  accessToken = null;
}

export function setAuthExpiredHandler(handler) {
  onAuthExpired = handler;
}

export function notifyAuthExpired() {
  if (onAuthExpired) {
    onAuthExpired();
  }
}

/**
 * Ensures only one refresh request can happen at a time.
 */
export async function refreshAccessToken(refreshRequest) {
  if (!refreshPromise) {
    refreshPromise = refreshRequest()
      .then((data) => {
        if (!data?.accessToken) {
          throw new Error("Refresh response did not contain an access token");
        }

        setAccessToken(data.accessToken);

        return data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}
