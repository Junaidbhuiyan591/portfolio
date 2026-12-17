/* Isometric SVG drawing shared by the homepage scenes.
   x runs down-right, y runs down-left, z is height. Colors are passed as [top, left, right]. */
function isoKit(originX, originY) {
  const at = (x, y, z = 0) => [originX + (x - y) * 31.18, originY + (x + y) * 18 - z * 36];
  const xy = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const poly = (points, fill, extra = '') => `<path d="M${points.map(p => xy(at(...p))).join('L')}Z" fill="${fill}" ${extra}/>`;
  const floor = (x, y, w, d, fill, extra) => poly([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], fill, extra);
  const faceY = (x, y, z, w, h, fill, extra) => poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], fill, extra);
  const faceX = (x, y, z, d, h, fill, extra) => poly([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], fill, extra);
  const block = (x, y, z, w, d, h, [top, left, right]) =>
    faceY(x, y + d, z, w, h, left) + faceX(x + w, y, z, d, h, right) + poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
  const shade = (x, y, w, d, r = 1) => poly([[x + w, y], [x + w + r, y + r * .5], [x + w + r, y + d + r * .5], [x + r * .6, y + d + r * .5], [x, y + d]], '#000', 'opacity=".28"');
  const glow = (x, y, rx, id, extra = '') => { const [cx, cy] = at(x, y); return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .58}" fill="url(#${id})" ${extra}/>`; };
  const line = (a, b, color, width, extra = '') => `<path d="M${xy(at(...a))}L${xy(at(...b))}" stroke="${color}" stroke-width="${width}" fill="none" ${extra}/>`;
  return { at, xy, poly, floor, faceY, faceX, block, shade, glow, line };
}
