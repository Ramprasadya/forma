export const finishes = [
  {
    name: "Gold",
    colors: "55220a e58a0f fff7be ffc447 9a4902 f8a329 ffffee ffde74 92330a",
  },
  {
    name: "Frost",
    colors: "122240 74a2bd ffffff aac0db 263957 b2d5ff ffffff bffaff 224f87",
  },
  {
    name: "Jade",
    colors: "002c30 03ab88 a5fff7 0c987c 002f34 05c2a4 dbfff6 60ffe4 064534",
  },
  {
    name: "Rose",
    colors: "48062d fb5586 ffdbe2 fc7f94 871133 ff93b4 ffffff ffa9c2 a11752",
  },
  {
    name: "Opal",
    colors: "201048 8363ff ffadd9 705bff 46329b 64ebff fffbff 4865f3 341366",
  },
];
export function originalColors(source: string) {
  const value = source.match(/(?:[a-f0-9]{6} ){8}[a-f0-9]{6}/i)?.[0];
  if (!value) throw Error("Expected a nine-stop palette");
  return value;
}
export function stage(colors: string) {
  const [, key, , fill] = colors.split(" ");
  return (
    "radial-gradient(ellipse 34% 5% at 50% 93%, #000a, transparent), radial-gradient(ellipse at 50% 108%, #" +
    fill +
    "36, transparent 55%), radial-gradient(ellipse at 28% 5%, #" +
    key +
    "29, transparent 70%), linear-gradient(145deg,#202027,#101015)"
  );
}
