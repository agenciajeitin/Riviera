/* ============================================================
   RIVIERA BEAUTY (SYDNEY): GALLERY DATA
   6 colunas com 5 imagens cada (proporção 3:4, em /public/img/gallery).
   A primeira imagem de cada coluna é a que aparece no primeiro frame.
   Para trocar uma foto, basta substituir o arquivo ou a linha aqui.
   Mantenha 6 colunas e 5 fotos por coluna: o loop infinito depende disso.
   ============================================================ */

export interface GalleryImage {
  src: string;
  alt: string;
}

const img = (file: string, alt: string): GalleryImage => ({
  src: `/img/gallery/${file}.webp`,
  alt,
});

export const GALLERY_COPY = {
  word: "Gallery",
  caption: "The rooms, the hands and the quiet moments behind every visit.",
  open: "View gallery",
  close: "Exit gallery",
};

export const GALLERY_COLUMNS: GalleryImage[][] = [
  [
    img("reception-neon", "Riviera reception with a green wall and neon sign"),
    img("hair-wash", "Hair wash at the basin"),
    img("tea-cups", "Floral teacups and an orchid on a marble shelf"),
    img("mariana-silva", "Portrait of Mariana Silva"),
    img("massage-oil", "Body oil being poured into a hand"),
  ],
  [
    img("brow-styling", "Smiling client during brow styling"),
    img("styling-chairs", "Leather styling chairs in front of round mirrors"),
    img("roberta", "Portrait of Roberta"),
    img("nail-desk", "Nail service in front of the Riviera neon sign"),
    img("facial-steam", "Facial treatment with steam"),
  ],
  [
    img("lip-makeup", "Lip makeup being applied, in profile"),
    img("green-room", "Styling chair in the green room"),
    img("team", "The Riviera team in the salon"),
    img("hair-rinse", "Close-up of hair being rinsed"),
    img("marble-counter", "Marble counter and round mirror"),
  ],
  [
    img("happy-client", "Client smiling in the mirror after styling"),
    img("treatment-room", "Pink treatment room"),
    img("manicure", "Manicure in progress"),
    img("larissa-mendes", "Portrait of Larissa Mendes"),
    img("mirror-wall", "Salon interior with mirrors and product shelves"),
  ],
  [
    img("facial-brush", "Facial mask applied with a brush"),
    img("wash-lounge", "Leather recliners in the wash lounge"),
    img("founder", "Riviera founder in a brown suit"),
    img("blow-dry", "Close-up of a blow-dry"),
    img("product-shelf", "Product shelf in the corridor"),
  ],
  [
    img("makeup", "Makeup session by the mirror"),
    img("nail-detail", "Close-up of a nail treatment"),
    img("massage", "Back massage in the treatment room"),
    img("blow-dry-mirror", "Hair styling seen through the mirror"),
    img("facial-mask", "Client relaxing during a facial"),
  ],
];
