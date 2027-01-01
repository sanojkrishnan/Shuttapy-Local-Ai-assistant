import { focus } from "../../TailwindElements/tailwindClass";

/** Keep icon-only actions usable by keyboard, touch and screen reader users. */
export default function SidebarAction({
  label,
  icon: Icon,
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-8 pointer-coarse:size-10 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-300 disabled:opacity-50 ${focus} ${className}`}
      {...props}
    >
      <Icon aria-hidden="true" size={16} />
    </button>
  );
}
