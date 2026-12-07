// Авторизация через Supabase Auth (логин "sonia" -> email "sonya@wishlist.local").
const Auth = {
  async login(login, pass) {
    const raw = login.trim().toLowerCase();
    if (raw !== 'sonia') return false;
    const { data, error } = await window.sb.auth.signInWithPassword({
      email: 'sonya@wishlist.local',
      password: pass,
    });
    return !error && !!data.session;
  },
  async user() {
    const { data } = await window.sb.auth.getSession();
    return data.session ? 'Соня' : null;
  },
  async logout() {
    await window.sb.auth.signOut();
  },
};
