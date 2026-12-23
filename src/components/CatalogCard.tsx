import { Check, Minus, Plus } from 'lucide-react';
import { type CartSelection, type CatalogItem, formatInr } from '../types';
import { CatalogArtwork } from './CatalogArtwork';

interface CatalogCardProps {
  item: CatalogItem;
  selection?: CartSelection;
  onToggle: (item: CatalogItem) => void;
  onVariantChange: (item: CatalogItem, variantId: string) => void;
  onQuantityChange: (itemId: string, quantity: number) => void;
}

export function CatalogCard({
  item,
  selection,
  onToggle,
  onVariantChange,
  onQuantityChange,
}: CatalogCardProps) {
  const isSelected = Boolean(selection);
  const activeVariantId = selection?.variantId ?? item.variants[0].id;
  const activeVariant =
    item.variants.find((v) => v.id === activeVariantId) ?? item.variants[0];
  const quantity = selection?.quantity ?? 1;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
        isSelected
          ? 'border-rose-600 shadow-sm ring-1 ring-rose-600/20'
          : 'border-stone-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-sm'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <CatalogArtwork
          imageUrl={item.imageUrl}
          alt={item.name}
          artStyle={item.artStyle}
          accentHex={item.accentHex}
          surfaceTint={item.surfaceTint}
          title={item.name}
          tier={item.tier}
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="font-medium text-zinc-700">{item.tier}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{item.unitLabel}</span>
        </div>

        <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-zinc-900">
          {item.name}
        </h3>

        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
          {item.shortDescription}
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <label
              htmlFor={`var-${item.id}`}
              className="mb-1 block text-xs font-medium text-zinc-600"
            >
              Package Variant
            </label>
            <select
              id={`var-${item.id}`}
              value={activeVariant.id}
              onChange={(e) => onVariantChange(item, e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-zinc-800 outline-none transition focus:border-rose-600 focus:bg-white"
            >
              {item.variants.map((variant) => (
                <option key={variant.id} value={variant.id}>
                  {variant.label} ({formatInr(variant.priceMin)}–{formatInr(variant.priceMax)})
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-zinc-500">{activeVariant.detail}</p>
          </div>
        </div>

        <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-stone-100">
          <div>
            <div className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
              {formatInr(activeVariant.priceMin)} – {formatInr(activeVariant.priceMax)}
            </div>
            <div className="text-[11px] text-zinc-500">{item.durationNote}</div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isSelected && (
              <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50">
                <button
                  type="button"
                  aria-label={`Decrease quantity for ${item.name}`}
                  onClick={() => onQuantityChange(item.id, Math.max(1, quantity - 1))}
                  className="p-2 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[1.75rem] text-center font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Increase quantity for ${item.name}`}
                  onClick={() => onQuantityChange(item.id, Math.min(20, quantity + 1))}
                  className="p-2 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => onToggle(item)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                  : 'bg-rose-600 text-white hover:bg-rose-700'
              }`}
            >
              {isSelected ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
