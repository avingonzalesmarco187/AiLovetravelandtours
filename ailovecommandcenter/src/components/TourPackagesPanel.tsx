import { type DragEvent, useEffect, useState } from "react";
import { TOUR_PACKAGES } from "@shared/data/content/tourPackages";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { formatPeso } from "@shared/lib/formatPeso";
import { EmptyState } from "@shared/components/states/EmptyState";
import { ErrorState } from "@shared/components/states/ErrorState";
import { LoadingState } from "@shared/components/states/LoadingState";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import {
  moveItem,
  type PackageCategory,
  packageCategory,
  pickupStart,
} from "@admin/lib/packageCategory";
import { AdminNotice, type Notice } from "./AdminNotice";
import {
  CC_BADGE,
  CC_CARD,
  CC_CHIP,
  CC_CHIP_ACTIVE,
  CC_CHIP_IDLE,
  CC_PRIMARY,
  CC_STAT_LABEL,
  CC_TEXT_ACTION,
} from "./command-center/ccStyles";
import {
  matchesQuery,
  useCommandCenter,
  useReportCount,
} from "./command-center/CommandCenterContext";
import { MobileActionBar } from "./command-center/MobileActionBar";
import { MobileSearch } from "./command-center/MobileSearch";
import { PageHeader } from "./command-center/PageHeader";
import { TourPackageForm } from "./TourPackageForm";

type Editing = { mode: "new" } | { mode: "edit"; tourPackage: TourPackage; index: number } | null;
type Filter = "all" | PackageCategory;

const FILTERS: { id: Filter; label: string; short: string }[] = [
  { id: "all", label: "All", short: "All" },
  { id: "full-day", label: "Full day", short: "Full day" },
  { id: "half-day", label: "Half day", short: "Half day" },
  { id: "evening", label: "Evening & sunrise", short: "Evening" },
];

const ROW_BUTTON =
  "min-h-8 rounded-full bg-[#1d1a14] whitespace-nowrap px-2.5 text-[0.68rem] font-medium text-parchment transition-colors hover:text-gold disabled:opacity-40";

function number(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/* Tour packages page: add, edit, delete and reorder packages. */
export function TourPackagesPanel() {
  const { tourPackages, images } = useAdminServices();
  const { query } = useCommandCenter();
  const { state, reload } = useEditableList(tourPackages);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const packages = state.status === "success" ? state.data : [];
  useReportCount("tour-packages", state.status === "success" ? packages.length : null);

  const countOf = (id: Filter) =>
    id === "all"
      ? packages.length
      : packages.filter((tour) => packageCategory(tour.duration) === id).length;

  const visible = packages
    .map((tourPackage, index) => ({ tourPackage, index }))
    .filter(
      ({ tourPackage }) =>
        (filter === "all" || packageCategory(tourPackage.duration) === filter) &&
        matchesQuery(
          query,
          tourPackage.name,
          tourPackage.duration,
          tourPackage.pickupWindow,
          tourPackage.badge,
          String(tourPackage.pricePerPax),
          ...tourPackage.stops,
        ),
    );
  /* Dragging only makes sense while the whole list is showing. */
  const canDrag = filter === "all" && !query.trim() && busy === null;

  /* Closes the More menu on a click elsewhere or Escape. */
  useEffect(() => {
    if (!menuFor) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (event.target instanceof Element && event.target.closest("[data-row-menu]")) return;
      setMenuFor(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menuFor]);

  const run = async (key: string, action: () => Promise<string>) => {
    setBusy(key);
    setNotice(null);
    setMenuFor(null);
    try {
      setNotice({ kind: "success", text: await action() });
    } catch (error) {
      setNotice({ kind: "error", text: toError(error).message });
    } finally {
      setBusy(null);
      reload();
    }
  };

  const importBuiltIn = () =>
    run("import", async () => {
      for (const [index, tourPackage] of TOUR_PACKAGES.entries()) {
        await tourPackages.save(tourPackage, index);
      }
      return `Copied the website's ${TOUR_PACKAGES.length} packages. You can edit them now.`;
    });

  const remove = (tourPackage: TourPackage) => {
    const isSure = window.confirm(
      `Delete "${tourPackage.name}"? It disappears from the website right away.`,
    );
    if (!isSure) return;
    if (editing?.mode === "edit" && editing.tourPackage.id === tourPackage.id) setEditing(null);
    void run(tourPackage.id, async () => {
      await tourPackages.remove(tourPackage.id);
      /* Also deletes the uploaded photos. Photos from the images/ folder are kept. */
      await images.remove(tourPackage.photos.map((photo) => photo.src)).catch(() => undefined);
      return `Deleted "${tourPackage.name}".`;
    });
  };

  const reorder = (from: number, to: number) => {
    if (from === to) return;
    const ids = moveItem(
      packages.map((tourPackage) => tourPackage.id),
      from,
      to,
    );
    const moved = packages[from];
    if (!moved) return;
    void run(moved.id, async () => {
      await tourPackages.reorder(ids);
      return "New order saved.";
    });
  };

  const dragProps = (index: number) =>
    canDrag
      ? {
          draggable: true,
          onDragStart: (event: DragEvent) => {
            event.dataTransfer.effectAllowed = "move";
            setDragFrom(index);
          },
          onDragOver: (event: DragEvent) => {
            event.preventDefault();
            setDragOver(index);
          },
          onDragEnd: () => {
            setDragFrom(null);
            setDragOver(null);
          },
          onDrop: (event: DragEvent) => {
            event.preventDefault();
            if (dragFrom !== null) reorder(dragFrom, index);
            setDragFrom(null);
            setDragOver(null);
          },
        }
      : {};

  const openNew = () => setEditing({ mode: "new" });
  const editingId = editing?.mode === "edit" ? editing.tourPackage.id : null;

  const renderStats = () => {
    if (packages.length === 0) return null;
    const byPrice = [...packages].sort((a, b) => a.pricePerPax - b.pricePerPax);
    const cheapest = byPrice[0];
    const priciest = byPrice[byPrice.length - 1];
    const badged = packages.filter((tour) => tour.badge);
    const firstBadged = badged[0];
    const stats = [
      {
        label: "Packages",
        value: String(packages.length),
        note: "All live on the website",
        isGold: false,
      },
      {
        label: "Lowest price",
        value: cheapest ? formatPeso(cheapest.pricePerPax) : "—",
        note: cheapest?.name ?? "",
        isGold: true,
      },
      {
        label: "Highest price",
        value: priciest ? formatPeso(priciest.pricePerPax) : "—",
        note: priciest?.name ?? "",
        isGold: true,
      },
      {
        label: "With a badge",
        value: String(badged.length),
        note:
          badged.length === 1 && firstBadged
            ? `${firstBadged.name.replace(/\s+Tour$/i, "")} · ${firstBadged.badge ?? ""}`
            : badged.length === 0
              ? "No badges"
              : "packages with a badge",
        isGold: false,
      },
    ];
    return (
      <>
        <dl
          className={cx(
            "mb-6 hidden gap-4 lg:grid",
            editing ? "lg:grid-cols-2 2xl:grid-cols-4" : "lg:grid-cols-4",
          )}
        >
          {stats.map((stat) => (
            <div key={stat.label} className={`${CC_CARD} flex flex-col-reverse gap-1 p-5`}>
              <dd className="text-xs text-muted">{stat.note}</dd>
              <dd
                className={cx(
                  "font-serif text-4xl leading-tight",
                  stat.isGold ? "text-gold-soft" : "text-cream",
                )}
              >
                {stat.value}
              </dd>
              <dt className={CC_STAT_LABEL}>{stat.label}</dt>
            </div>
          ))}
        </dl>
        <dl className="mb-4 grid grid-cols-2 gap-3 lg:hidden">
          <div className="rounded-2xl bg-[#14120e] p-4">
            <dt className="text-xs text-muted">Packages</dt>
            <dd className="mt-1 font-serif text-2xl text-gold-soft">{packages.length}</dd>
          </div>
          <div className="rounded-2xl bg-[#14120e] p-4">
            <dt className="text-xs text-muted">Price range</dt>
            <dd className="mt-1 font-serif text-2xl text-gold-soft">
              {cheapest && priciest
                ? `${formatPeso(cheapest.pricePerPax)}–${priciest.pricePerPax.toLocaleString("en-PH")}`
                : "—"}
            </dd>
          </div>
        </dl>
      </>
    );
  };

  const renderChips = () => (
    <div className="flex [scrollbar-width:none] items-center gap-2 overflow-x-auto">
      {FILTERS.map((chip) => (
        <button
          key={chip.id}
          type="button"
          aria-pressed={filter === chip.id}
          onClick={() => setFilter(chip.id)}
          className={cx(CC_CHIP, filter === chip.id ? CC_CHIP_ACTIVE : CC_CHIP_IDLE)}
        >
          <span className="hidden lg:inline">{chip.label}</span>
          <span className="lg:hidden">{chip.short}</span>
          &nbsp;·&nbsp;{countOf(chip.id)}
        </button>
      ))}
      <span className="ml-auto hidden flex-none text-xs text-muted italic xl:inline">
        {canDrag ? "Drag rows to reorder" : "Show All to reorder"}
      </span>
    </div>
  );

  const renderMenu = (tourPackage: TourPackage, index: number) => (
    <div className="relative" data-row-menu>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuFor === tourPackage.id}
        aria-label={`More actions for ${tourPackage.name}`}
        disabled={busy !== null}
        onClick={() => setMenuFor((open) => (open === tourPackage.id ? null : tourPackage.id))}
        className={`${CC_TEXT_ACTION} font-normal text-muted hover:text-cream`}
      >
        More
      </button>
      {menuFor === tourPackage.id && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-xl border border-gold/25 bg-[#14120e] py-1 shadow-[0_16px_40px_rgb(0_0_0/0.5)]"
        >
          <button
            type="button"
            role="menuitem"
            disabled={index === 0}
            onClick={() => reorder(index, index - 1)}
            className="block w-full px-4 py-2 text-left text-sm text-cream hover:bg-gold/10 disabled:opacity-40"
          >
            Move up
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={index === packages.length - 1}
            onClick={() => reorder(index, index + 1)}
            className="block w-full px-4 py-2 text-left text-sm text-cream hover:bg-gold/10 disabled:opacity-40"
          >
            Move down
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => remove(tourPackage)}
            className="block w-full px-4 py-2 text-left text-sm text-danger hover:bg-danger/10"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );

  const renderTable = () => (
    <div className={`${CC_CARD} hidden p-4 sm:block`}>
      {renderChips()}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-gold/30 text-[0.65rem] font-semibold tracking-[0.14em] text-muted uppercase">
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Order
              </th>
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Package
              </th>
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Pick-up
              </th>
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Price
              </th>
              <th scope="col" className="py-2.5 font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map(({ tourPackage, index }) => {
              const cover = tourPackage.photos[0];
              const isEditing = tourPackage.id === editingId;
              return (
                <tr
                  key={tourPackage.id}
                  aria-busy={busy === tourPackage.id}
                  {...dragProps(index)}
                  className={cx(
                    "border-b border-white/5 transition-colors last:border-b-0",
                    isEditing && "bg-gold/8 shadow-[inset_3px_0_0_var(--color-gold)]",
                    dragOver === index && dragFrom !== index && "bg-gold/12",
                    dragFrom === index && "opacity-40",
                    canDrag && "cursor-grab active:cursor-grabbing",
                  )}
                >
                  <td className="py-2 pr-3 font-semibold text-gold">{number(index)}</td>
                  <td className="py-2 pr-3">
                    <div className="flex items-center gap-3">
                      <span className="h-7 w-10 flex-none overflow-hidden rounded bg-white/5">
                        {cover && (
                          <img
                            src={assetUrl(cover.src)}
                            alt=""
                            loading="lazy"
                            draggable={false}
                            className="size-full object-cover"
                          />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium text-cream">{tourPackage.name}</span>
                        <span className="block text-xs text-muted">
                          {tourPackage.duration} · {tourPackage.stops.length} stops
                        </span>
                      </span>
                      {tourPackage.badge && (
                        <span className={`${CC_BADGE} ml-auto flex-none`}>{tourPackage.badge}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2 pr-3 whitespace-nowrap text-parchment">
                    {tourPackage.pickupWindow || "—"}
                  </td>
                  <td className="py-2 pr-3 font-semibold text-gold">
                    {formatPeso(tourPackage.pricePerPax)}
                  </td>
                  <td className="py-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => setEditing({ mode: "edit", tourPackage, index })}
                        className={CC_TEXT_ACTION}
                      >
                        Edit
                      </button>
                      {renderMenu(tourPackage, index)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">No packages match.</p>
        )}
      </div>
    </div>
  );

  const renderCards = () => (
    <div className="sm:hidden">
      <MobileSearch placeholder="Search packages…" />
      <div className="mb-3">{renderChips()}</div>
      <ul className="space-y-2.5">
        {visible.map(({ tourPackage, index }) => {
          const cover = tourPackage.photos[0];
          const isEditing = tourPackage.id === editingId;
          const start = pickupStart(tourPackage.pickupWindow);
          return (
            <li
              key={tourPackage.id}
              aria-busy={busy === tourPackage.id}
              className={cx(
                "flex gap-3 rounded-2xl border bg-[#14120e] p-2.5",
                isEditing || tourPackage.badge ? "border-gold/70 bg-gold/6" : "border-transparent",
              )}
            >
              <span className="h-[3.75rem] w-12 flex-none overflow-hidden rounded-lg bg-white/5">
                {cover && (
                  <img
                    src={assetUrl(cover.src)}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[0.65rem] font-semibold text-gold">
                      {number(index)}
                      {tourPackage.badge && <span className={CC_BADGE}>{tourPackage.badge}</span>}
                    </p>
                    <p className="truncate text-sm font-semibold text-cream">{tourPackage.name}</p>
                    <p className="text-[0.7rem] text-muted">
                      {start ? `Pick-up ${start} · ` : ""}
                      {tourPackage.stops.length} stops
                    </p>
                  </div>
                  <p className="flex-none text-sm font-semibold text-gold">
                    {formatPeso(tourPackage.pricePerPax)}
                  </p>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1 min-[400px]:flex-nowrap">
                  <button
                    type="button"
                    aria-label={`Move ${tourPackage.name} up`}
                    disabled={index === 0 || !canDrag}
                    onClick={() => reorder(index, index - 1)}
                    className={ROW_BUTTON}
                  >
                    Move up
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${tourPackage.name} down`}
                    disabled={index === packages.length - 1 || !canDrag}
                    onClick={() => reorder(index, index + 1)}
                    className={ROW_BUTTON}
                  >
                    Move down
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => setEditing({ mode: "edit", tourPackage, index })}
                    className={ROW_BUTTON}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => remove(tourPackage)}
                    className={`${ROW_BUTTON} text-[#f08a8a]`}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {visible.length === 0 && (
        <p className="py-8 text-center text-sm text-muted">No packages match.</p>
      )}
    </div>
  );

  const renderBody = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading tour packages…" placeholders={3} />;
      case "error":
        return (
          <ErrorState
            title="Couldn't load the tour packages"
            message={state.error.message}
            onRetry={reload}
          />
        );
      case "success":
        if (packages.length === 0) {
          return (
            <EmptyState
              title="No packages in the database yet"
              message={`Until you add some, the website keeps showing its built-in ${TOUR_PACKAGES.length} packages. Copy them here to start editing.`}
              action={
                <button
                  type="button"
                  onClick={importBuiltIn}
                  disabled={busy === "import"}
                  className={CC_PRIMARY}
                >
                  {busy === "import"
                    ? "Copying…"
                    : `Copy the website's ${TOUR_PACKAGES.length} packages here`}
                </button>
              }
            />
          );
        }
        return (
          <>
            {renderStats()}
            {renderTable()}
            {renderCards()}
          </>
        );
    }
  };

  const hasList = state.status === "success" && packages.length > 0;

  return (
    <>
      <div className={cx("grid gap-6", editing && "lg:grid-cols-[minmax(0,1fr)_24rem]")}>
        <div className="min-w-0">
          <PageHeader
            title="Tour"
            highlight="packages"
            description="The joiner tours on the Tour Packages page, in this order. Changes show on the website straight away."
            action={
              hasList && !editing ? (
                <button type="button" onClick={openNew} className={CC_PRIMARY}>
                  + Add package
                </button>
              ) : undefined
            }
          />
          <div className="mb-4">
            <AdminNotice notice={notice} />
          </div>
          {renderBody()}
        </div>

        {editing && (
          <TourPackageForm
            key={editing.mode === "edit" ? editing.tourPackage.id : "new"}
            initial={editing.mode === "edit" ? editing.tourPackage : undefined}
            sortOrder={editing.mode === "edit" ? editing.index : packages.length}
            takenIds={packages.map((tourPackage) => tourPackage.id)}
            onCancel={() => setEditing(null)}
            onDelete={editing.mode === "edit" ? () => remove(editing.tourPackage) : undefined}
            onSaved={(name) => {
              setEditing(null);
              setNotice({ kind: "success", text: `Saved "${name}". It's live on the website.` });
              reload();
            }}
          />
        )}
      </div>

      {hasList && !editing && <MobileActionBar addLabel="+ Add package" onAdd={openNew} />}
    </>
  );
}
