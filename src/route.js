export function parseHash(hash) {
  const parts = (hash || "").replace(/^#\/?/, "").split("/").filter(Boolean);
  let lens = null;
  let start = 0;
  if (parts[0] === "lens") {
    lens = parts[1] || null;
    start = 2;
  }
  return {
    lens,
    page: parts[start] || "door",
    rest: parts.slice(start + 1),
  };
}

export function href(route, page, ...rest) {
  const bits = [];
  if (route.lens) bits.push("lens", route.lens);
  bits.push(page, ...rest.filter((part) => part !== undefined && part !== null && part !== ""));
  return `#/${bits.join("/")}`;
}

export function hrefLens(personId, page, ...rest) {
  return href({ lens: personId }, page, ...rest);
}
