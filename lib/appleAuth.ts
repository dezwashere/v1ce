import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";
import { supabase } from "./supabase";

/** Native Apple authentication. Cancellation returns null; no fabricated session fallback. */
export async function signInWithApple() {
  if (!(await AppleAuthentication.isAvailableAsync())) {
    throw new Error("Sign in with Apple is not available on this device.");
  }
  const rawNonce = Array.from(await Crypto.getRandomBytesAsync(32), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    });
  } catch (error) {
    if ((error as { code?: string })?.code === "ERR_REQUEST_CANCELED") return null;
    throw error;
  }
  if (!credential.identityToken) throw new Error("Apple did not return an identity token. Please try again.");
  const { data, error } = await supabase.auth.signInWithIdToken({ provider: "apple", token: credential.identityToken, nonce: rawNonce });
  if (error) throw error;
  if (!data.session || !data.user || data.user.is_anonymous) throw new Error("Apple sign-in did not create a session. Please try again.");
  const fullName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(" ");
  let nameSaved = true;
  if (fullName && !data.user.user_metadata?.full_name) {
    try {
      const { error: nameError } = await supabase.auth.updateUser({ data: { full_name: fullName } });
      nameSaved = !nameError;
    } catch {
      nameSaved = false;
    }
  }
  return { user: data.user, fullName, nameSaved };
}
