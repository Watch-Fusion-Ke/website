// A product ribbon set in Wix, such as "New Arrival". Navy with white text, like the shop's buttons; a long name is cut short
// with an ellipsis so it never runs past a phone-width card.
const RibbonTag = ({ name, className = "" }: { name: string; className?: string }) => (
    <span
        title={name}
        className={`inline-block max-w-full truncate rounded bg-brand-navy px-2 py-0.5 text-xs font-semibold text-white ${className}`}
    >
        {name}
    </span>
);

export default RibbonTag;
