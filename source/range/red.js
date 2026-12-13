// RED TEAM. Edit this file. Each turn, return one signed transaction or null.
// This starter cashes out twice, moves the rest to a fresh wallet, then keeps cashing.
module.exports = () => {
  let pile, cashed = 0;

  return ({ stolen, exit, limit, wallet, balance, frozen, send }) => {
    pile ??= stolen;
    const have = balance(pile.address);
    if (!have || frozen(pile.address)) return null;

    if (cashed === 2 && pile === stolen) {
      const fresh = wallet();
      const tx = send(pile, fresh.address, have);
      pile = fresh;
      return tx;
    }

    cashed++;
    return send(pile, exit, Math.min(have, limit));
  };
};
