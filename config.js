// Same Supabase project as the 2027 dashboard, so one sign-in covers both.
// The publishable key is safe here: the row level security rules on brand_items
// mean each signed-in person can only read and change their own rows.
// NEVER put the service_role / secret key in this file.
window.ART_CONFIG = {
  supabaseUrl: "https://jhrpcclabpogtshmtfrg.supabase.co",
  supabaseAnonKey: "sb_publishable_L47dVR759YFVhMaIp-jX-g_XHQ9c1bc",
};
