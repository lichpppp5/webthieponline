// Chế độ DEMO: không cần máy chủ, mọi dữ liệu lưu trong localStorage của trình duyệt.
import type { DataApi } from "./api";
import type { AppUser, Guest, Invitation, Order, PlanId, Promo, Rsvp, SiteSettings, Wish } from "../types";
import { normalizeContent } from "../catalog";
import { randomId } from "../format";
import { demoAdminEmails, newOrderCode, normCode, normalizeSettings, quote } from "../plans";

interface DemoUserRow { id: string; email: string; created_at: string }
interface DB {
  invitations: Invitation[]; guests: Guest[]; rsvps: Rsvp[]; wishes: Wish[]; contacts: unknown[];
  users: DemoUserRow[]; orders: Order[]; promos: Promo[]; settings: Partial<SiteSettings> | null;
}
const KEY = "loimoi-demo-db";
const UKEY = "loimoi-demo-user";
const empty = (): DB => ({ invitations: [], guests: [], rsvps: [], wishes: [], contacts: [], users: [], orders: [], promos: [], settings: null });

function load(): DB {
  try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return empty(); }
}
function save(db: DB) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch { throw new Error("Bộ nhớ trình duyệt đã đầy. Hãy xóa bớt ảnh hoặc dùng chế độ Supabase."); }
}
const now = () => new Date().toISOString();
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : randomId(16));
const listeners = new Set<(u: AppUser | null) => void>();
function currentUser(): AppUser | null {
  try { return JSON.parse(localStorage.getItem(UKEY) || "null"); } catch { return null; }
}
function setUser(u: AppUser | null) {
  if (u) {
    const db = load();
    if (!db.users.some((x) => x.id === u.id)) { db.users.push({ ...u, created_at: now() }); try { save(db); } catch {} }
  }
  try { u ? localStorage.setItem(UKEY, JSON.stringify(u)) : localStorage.removeItem(UKEY); } catch {}
  listeners.forEach((f) => f(u));
}
function needUser() {
  const u = currentUser();
  if (!u) throw new Error("Bạn cần đăng nhập.");
  return u;
}
const fix = (i: Invitation): Invitation => ({ ...i, plan: i.plan || "free", content: normalizeContent(i.content, i.template) });
const isAdminUser = (u: AppUser | null) => !!u && demoAdminEmails().includes(u.email.toLowerCase());
function needAdmin() {
  const u = needUser();
  if (!isAdminUser(u)) throw new Error("Bạn không có quyền quản trị.");
  return u;
}
/** Duyệt đơn: đánh dấu đã thanh toán, đưa thiệp lên gói, tính một lượt dùng mã. */
function markPaid(db: DB, o: Order) {
  o.status = "paid"; o.paid_at = now();
  const inv = db.invitations.find((x) => x.id === o.invitation_id);
  if (inv) inv.plan = o.plan;
  if (o.promo) { const p = db.promos.find((x) => x.code === o.promo); if (p) p.used += 1; }
}

function readFile(file: Blob): Promise<string> {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); });
}

export function demoApi(): DataApi {
  return {
    mode: "demo",
    async getUser() { return currentUser(); },
    async accessToken() { return null; },
    onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    async signIn(email) { if (!email) throw new Error("Hãy nhập email."); setUser({ id: "demo-" + email.toLowerCase(), email }); },
    async signUp(email) { setUser({ id: "demo-" + email.toLowerCase(), email }); return { needsConfirm: false }; },
    async resetPassword() {},
    async signOut() { setUser(null); },

    async listMyInvitations() {
      const u = needUser();
      return load().invitations.filter((i) => i.owner === u.id).sort((a, b) => b.updated_at.localeCompare(a.updated_at)).map(fix);
    },
    async getInvitation(id) { const i = load().invitations.find((x) => x.id === id); return i ? fix(i) : null; },
    async getPublicInvitation(slug) {
      const u = currentUser();
      const i = load().invitations.find((x) => x.slug === slug && (x.status === "published" || x.owner === u?.id));
      return i ? fix(i) : null;
    },
    async isSlugAvailable(slug, exceptId) { return !load().invitations.some((x) => x.slug === slug && x.id !== exceptId); },
    async createInvitation(input) {
      const u = needUser();
      const db = load();
      const inv: Invitation = { id: uuid(), owner: u.id, views: 0, created_at: now(), updated_at: now(), status: "draft", ...input, plan: "free" };
      db.invitations.push(inv); save(db); return fix(inv);
    },
    async updateInvitation(id, patch) {
      const db = load();
      const i = db.invitations.find((x) => x.id === id);
      if (!i) throw new Error("Không tìm thấy thiệp.");
      const { plan: _ignored, ...safe } = patch as typeof patch & { plan?: PlanId };
      Object.assign(i, safe, { updated_at: now() }); save(db); return fix(i);
    },
    async deleteInvitation(id) {
      const db = load();
      db.invitations = db.invitations.filter((x) => x.id !== id);
      db.guests = db.guests.filter((x) => x.invitation_id !== id);
      db.rsvps = db.rsvps.filter((x) => x.invitation_id !== id);
      db.wishes = db.wishes.filter((x) => x.invitation_id !== id);
      save(db);
    },
    async recordView(slug) { const db = load(); const i = db.invitations.find((x) => x.slug === slug); if (i) { i.views = (i.views || 0) + 1; save(db); } },
    async uploadFile(file, kind) {
      if (kind === "music" && file.size > 3_000_000) throw new Error("Chế độ demo chỉ nhận file nhạc dưới 3 MB.");
      return readFile(file);
    },

    async listGuests(id) { return load().guests.filter((g) => g.invitation_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async addGuest(invitation_id, name, group_name) {
      const db = load(); const g: Guest = { id: uuid(), invitation_id, name, group_name, code: randomId(6), created_at: now() };
      db.guests.push(g); save(db); return g;
    },
    async deleteGuest(id) { const db = load(); db.guests = db.guests.filter((g) => g.id !== id); save(db); },
    async getGuestName(invId, code) { const g = load().guests.find((x) => x.invitation_id === invId && x.code === code); return g ? { id: g.id, name: g.name } : null; },

    async listRsvps(id) { return load().rsvps.filter((r) => r.invitation_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async submitRsvp(r) { const db = load(); db.rsvps.push({ ...r, id: uuid(), created_at: now() }); save(db); },
    async deleteRsvp(id) { const db = load(); db.rsvps = db.rsvps.filter((r) => r.id !== id); save(db); },

    async listPublicWishes(id) { return load().wishes.filter((w) => w.invitation_id === id && !w.hidden).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async listAllWishes(id) { return load().wishes.filter((w) => w.invitation_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async submitWish(invitation_id, name, message) { const db = load(); db.wishes.push({ id: uuid(), invitation_id, name, message, hidden: false, created_at: now() }); save(db); },
    async setWishHidden(id, hidden) { const db = load(); const w = db.wishes.find((x) => x.id === id); if (w) { w.hidden = hidden; save(db); } },
    async deleteWish(id) { const db = load(); db.wishes = db.wishes.filter((w) => w.id !== id); save(db); },
    async submitContact(m) { const db = load(); db.contacts.push({ ...m, created_at: now() }); save(db); },

    async getSettings() { return normalizeSettings(load().settings); },
    async templateUsage() {
      const out: Record<string, number> = {};
      load().invitations.filter((i) => i.status === "published").forEach((i) => { out[i.template] = (out[i.template] || 0) + 1; });
      return out;
    },
    async quoteOrder(plan, promo) {
      const db = load(); const code = normCode(promo);
      return quote(normalizeSettings(db.settings), plan, db.promos.find((p) => p.code === code), code);
    },
    async createOrder(invitationId, plan, promo) {
      const u = needUser();
      const db = load();
      const inv = db.invitations.find((x) => x.id === invitationId && x.owner === u.id);
      if (!inv) throw new Error("Không tìm thấy thiệp.");
      const settings = normalizeSettings(db.settings);
      if (!settings.plans.find((p) => p.id === plan)?.purchasable) throw new Error("Gói này không mua trực tuyến được.");
      if ((inv.plan || "free") === plan) throw new Error("Thiệp đã ở gói này rồi.");
      const code = normCode(promo);
      const q = quote(settings, plan, db.promos.find((p) => p.code === code), code);
      if (q.error) throw new Error(q.error);
      if (q.amount > 0 && !(settings.bank.bin && settings.bank.account)) throw new Error("Website chưa cấu hình tài khoản nhận tiền.");
      db.orders.filter((o) => o.invitation_id === invitationId && o.status === "pending").forEach((o) => (o.status = "cancelled"));
      const o: Order = {
        id: uuid(), code: newOrderCode(), owner: u.id, email: u.email, invitation_id: inv.id, invitation_slug: inv.slug, plan,
        list_price: q.list_price, discount: q.discount, amount: q.amount, promo: q.promo,
        method: q.amount === 0 ? "code" : "transfer", status: "pending", note: "", created_at: now(), paid_at: null,
      };
      db.orders.push(o);
      if (q.amount === 0) markPaid(db, o);
      save(db); return o;
    },
    async listMyOrders(invitationId) {
      const u = needUser();
      return load().orders.filter((o) => o.owner === u.id && (!invitationId || o.invitation_id === invitationId)).sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async cancelOrder(id) {
      const u = needUser(); const db = load();
      const o = db.orders.find((x) => x.id === id && x.owner === u.id && x.status === "pending");
      if (o) { o.status = "cancelled"; save(db); }
    },

    async isAdmin() { return isAdminUser(currentUser()); },
    async saveSettings(st) { needAdmin(); const db = load(); db.settings = st; save(db); },
    async adminListUsers() {
      needAdmin(); const db = load();
      const ids = new Set([...db.users.map((x) => x.id), ...db.invitations.map((i) => i.owner)]);
      return Array.from(ids).map((id) => {
        const row = db.users.find((x) => x.id === id);
        return {
          id, email: row?.email || id.replace(/^demo-/, ""), created_at: row?.created_at || "",
          invitations: db.invitations.filter((i) => i.owner === id).length,
          paid_orders: db.orders.filter((o) => o.owner === id && o.status === "paid" && o.method === "transfer").length,
        };
      }).sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async adminListInvitations() {
      needAdmin(); const db = load();
      return db.invitations.map((i) => ({ ...fix(i), owner_email: db.users.find((x) => x.id === i.owner)?.email || i.owner.replace(/^demo-/, "") }))
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    },
    async adminListOrders() { needAdmin(); return load().orders.sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async adminSetOrderStatus(id, status, note) {
      needAdmin(); const db = load();
      const o = db.orders.find((x) => x.id === id);
      if (!o) throw new Error("Không tìm thấy đơn.");
      if (status === "paid") { if (o.status !== "paid") markPaid(db, o); } else o.status = status;
      if (note !== undefined) o.note = note;
      save(db);
    },
    async adminSetPlan(invitationId, plan, note) {
      const a = needAdmin(); const db = load();
      const inv = db.invitations.find((x) => x.id === invitationId);
      if (!inv) throw new Error("Không tìm thấy thiệp.");
      inv.plan = plan;
      db.orders.push({
        id: uuid(), code: newOrderCode(), owner: inv.owner, email: db.users.find((x) => x.id === inv.owner)?.email || "", invitation_id: inv.id, invitation_slug: inv.slug,
        plan, list_price: 0, discount: 0, amount: 0, promo: "", method: "manual", status: "paid", note: note || `Đổi thủ công bởi ${a.email}`, created_at: now(), paid_at: now(),
      });
      save(db);
    },
    async adminListPromos() { needAdmin(); return load().promos.sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async adminSavePromo(p) {
      needAdmin(); const db = load(); const code = normCode(p.code);
      if (!code) throw new Error("Hãy nhập mã.");
      const old = db.promos.find((x) => x.code === code);
      if (old) Object.assign(old, { ...p, code });
      else db.promos.push({ ...p, code, used: 0, created_at: now() });
      save(db);
    },
    async adminListPaymentEvents() { needAdmin(); return []; },
    async adminDeletePromo(code) { needAdmin(); const db = load(); db.promos = db.promos.filter((x) => x.code !== code); save(db); },
  };
}
