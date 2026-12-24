// Berlin Life — life/wrong: the way offices write your name.
export const wrong = n => { const w = String(n).trim(); if (/ij/i.test(w)) return w.replace(/ij/i, 'ie'); if (/([bdfglmnprst])$/i.test(w)) return w + w.at(-1).toLowerCase(); return /[aeiou]$/i.test(w) ? w + 'h' : w + 'e'; };
