interface StackChipsProps {
  items: string[];
}

export function StackChips({ items }: StackChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-[#B8B0A0]">
      {items.map((item, idx) => (
        <span key={item} className="inline-flex items-center gap-2.5">
          <span className="text-[#E9E2D3]/90">{item}</span>
          {idx < items.length - 1 && (
            <span aria-hidden="true" className="text-[#6F7A86]">
              ·
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
