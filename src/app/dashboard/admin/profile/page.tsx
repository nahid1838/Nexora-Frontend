import { requireMember } from "@/lib/auth/guard";
import { AdminPanel } from "@/features/admin/AdminPanel";
import { AdminIcon } from "@/features/admin/AdminIcon";
import { BuyerProfileEditor } from "@/features/buyers/BuyerProfileEditor";
import { UserAvatar } from "@/components/ui/UserAvatar";

export const metadata = { title: "Admin profile | Nexora" };

const content = "grid gap-5 motion-safe:animate-enter";
const hero =
  "min-w-0 rounded-[1.4rem] border border-line/80 bg-[linear-gradient(155deg,color-mix(in_srgb,var(--accent)_11%,var(--panel)),var(--panel)_58%)] p-5 sm:p-6";
const avatar =
  "size-20 bg-[linear-gradient(135deg,var(--active),color-mix(in_srgb,var(--active)_62%,#9aa0ff))] text-[1.45rem] font-bold text-white shadow-[0_12px_30px_rgba(74,79,230,0.28)] ring-4 ring-[color:color-mix(in_srgb,var(--accent)_14%,var(--panel))]";
const label = "text-[0.74rem] font-medium text-muted";
const roleBadge =
  "inline-flex w-fit items-center gap-[0.45rem] rounded-full bg-soft px-3 py-[0.36rem] text-[0.8rem] font-[650] text-accent";
const settingsCard = "min-w-0 rounded-[1.4rem] border border-line/80 bg-panel-2 p-5 sm:p-6";
const settingsIcon = "grid size-10 shrink-0 place-items-center rounded-2xl bg-soft text-accent";

export default async function AdminProfile() {
  const member = await requireMember("/dashboard/admin/profile", "Admin");
  return (
    <AdminPanel title="Account details">
      <div className={content}>
        <section aria-label="Profile overview" className={hero}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <UserAvatar name={member.name} image={member.image} size={80} className={avatar} />
            <dl className="grid min-w-0 flex-1 gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <dt className={label}>Name</dt>
                <dd className="mt-1 text-[clamp(1.3rem,2.4vw,1.65rem)] leading-tight font-bold tracking-[-0.04em] text-ink wrap-anywhere">{member.name}</dd>
              </div>
              <div className="sm:text-right">
                <dt className={label}>Role</dt>
                <dd className="mt-1.5">
                  <span className={roleBadge}>
                    <span aria-hidden="true" className="size-[0.45rem] shrink-0 rounded-full bg-current" />{member.role}
                  </span>
                </dd>
              </div>
              <div className="min-w-0 sm:col-span-2">
                <dt className={label}>Email</dt>
                <dd className="mt-1 text-[0.95rem] leading-relaxed font-medium text-ink wrap-anywhere">{member.email ?? "Not provided"}</dd>
              </div>
            </dl>
          </div>
        </section>
        <section aria-labelledby="profile-settings-title" className={settingsCard}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <span aria-hidden="true" className={settingsIcon}><AdminIcon name="user" /></span>
              <div className="min-w-0">
                <h3 id="profile-settings-title" className="text-[0.95rem] font-bold tracking-[-0.02em] text-ink">Profile settings</h3>
                <p className="mt-1 max-w-xl text-[0.84rem] leading-relaxed text-muted">Update your photo, display name, phone number or bio. Your sign-in email is read-only.</p>
              </div>
            </div>
            {/* The shared editor PATCHes /me, so the server revalidates name, image, phone and bio. */}
            <div className="min-w-0 max-w-full">
              <BuyerProfileEditor memberId={member.id} account={{
                name: member.name,
                email: member.email ?? "",
                phone: member.phone ?? null,
                bio: member.bio ?? null,
                image: member.image ?? null,
              }} />
            </div>
          </div>
        </section>
      </div>
    </AdminPanel>
  );
}
