// BLUE TEAM. Edit this file. Each turn, return one address to freeze or null.
// This starter follows the money and reports the fattest wallet it has not reported yet.
module.exports = () => {
  const reported = new Set();

  return ({ vault, exit, transfers, balance }) => {
    const dirty = new Set([vault]);
    for (const { from, to } of transfers) if (dirty.has(from) && to !== exit) dirty.add(to);

    const [target] = [...dirty]
      .filter(a => !reported.has(a) && balance(a))
      .sort((a, b) => balance(b) - balance(a));

    if (target) reported.add(target);
    return target ?? null;
  };
};
