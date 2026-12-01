"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Copy, Loader2, Tag, X } from "lucide-react";
import { getApi } from "@/lib/data";
import type { Invitation, Order, PlanId, Quote } from "@/lib/types";
import { BANKMAP, CATMAP, getTemplate } from "@/lib/catalog";
import { PLAN_LABEL, fmtVnd, planOf } from "@/lib/plans";
import { useSettings } from "@/lib/useSettings";
import { qrSvg, vietQrPayload } from "@/lib/vietqr";
import { fmtDateTime } from "@/lib/format";
import { useAuth } from "@/components/site/AuthProvider";
import { notifyOrder } from "@/lib/notify";
import { copyText, useToast } from "@/components/site/Toast";

export function Upgrade({ id }: { id: string }) {
  const { user } = useAuth();
  const toast = useToast();
  const settings = useSettings();
  const api = getApi();
  const [inv, setInv] = useState<Invitation | null | undefined>(undefined);
  const [orders, setOrders] = useState<Order[]>([]);
  const buyable = settings.plans.filter((p) => p.purchasable && p.price > 0);
  const [plan, setPlan] = useState<PlanId>("premium");
  const [promo, setPromo] = useState("");
  const [q, setQ] = useState<Quote | null>(null);
  const [busy, setBusy] = useState<"" | "quote" | "order">("");

  const load = useCallback(async () => {
    try {
      const i = await api.getInvitation(id);
      setInv(i);
      if (i) setOrders(await api.listMyOrders(id));
    } catch { setInv(null); }
  }, [api, id]);
  useEffect(() => { load(); }, [load]);

  const pending = orders.find((o) => o.status === "pending");
  // Đang chờ chuyển khoản: kiểm tra lại mỗi 10 giây để báo ngay khi được duyệt.
  useEffect(() => {
    if (!pending) return;
    const iv = setInterval(async () => {
      const list = await api.listMyOrders(id).catch(() => null);
      if (!list) return;
      setOrders(list);
      const o = list.find((x) => x.id === pending.id);
      if (o?.status === "paid") { toast("Đã nhận thanh toán. Thiệp đã được nâng cấp!"); load(); }
    }, 10000);
    return () => clearInterval(iv);
  }, [pending, api, id, toast, load]);

  useEffect(() => { if (buyable.length && !buyable.some((p) => p.id === plan)) setPlan(buyable[0].id); }, [buyable, plan]);
  useEffect(() => { setQ(null); }, [plan]);

  const applyPromo = async () => {
    setBusy("quote");
    try {
      const r = await api.quoteOrder(plan, promo);
      setQ(r);
      if (r.error) toast(r.error); else if (promo) toast(`Đã áp dụng mã, giảm ${fmtVnd(r.discount)}`);
    } catch (e) { toast((e as Error).message); }
    setBusy("");
  };
  const createOrder = async () => {
    setBusy("order");
    try {
      const o = await api.createOrder(id, plan, promo);
      if (o.status === "paid") toast("Đã nâng cấp bằng mã khuyến mãi!");
      else notifyOrder(o.id, "order_created");
      await load();
    } catch (e) { toast((e as Error).message); }
    setBusy("");
  };
  const cancel = async (o: Order) => { await api.cancelOrder(o.id).catch(() => {}); load(); };

  if (inv === undefined) return <div className="container-x py-24 text-center muted">Đang tải…</div>;
  if (!inv || inv.owner !== user?.id)
    return (
      <div className="container-x flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Không mở được thiệp</h1>
        <Link href="/bang-dieu-khien" className="btn btn-primary">Về Thiệp của tôi</Link>
      </div>
    );

  const cat = CATMAP[getTemplate(inv.template).cat];
  const title = cat.two ? `${inv.content.name1} & ${inv.content.name2}` : inv.content.name1;
  const current = planOf(inv);
  const cfg = settings.plans.find((p) => p.id === plan);
  const price = q && q.plan === plan ? q : null;

  return (
    <div className="container-x max-w-4xl py-10">
      <Link href={`/thiep/${inv.id}`} className="btn btn-sm btn-ghost -ml-3"><ArrowLeft size={16} /> {title || "Thiệp"}</Link>
      <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">Nâng cấp thiệp</h1>
      <p className="muted mt-1">Gói hiện tại: <b style={{ color: "var(--fg)" }}>{PLAN_LABEL[current]}</b> · thanh toán một lần, áp dụng cho riêng thiệp này.</p>

      {current !== "free" && !pending && (
        <div className="card mt-6 flex items-center gap-3 p-5" style={{ borderColor: "#1f9d5a" }}>
          <CheckCircle2 style={{ color: "#1f9d5a" }} />
          <div><b>Thiệp đang dùng gói {PLAN_LABEL[current]}.</b> <span className="muted">Mọi tính năng của gói đã được mở.</span></div>
        </div>
      )}

      {pending ? (
        <PaymentPanel order={pending} onCancel={() => cancel(pending)} />
      ) : (
        current === "free" && (
          <div className="mt-8 grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <div className="flex flex-col gap-3">
              {buyable.length === 0 && <div className="card p-5 muted">Hiện chưa mở bán gói nào trực tuyến. <Link href="/lien-he" className="underline">Liên hệ</Link> để được hỗ trợ.</div>}
              {buyable.map((p) => (
                <button key={p.id} onClick={() => setPlan(p.id)} className="card card-hover p-5 text-left" style={plan === p.id ? { borderColor: "var(--accent)", boxShadow: "0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent)" } : undefined} aria-pressed={plan === p.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-lg font-semibold">{p.name}</span>
                    <span className="font-display text-2xl font-bold">{fmtVnd(p.price)}</span>
                  </div>
                  <ul className="muted mt-2 grid gap-1 text-sm">
                    {p.features.map((f) => <li key={f} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />{f}</li>)}
                  </ul>
                </button>
              ))}
            </div>
            {cfg && (
              <div className="card flex h-fit flex-col gap-4 p-5">
                <label className="label">Mã khuyến mãi
                  <div className="flex gap-2">
                    <input className="input" value={promo} onChange={(e) => { setPromo(e.target.value.toUpperCase()); setQ(null); }} placeholder="Nếu có" aria-label="Mã khuyến mãi" />
                    <button className="btn" onClick={applyPromo} disabled={!promo || busy !== ""}>{busy === "quote" ? <Loader2 size={15} className="animate-spin" /> : <Tag size={15} />} Áp dụng</button>
                  </div>
                </label>
                <dl className="grid gap-1.5 text-sm">
                  <div className="flex justify-between"><dt className="muted">Gói {cfg.name}</dt><dd>{fmtVnd(cfg.price)}</dd></div>
                  {price && price.discount > 0 && <div className="flex justify-between" style={{ color: "#1f8a50" }}><dt>Giảm ({price.promo})</dt><dd>−{fmtVnd(price.discount)}</dd></div>}
                  <div className="mt-1 flex justify-between border-t pt-2 text-base font-semibold" style={{ borderColor: "var(--line)" }}><dt>Cần thanh toán</dt><dd>{fmtVnd(price ? price.amount : cfg.price)}</dd></div>
                </dl>
                {!(settings.bank.bin && settings.bank.account) && !(price && price.amount === 0) && (
                  <p className="rounded-lg px-3 py-2 text-sm" style={{ background: "var(--soft)" }}>Website chưa mở nhận chuyển khoản. Vui lòng <Link href="/lien-he" className="underline">liên hệ</Link> để được nâng cấp.</p>
                )}
                <button className="btn btn-primary" onClick={createOrder} disabled={busy !== "" || (!(settings.bank.bin && settings.bank.account) && !(price && price.amount === 0))}>
                  {busy === "order" && <Loader2 size={15} className="animate-spin" />}
                  {price && price.amount === 0 ? "Nhận gói bằng mã" : "Thanh toán bằng chuyển khoản"}
                </button>
                <p className="hint">Bạn sẽ nhận mã VietQR có sẵn số tiền và nội dung. Quét bằng ứng dụng ngân hàng bất kỳ.</p>
              </div>
            )}
          </div>
        )
      )}

      {orders.length > 0 && (
        <section className="mt-12">
          <h2 className="font-semibold">Lịch sử giao dịch</h2>
          <div className="card mt-3 divide-y overflow-hidden" style={{ borderColor: "var(--line)" }}>
            {orders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm" style={{ borderColor: "var(--line)" }}>
                <code className="font-semibold">{o.code}</code>
                <span>{PLAN_LABEL[o.plan]}</span>
                <span>{fmtVnd(o.amount)}</span>
                <span className="muted">{fmtDateTime(o.created_at)}</span>
                <span className="ml-auto"><StatusPill status={o.status} /></span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function StatusPill({ status }: { status: Order["status"] }) {
  const map = { pending: ["Chờ xác nhận", "pill-maybe"], paid: ["Đã thanh toán", "pill-yes"], failed: ["Từ chối", "pill-no"], cancelled: ["Đã hủy", ""] } as const;
  const [l, c] = map[status];
  return <span className={`pill ${c}`} style={c ? undefined : { background: "var(--soft)", color: "var(--muted)" }}>{l}</span>;
}

function PaymentPanel({ order, onCancel }: { order: Order; onCancel: () => void }) {
  const { bank } = useSettings();
  const toast = useToast();
  const ready = !!(bank.bin && bank.account);
  const svg = useMemo(() => (ready ? qrSvg(vietQrPayload(bank.bin, bank.account, order.code, order.amount)) : ""), [ready, bank.bin, bank.account, order.code, order.amount]);
  const Row = ({ k, v, copy }: { k: string; v: string; copy?: string }) => (
    <div className="flex items-center justify-between gap-3 border-b py-2.5 text-sm last:border-0" style={{ borderColor: "var(--line)" }}>
      <span className="muted">{k}</span>
      <span className="flex items-center gap-2 text-right font-semibold">{v}
        {copy && <button className="btn btn-sm btn-ghost !px-1.5" onClick={() => copyText(copy, toast, `Đã sao chép ${k.toLowerCase()}`)} aria-label={`Sao chép ${k}`}><Copy size={14} /></button>}
      </span>
    </div>
  );
  return (
    <div className="mt-8 grid gap-6 md:grid-cols-[auto_1fr]">
      <div className="card flex flex-col items-center gap-3 p-5">
        {ready ? <div className="h-56 w-56 rounded-xl bg-white p-3" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="grid h-56 w-56 place-items-center rounded-xl p-4 text-center text-sm muted" style={{ background: "var(--soft)" }}>Website chưa cấu hình tài khoản nhận tiền. Vui lòng liên hệ hỗ trợ.</div>}
        <span className="muted text-xs">Quét bằng ứng dụng ngân hàng hoặc ví hỗ trợ VietQR</span>
      </div>
      <div className="card p-5">
        <div className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" style={{ color: "var(--accent)" }} /><b>Đang chờ chuyển khoản</b></div>
        <p className="muted mt-1 text-sm">Thiệp sẽ tự lên gói {PLAN_LABEL[order.plan]} khi chúng tôi xác nhận đã nhận tiền. Trang này tự cập nhật, bạn không cần tải lại.</p>
        <div className="mt-4">
          <Row k="Ngân hàng" v={BANKMAP[bank.bin] || bank.bin || "—"} />
          <Row k="Số tài khoản" v={bank.account || "—"} copy={bank.account || undefined} />
          <Row k="Chủ tài khoản" v={bank.holder || "—"} />
          <Row k="Số tiền" v={fmtVnd(order.amount)} copy={String(order.amount)} />
          <Row k="Nội dung" v={order.code} copy={order.code} />
        </div>
        <p className="mt-3 rounded-lg px-3 py-2 text-xs" style={{ background: "var(--soft)" }}>Hãy giữ đúng <b>nội dung {order.code}</b> để hệ thống nhận ra giao dịch của bạn.</p>
        <button className="btn btn-sm btn-ghost mt-3" onClick={onCancel}><X size={14} /> Hủy đơn này</button>
      </div>
    </div>
  );
}
