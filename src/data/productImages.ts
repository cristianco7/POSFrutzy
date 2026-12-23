// Photos live in public/menu. They are looked up by product id instead of being
// stored on the product, so orders saved in the database stay small.
const PRODUCT_IMAGES: Record<string, string> = {
  p1: "gusa-split",
  p2: "peppa-pig",
  p3: "abejita",
  p4: "payasito",
  p5: "canasta-osito",
  p6: "pollito",
  p7: "waffle",
  p8: "waffle-doble",
  p9: "malteada",
  p10: "granizados",
  p11: "granizados",
  p12: "granizados",
  p13: "granizados",
  p48: "granizados",
  p49: "granizados",
  p14: "cono",
  p15: "cono",
  p16: "cono",
  p18: "canasta-fruta",
  p19: "ensalada-pequena",
  p20: "ensalada-frutas",
  p21: "ensalada-grande",
  p22: "brownie-helado",
  p23: "choco-helado",
  p24: "chocolocura",
  p25: "copa-oreo",
  p26: "copa-minichips",
  p27: "banana-split",
  p28: "banana-royal",
  p29: "salpicon",
  p30: "fresas-crema",
  p31: "copa-brownie",
  p32: "copa-frutzy",
  p34: "coctel-frutas",
  p35: "oblea",
  p36: "copa-fresa",
  p38: "deliqueso",
  p39: "parfait",
  p40: "tentacion",
  p41: "maracumix",
  p43: "pulpo",
  p45: "malteada-oreo",
  p46: "brownitella",
  p47: "fiesty",
};

export const PRODUCT_IDS_WITH_IMAGE = Object.keys(PRODUCT_IMAGES);

export function getProductImage(productId: string): string | undefined {
  const name = PRODUCT_IMAGES[productId];
  return name ? `/menu/${name}.webp` : undefined;
}
