import { cn } from "@/lib/utils";
import selectStyles from "./select.module.css";

// Shared Tailwind recipes for admin routes. The values mirror the existing
// admin directory styling so every screen keeps the same indigo/violet look.

/** Panel wrapper around a directory (Users, Orders, Payments, Reviews). */
export const directoryPanel =
  "rounded-3xl bg-panel p-[clamp(1rem,2.3vw,2rem)] text-[0.9rem] text-ink shadow-[0_8px_34px_#21226608]";

/** Header row with the directory title and its count pill. */
export const directoryHeading = "mb-[1.35rem] flex flex-wrap items-center gap-3";

/** Directory heading text. */
export const directoryTitle = "text-[1.3rem] font-[720] tracking-[-0.04em]";

/** Count or status pill that sits next to a directory title. */
export const countPill = "rounded-full bg-soft px-3 py-[0.35rem] text-[0.79rem] font-[650] text-accent";

/** Inline notice shown above a directory table after an action succeeds. */
export const noticeBox = "my-4 rounded-2xl bg-soft p-4 wrap-anywhere motion-safe:animate-enter";

/** Soft informational box inside admin panels and dialogs. */
export const infoBox = "rounded-2xl bg-soft p-4 text-[0.9rem] leading-relaxed wrap-anywhere";

/** Tinted error alert used in dialogs and review pages. */
export const alertBox =
  "rounded-2xl border border-[color-mix(in_srgb,var(--red)_28%,var(--line))] bg-[color-mix(in_srgb,var(--red)_8%,var(--panel))] px-4 py-3.5 text-red";

/** Summary line above a directory list. */
export const summaryText = "mt-[1.4rem] mb-[0.75rem] text-[0.84rem] text-muted";

/** Empty, loading, or error state centered inside a directory panel. */
export const emptyState =
  "grid justify-items-center gap-2 py-16 text-center text-[0.84rem] text-muted motion-safe:animate-enter";

/** Large icon tile at the top of an empty state. */
export const emptyTile =
  "mb-3 grid size-[62px] place-items-center rounded-2xl bg-soft text-accent shadow-[0_0_0_8px_var(--canvas)] [&_svg]:size-[30px]";

/** Empty-state heading. */
export const emptyTitle = "text-[1.1rem] font-[670] tracking-[-0.02em] text-ink wrap-anywhere";

/** Search control inside a directory toolbar. */
export const searchBox =
  "group flex min-h-11 min-w-0 cursor-text items-center gap-[0.6rem] rounded-[0.85rem] border border-line bg-[color-mix(in_srgb,var(--canvas)_55%,var(--panel))] pr-0 pl-[0.9rem] font-medium text-ink transition-[border-color,box-shadow,background-color] duration-200 focus-within:border-accent focus-within:bg-panel focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_15%,transparent)] focus-within:forced-colors:outline-2 focus-within:forced-colors:outline-[color:Highlight] motion-reduce:transition-none @max-[760px]:col-span-full";

/** Text input that fills the search control. */
export const searchField =
  "h-11 min-w-0 flex-1 appearance-none bg-transparent text-ink caret-accent outline-none! placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none @max-[760px]:text-[1rem]";

/** Clear button inside the search control. */
export const clearButton =
  "grid size-11 shrink-0 place-items-center rounded-[0.85rem] p-0 text-muted transition-colors duration-200 enabled:hover:bg-soft motion-safe:animate-enter motion-reduce:transition-none [&_svg]:size-[18px]";

/** Base sizing and states for admin action buttons. */
export const buttonBase =
  "min-h-11 cursor-pointer rounded-[0.85rem] font-semibold transition-colors duration-200 disabled:cursor-default! disabled:opacity-50 motion-reduce:transition-none";

/** Secondary button: accent text with a soft hover wash. */
export const softButton = cn(
  buttonBase,
  "px-[0.9rem] py-[0.6rem] text-accent enabled:hover:bg-soft",
);

/** Primary dialog action: solid indigo with an inset ring on hover. */
export const primaryButton = cn(
  buttonBase,
  "bg-active px-[0.9rem] py-[0.6rem] text-white enabled:hover:shadow-[inset_0_0_0_2px_currentColor]",
);

/** Destructive dialog action: soft red wash with an inset ring on hover. */
export const dangerButton = cn(
  buttonBase,
  "bg-[color-mix(in_srgb,var(--red)_10%,transparent)] px-[0.9rem] py-[0.6rem] text-red enabled:hover:shadow-[inset_0_0_0_2px_currentColor]",
);

/** Smaller padding and text for toolbar and pagination controls in narrow containers. */
export const compactControl = "@max-[760px]:px-[0.45rem] @max-[760px]:text-[0.8rem]";

/** Secondary button used for pagination and message actions. */
export const pageButton = cn(softButton, compactControl);

/** Link styled as a secondary action (back links, empty-state calls to action). */
export const linkButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[0.85rem] px-4 py-[0.6rem] font-[620] text-accent transition-colors duration-200 hover:bg-soft motion-reduce:transition-none";

/** Square icon button in a heading, used for refresh actions. */
export const refreshButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-[0.85rem] border border-line bg-[color-mix(in_srgb,var(--canvas)_60%,var(--panel))] text-accent transition-colors duration-200 enabled:hover:border-accent/40 enabled:hover:bg-soft disabled:cursor-default! disabled:opacity-50 motion-reduce:transition-none";

/** Circular close button in an admin dialog header. */
export const dialogCloseButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-[color-mix(in_srgb,var(--canvas)_60%,var(--panel))] text-ink transition-colors duration-200 enabled:hover:border-accent/50 enabled:hover:bg-soft enabled:hover:text-accent disabled:cursor-default! disabled:opacity-50 motion-reduce:transition-none";

/** Section card inside an admin dialog. */
export const dialogSection = "min-w-0 rounded-2xl border border-line bg-panel-2 p-4 sm:p-5";

/** Action row at the bottom of a dialog form or section. */
export const dialogActions = "flex flex-wrap items-center gap-3 [&>*]:flex-[1_0_auto]";

/** Multiline field for rejection and moderation reasons. */
export const dialogTextarea =
  "mt-2 w-full resize-y rounded-[0.85rem] border border-line bg-[color-mix(in_srgb,var(--canvas)_55%,var(--panel))] px-3.5 py-3 text-[1rem] leading-relaxed text-ink transition-[border-color] duration-200 placeholder:text-muted focus:border-accent focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-accent! disabled:cursor-default disabled:opacity-60 motion-reduce:transition-none";

/** Native select styled like the directory filters. Pair with selectIdle or selectActive. */
export const selectControl =
  "min-h-11 min-w-0 cursor-pointer rounded-[0.85rem] border px-[0.9rem] py-[0.6rem] font-medium transition-[background-color,border-color,box-shadow] duration-200 hover:border-accent focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-accent! motion-reduce:transition-none";

/** Select tone while its filter is at the default (empty) value. */
export const selectIdle =
  "border-line bg-[color-mix(in_srgb,var(--canvas)_55%,var(--panel))] text-ink";

/** Select tone when a filter is applied. */
export const selectActive =
  "border-[color-mix(in_srgb,var(--accent)_35%,var(--panel))] bg-soft text-accent";

/** Compact filter select for directory toolbars; pair with selectIdle or selectActive. */
export const filterSelect = cn(selectControl, selectStyles.select, selectStyles.compact, compactControl);

/** Directory table header cell. The first cell rounds left; the last is the Details column. */
export const headCell =
  "bg-canvas px-[0.8rem] py-[0.8rem] text-[0.79rem] font-semibold text-muted first:rounded-l-[0.85rem] last:w-[6.3rem] last:rounded-r-[0.85rem] last:text-right";

/** Directory table body cell; padding and borders move to the row in card mode. */
export const bodyCell =
  "border-b border-line px-[0.8rem] py-[0.95rem] @max-[760px]:border-0 @max-[760px]:p-0";

/** Table row that becomes a stacked card in narrow containers. */
export const listRow =
  "transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--soft)_50%,transparent)] focus-within:bg-[color-mix(in_srgb,var(--soft)_50%,transparent)] motion-reduce:transition-none @max-[760px]:flex @max-[760px]:flex-wrap @max-[760px]:items-center @max-[760px]:gap-3 @max-[760px]:border-t @max-[760px]:border-line @max-[760px]:py-4";

/** Table action that opens a record; fills the card width on small containers. */
export const viewButton =
  "group flex min-h-11 cursor-pointer items-center gap-[0.2rem] rounded-[0.85rem] px-[0.5rem] py-[0.6rem] font-semibold text-accent transition-colors duration-200 enabled:hover:bg-soft disabled:cursor-default! disabled:opacity-50 motion-reduce:transition-none [&_svg]:size-4 @max-[420px]:w-full @max-[420px]:justify-center @max-[420px]:bg-soft";

/** Chevron wrapper inside the view button; nudges right on hover when motion is allowed. */
export const viewChevron =
  "inline-flex shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none";

/** Footer bar under a directory table. */
export const paginationBar = "mt-4 flex flex-wrap items-center justify-between gap-3 text-[0.83rem] text-muted";

/** Status label with a leading dot; color comes from a tone utility or an inline override. */
export const statusBadge = "inline-flex items-center gap-[0.4rem] text-[0.82rem] font-semibold";

/** Settled/active tone shared by status dots and badges. */
export const positiveTone = "text-[color:light-dark(#08705f,#66e1c4)]";

/** Pill badge used by moderation queues and dialogs (seller applications, product reviews). */
export const reviewBadge =
  "inline-flex w-fit shrink-0 items-center gap-[0.45rem] rounded-full bg-[color-mix(in_srgb,currentColor_10%,var(--panel))] px-3 py-[0.36rem] text-[0.8rem] font-[650]";

/** Dot inside a moderation pill badge. */
export const reviewBadgeDot = "size-[0.45rem] shrink-0 rounded-full bg-current";

/** Tone for moderation statuses: pending warns, approved settles, rejected uses rose, archived mutes. */
export function reviewStatusTone(status: string) {
  if (status === "Approved") return "text-[color:light-dark(#076855,#71e6ca)]";
  if (status === "Rejected") return "text-rose";
  if (status === "Archived") return "text-muted";
  return "text-[color:light-dark(#914808,#ffce84)]";
}

/**
 * Inline color for order and payment statuses. Failed and cancelled read as
 * red; settled states keep the positive tone; everything else reads as muted.
 */
export function statusTone(status: string) {
  if (status === "Failed" || status === "Cancelled") return { color: "var(--red)" };
  if (status === "Completed" || status === "Paid") return undefined;
  return { color: "var(--muted)" };
}

/** Role-aware accent colors used by user avatars and role badges. */
export function roleTone(role: string) {
  if (role === "Seller") {
    return "bg-[color:light-dark(#f6edff,#3e285b)] text-[color:light-dark(#7429ae,#deb4ff)]";
  }
  if (role === "Buyer") {
    return "bg-[color:light-dark(#e6f4ff,#1c3b58)] text-[color:light-dark(#165b91,#a7dbff)]";
  }
  return "bg-soft text-accent";
}
