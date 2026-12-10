export function categoryIcon(category) {
  const icons = {
    Food: "◉",
    Travel: "↗",
    Home: "⌂",
    Transport: "⇄",
    Shopping: "◇",
    Entertainment: "✳",
  };
  return icons[category] || "•";
}

export function compactMoney(value) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
  return `₹${value}`;
}

export function initials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

export function memberName(members, id) {
  return members.find((member) => member._id === id)?.name || "Member";
}
