// Group colour options shared by the badge and the group manager.
// Full class strings are spelled out so Tailwind keeps them at build time.
export const GROUP_COLORS = [
  { key: 'gold', label: 'Gold', badge: 'bg-gold/20 text-gold-dark', dot: 'bg-gold' },
  { key: 'blue', label: 'Blue', badge: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  { key: 'green', label: 'Green', badge: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  { key: 'red', label: 'Red', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
  { key: 'purple', label: 'Purple', badge: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500' },
  { key: 'orange', label: 'Orange', badge: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
  { key: 'gray', label: 'Gray', badge: 'bg-black/5 text-muted', dot: 'bg-muted' },
];

const byKey = Object.fromEntries(GROUP_COLORS.map((c) => [c.key, c]));

export const groupColor = (key) => byKey[key] || byKey.gold;

// Small coloured pill showing a group's name. Renders nothing if no group.
const GroupBadge = ({ group }) => {
  if (!group) return null;
  const c = groupColor(group.color);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${c.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {group.name}
    </span>
  );
};

export default GroupBadge;
