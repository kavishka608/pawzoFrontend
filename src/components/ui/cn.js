/** Tiny className joiner (truthy values only). */
export const cn = (...classes) => classes.flat().filter(Boolean).join(' ');
