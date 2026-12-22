import { LucideProps } from 'lucide-react'

interface ButtonProps {
  label: string
  onClick: () => void
  primary?: boolean
  enabled?: boolean
  className?: string
  style?: React.CSSProperties,
  icon?: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>,
  selected?: boolean
}

export default function Button({ label, onClick, primary = false, enabled = true, className = "", style = undefined, icon: Icon, selected = false }: ButtonProps) {
  const colors = primary
    ? `bg-primary text-white border-primary ${selected ? 'ring-2 ring-primary/40' : ''}`
    : selected
      ? 'bg-primary/10 text-primary border-primary'
      : 'text-muted border-border'

  const hover = !enabled
    ? ''
    : primary
      ? 'hover:brightness-90'
      : selected
        ? 'hover:bg-primary/20'
        : 'hover:text-primary hover:border-secondary'

  return (
    <button
      onClick={onClick}
      disabled={!enabled}
      style={style}
      aria-pressed={selected}
      className={`px-4 py-2 rounded border transition flex items-center justify-center gap-2 ${colors} ${hover} ${enabled ? 'cursor-pointer' : 'opacity-40'} ${className}`}
    >
      <span className="truncate">{label}</span>
      {Icon && <Icon size={18} className="shrink-0" />}
    </button>
  );
}
