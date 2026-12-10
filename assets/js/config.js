/* Public settings for the site's account service (Supabase).
 * The key below is the *publishable* key: it is designed to be public. What each person can see or change
 * is enforced by row-level security in the database, not by keeping this key secret. */
export const CLOUD = {
  url: "",
  key: "",
  google: false,
  prefix: "los_"
};
