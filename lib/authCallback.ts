function urlParam(url: string, name: string) {
  const match = url.match(new RegExp("[?#&]" + name + "=([^&#]*)"));
  return match ? decodeURIComponent(match[1].replace(/\+/g, " ")) : null;
}

/** Reject malformed/error OAuth callbacks before consulting any existing session. */
export function parseAuthCallback(url: string) {
  const providerError = urlParam(url, "error_description") || urlParam(url, "error");
  if (providerError) throw new Error(providerError);
  const code = urlParam(url, "code");
  if (code) return { kind: "code", code } as const;
  const accessToken = urlParam(url, "access_token");
  const refreshToken = urlParam(url, "refresh_token");
  if (accessToken && refreshToken) return { kind: "tokens", accessToken, refreshToken } as const;
  throw new Error("Sign-in returned no authorization credentials. Please try again.");
}
