/**
 * Penempatan label callout scatter agar tidak saling menimpa.
 *
 * Setiap item: { x, y, r, text } dalam koordinat piksel area plot
 * (x, y = pusat titik, r = radius titik).
 * Label diletakkan di atas titik; bila bertabrakan dengan label yang sudah
 * ditempatkan, dicoba posisi lain (bawah, lebih tinggi, lebih rendah).
 *
 * Mengembalikan: [{ x, y, anchor, text, box }] sesuai urutan item.
 */
const CHAR_WIDTH = 6.1; // estimasi lebar karakter pada font 10.5 px tebal
const LABEL_HEIGHT = 14;

function overlaps(a, b) {
  return a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
}

export function placeLabels(items, { innerW }) {
  const placed = [];

  return items.map((item) => {
    const width = item.text.length * CHAR_WIDTH;
    const anchorEnd = item.x > innerW - 95;
    const anchorX = anchorEnd ? item.x - item.r - 5 : item.x;
    const left = anchorEnd ? anchorX - width : anchorX - width / 2;

    const above = item.y - item.r - 5;
    const below = item.y + item.r + 12;
    const candidates =
      item.y < 22
        ? [below, above, below + LABEL_HEIGHT, above - LABEL_HEIGHT]
        : [above, below, above - LABEL_HEIGHT, below + LABEL_HEIGHT];

    let chosen = candidates[0];
    let box = { l: left, r: left + width, t: chosen - 11, b: chosen + 3 };
    for (const y of candidates) {
      const candidateBox = { l: left, r: left + width, t: y - 11, b: y + 3 };
      if (!placed.some((p) => overlaps(candidateBox, p))) {
        chosen = y;
        box = candidateBox;
        break;
      }
    }
    placed.push(box);

    return { x: anchorX, y: chosen, anchor: anchorEnd ? 'end' : 'middle', text: item.text, box };
  });
}