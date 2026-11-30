import { SHELTER_STATE } from "@/lib/shelter-status";

const CONFIG = {
  [SHELTER_STATE.OPEN]: {
    label: "Open",
    track: "bg-emerald-600",
    knob: "translate-x-4",
    text: "text-emerald-700 dark:text-emerald-400",
    hint: "Open — recorded by authorised personnel",
  },
  [SHELTER_STATE.CLOSED]: {
    label: "Closed",
    track: "bg-destructive",
    knob: "translate-x-0",
    text: "text-destructive",
    hint: "Closed — recorded by authorised personnel",
  },
  [SHELTER_STATE.UNAVAILABLE]: {
    label: "Unavailable",
    track: "bg-muted-foreground/40",
    knob: "translate-x-0",
    text: "text-muted-foreground",
    hint: "Status unavailable — no official open or closed status has been recorded",
  },
};

/**
 * Read-only switch-style indicator. It is not a control: it renders as static
 * markup, so a citizen can never change a shelter's status from the finder.
 */
export default function ShelterStatusSwitch({ state = SHELTER_STATE.UNAVAILABLE, hint }) {
  const config = CONFIG[state] || CONFIG.UNAVAILABLE;

  return (
    <div className="flex shrink-0 flex-col items-end gap-1" title={hint || config.hint}>
      <span
        role="img"
        aria-label={`Shelter operational status: ${config.label}`}
        aria-readonly="true"
        className={`inline-flex h-5 w-9 items-center rounded-full px-0.5 ${config.track}`}
      >
        <span className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${config.knob}`} />
      </span>
      <span className={`text-[10px] font-semibold uppercase tracking-[0.08em] ${config.text}`}>{config.label}</span>
    </div>
  );
}