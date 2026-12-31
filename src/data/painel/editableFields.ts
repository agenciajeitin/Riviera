/* ============================================================
   PAINEL: O QUE PODE SER ALTERADO NO SITE
   Cada campo aponta para um caminho de siteContent.ts.
   Entrar nesta lista só faz o item aparecer para o administrador.
   A cliente enxerga apenas o que for liberado para ela dentro do painel.

   Para incluir um item novo: crie o valor em siteContent.ts, use no
   componente com useSiteContent() e acrescente o campo aqui, com o
   seletor do lugar em que ele aparece ("where").
   ============================================================ */

import {
  DEFAULT_SITE_CONTENT,
  SiteLink,
  SitePhoto,
  SiteStackCard,
} from "@/data/landing/siteContent";

export type FieldValue = string | string[] | SitePhoto | SitePhoto[] | SiteLink[];

export type FieldKind =
  | "text"
  | "paragraph"
  | "lines"
  | "paragraphs"
  | "link"
  | "links"
  | "rating"
  | "photo"
  | "photos";

export interface EditableField {
  path: string;
  label: string;
  /** Onde o item aparece no site (seletor CSS): é o que a prévia do painel marca e deixa escolher */
  where: string;
  /** Em seção que fica presa à tela, o ponto da rolagem em que o item aparece (0 a 1) */
  at?: number;
  help?: string;
  kind: FieldKind;
  /** Limite de caracteres (por linha, quando há várias): protege o layout */
  max?: number;
  /** Linhas com menos espaço que as outras: posição e limite próprio */
  lineMax?: Record<number, number>;
  /** Quantas linhas não podem ficar vazias. Sem isso, só a primeira é obrigatória */
  requiredLines?: number;
  /** Quantos links cabem na lista */
  maxItems?: number;
  /** "display" mostra o campo na fonte dos títulos do site */
  look?: "display";
  /** Proporção em que a foto aparece no site */
  ratio?: string;
  /** A foto aparece em um círculo */
  round?: boolean;
  /** Foto cuja descrição o site monta sozinho */
  autoAlt?: boolean;
}

export interface EditableGroup {
  /** Campo que dá nome ao grupo: o título acompanha o que está no site */
  titlePath?: string;
  help?: string;
  fields: EditableField[];
}

export interface EditableSection {
  id: string;
  title: string;
  description: string;
  /** Onde a seção começa no site ("#sobre"), ou o endereço dela quando é uma página à parte */
  anchor: string;
  groups: EditableGroup[];
}

/** Cards empilhados no canto da tela. "card" e "part" são o começo das classes deles no site */
const stackCardGroups = (
  path: string,
  cards: SiteStackCard[],
  css: { card: string; part: string },
): EditableGroup[] =>
  cards.map((_, index) => {
    const inCard = `${css.card}--${index} ${css.part}`;
    return {
      titlePath: `${path}.${index}.eyebrow`,
      help: `Card ${index + 1} de ${cards.length}, no canto inferior direito da tela.`,
      fields: [
        {
          path: `${path}.${index}.eyebrow`,
          label: "Etiqueta",
          where: `${inCard}eyebrow`,
          kind: "text",
          max: 18,
        },
        {
          path: `${path}.${index}.summary`,
          label: "Texto",
          where: `${inCard}text`,
          kind: "paragraph",
          max: 70,
        },
        {
          path: `${path}.${index}.photo`,
          label: "Foto",
          where: `${inCard}media`,
          kind: "photo",
          ratio: "4 / 3",
        },
      ],
    };
  });

/* Pontos da rolagem em que cada parte destas seções está inteira na tela */
const WELCOME_AT = 0.3;
const STORY_AT = 0.74;
const SPECIALIST_AT = [0.4, 0.69, 0.97];
const GALLERY_AT = 0.4;

function specialistGroup(index: number): EditableGroup {
  const person = `team.people.${index}`;
  const place = (part: string) => ({
    where: `.rv-team__card-slot:nth-child(${index + 1}) .rv-team-card__${part}`,
    at: SPECIALIST_AT[index],
  });
  return {
    titlePath: `${person}.name`,
    fields: [
      {
        path: `${person}.name`,
        label: "Nome",
        ...place("name"),
        kind: "text",
        max: 22,
        look: "display",
      },
      { path: `${person}.role`, label: "Cargo", ...place("role"), kind: "text", max: 36 },
      {
        path: `${person}.headline`,
        label: "Frase de destaque",
        ...place("headline"),
        kind: "paragraph",
        max: 56,
        look: "display",
      },
      {
        path: `${person}.tags`,
        label: "Etiquetas",
        help: "Três especialidades curtas.",
        ...place("tag"),
        kind: "lines",
        max: 18,
      },
      {
        path: `${person}.photo`,
        label: "Foto",
        help: "De preferência em pé, com o rosto na parte de cima.",
        ...place("hero-portrait"),
        kind: "photo",
        ratio: "2 / 3",
        autoAlt: true,
      },
      { path: `${person}.instagramUrl`, label: "Instagram", ...place("icon-btn"), kind: "link" },
    ],
  };
}

export const EDITABLE_SECTIONS: EditableSection[] = [
  {
    id: "inicio",
    title: "Início",
    description: "O que aparece assim que o site abre.",
    anchor: "#home",
    groups: [
      {
        fields: [
          {
            path: "hero.title",
            label: "Título",
            help: "Cada campo é uma linha do título.",
            where: ".home__title-line",
            kind: "lines",
            max: 22,
            look: "display",
          },
          {
            path: "hero.subtitle",
            label: "Subtítulo",
            help: "Logo abaixo do título. No celular, as duas linhas viram uma frase só.",
            where: ".home__subtitle-line",
            kind: "lines",
            max: 56,
          },
          {
            path: "hero.scroll",
            label: "Convite para rolar",
            help: "O botão com a seta para baixo.",
            where: ".home__scroll-pill",
            kind: "text",
            max: 26,
          },
          {
            path: "header.cta",
            label: "Botão do topo",
            help: "Fica na barra do menu, em todas as seções.",
            where: ".home__cta",
            kind: "text",
            max: 18,
          },
        ],
      },
      ...stackCardGroups("hero.cards", DEFAULT_SITE_CONTENT.hero.cards, {
        card: ".home__stack-card",
        part: ".home__stack-card__",
      }),
    ],
  },
  {
    id: "sobre",
    title: "Sobre",
    description: "A frase de abertura, as boas-vindas e a história do salão.",
    anchor: "#about",
    groups: [
      {
        fields: [
          {
            path: "about.intro",
            label: "Frase de abertura",
            help: "No celular, as quatro linhas viram uma frase só.",
            where: ".home__intro-heading",
            kind: "lines",
            max: 22,
            // A segunda linha divide o espaço com a foto
            lineMax: { 1: 18 },
            requiredLines: 4,
            look: "display",
          },
          {
            path: "about.badge",
            label: "Selo",
            where: ".home__about-badge",
            at: WELCOME_AT,
            kind: "text",
            max: 34,
          },
          {
            path: "about.welcome",
            label: "Boas-vindas",
            where: ".home__about-display-line",
            at: WELCOME_AT,
            kind: "lines",
            max: 15,
            look: "display",
          },
          {
            path: "about.storyTitle",
            label: "Título da história",
            where: ".home__story-title-line",
            at: STORY_AT,
            kind: "lines",
            max: 14,
            look: "display",
          },
          {
            path: "about.story",
            label: "História",
            help: "Três parágrafos. O último aparece em destaque.",
            where: ".home__story-text",
            at: STORY_AT,
            kind: "paragraphs",
            max: 420,
          },
        ],
      },
    ],
  },
  {
    id: "servicos",
    title: "Serviços",
    description: "O título, os botões e os cards de reserva em grupo e vale-presente.",
    anchor: "#services",
    groups: [
      {
        fields: [
          {
            path: "services.title",
            label: "Título",
            where: ".rv-services-stage__title-line",
            kind: "lines",
            max: 22,
            look: "display",
          },
          {
            path: "services.cta",
            label: "Botão principal",
            help: "Abre a consulta que indica o tratamento.",
            where: "#services .rv-services-stage__btn--primary",
            kind: "text",
            max: 28,
          },
          {
            path: "services.fresha",
            label: "Botão do Fresha",
            help: "Abre a agenda completa no Fresha.",
            where: "#services .rv-services-stage__btn--fresha",
            kind: "text",
            max: 20,
          },
        ],
      },
      ...stackCardGroups("services.cards", DEFAULT_SITE_CONTENT.services.cards, {
        card: ".rv-services-stack__card",
        part: ".rv-services-stack__",
      }),
    ],
  },
  {
    id: "profissionais",
    title: "Profissionais",
    description: "O título da seção e a ficha de cada especialista.",
    anchor: "#professionals",
    groups: [
      {
        fields: [
          {
            path: "team.title",
            label: "Título",
            where: ".rv-team__title-line",
            kind: "lines",
            max: 12,
            look: "display",
          },
          {
            path: "team.hint",
            label: "Convite para rolar",
            where: ".rv-team__scroll-hint-inner",
            kind: "text",
            max: 30,
          },
        ],
      },
      ...DEFAULT_SITE_CONTENT.team.people.map((_, index) => specialistGroup(index)),
    ],
  },
  {
    id: "galeria",
    title: "Galeria",
    description: "As fotos do mosaico e os textos em volta delas.",
    anchor: "#gallery",
    groups: [
      {
        fields: [
          {
            path: "gallery.photos",
            label: "Fotos",
            help: "Toque em uma foto para trocar. As seis primeiras são as que aparecem antes de abrir a galeria.",
            where: ".rv-gallery__tile",
            at: GALLERY_AT,
            kind: "photos",
            ratio: "3 / 4",
          },
          {
            path: "gallery.word",
            label: "Palavra grande",
            help: "Se for comprida, diminui um pouco para caber.",
            where: ".rv-gallery__word",
            at: GALLERY_AT,
            kind: "text",
            max: 12,
            look: "display",
          },
          {
            path: "gallery.caption",
            label: "Frase ao lado",
            where: ".rv-gallery__caption",
            at: GALLERY_AT,
            kind: "paragraph",
            max: 90,
          },
          {
            path: "gallery.open",
            label: "Botão de abrir",
            where: ".rv-gallery__stage:not([data-open]) .rv-gallery__toggle",
            at: GALLERY_AT,
            kind: "text",
            max: 20,
          },
          {
            path: "gallery.close",
            label: "Botão de sair",
            help: "Aparece com a galeria aberta.",
            where: ".rv-gallery__stage[data-open] .rv-gallery__toggle",
            at: GALLERY_AT,
            kind: "text",
            max: 20,
          },
        ],
      },
    ],
  },
  {
    id: "avaliacoes",
    title: "Avaliações",
    description: "O bloco central da seção de avaliações. Os comentários vêm do Google.",
    anchor: "#reviews",
    groups: [
      {
        fields: [
          {
            path: "reviews.headline",
            label: "Título",
            where: ".rv-reviews__heading-line",
            kind: "lines",
            max: 22,
            look: "display",
          },
          {
            path: "reviews.eyebrow",
            label: "Frase de cima",
            help: "O logo do Google entra entre as duas partes.",
            where: ".rv-reviews__eyebrow",
            kind: "lines",
            max: 20,
            requiredLines: 2,
          },
          {
            path: "reviews.rating",
            label: "Nota",
            help: "De 1.0 a 5.0. Com o Google conectado, vale a nota de lá.",
            where: ".rv-reviews__score",
            kind: "rating",
          },
          {
            path: "reviews.total",
            label: "Total de avaliações",
            help: "Com o Google conectado, vale o número de lá.",
            where: ".rv-reviews__count",
            kind: "text",
            max: 8,
          },
          {
            path: "reviews.cta",
            label: "Texto do botão",
            where: "#reviews .rv-services-stage__btn",
            kind: "text",
            max: 32,
          },
        ],
      },
    ],
  },
  {
    id: "links",
    title: "Página de links",
    description: "A página que abre pelo link da bio do Instagram.",
    anchor: "links",
    groups: [
      {
        fields: [
          {
            path: "links.photo",
            label: "Foto",
            help: "Aparece dentro do espelho redondo. Fica melhor com o rosto perto do centro.",
            where: ".rv-links__mirror",
            kind: "photo",
            ratio: "1 / 1",
            round: true,
            autoAlt: true,
          },
          {
            path: "links.name",
            label: "Nome",
            where: ".rv-links__wall h1",
            kind: "text",
            max: 26,
            look: "display",
          },
          {
            path: "links.bio",
            label: "Frase",
            help: "Fica embaixo do nome.",
            where: ".rv-links__wall p",
            kind: "paragraph",
            max: 90,
          },
          {
            path: "links.items",
            label: "Links",
            where: ".rv-links__list a",
            help: "O primeiro fica em destaque. Para WhatsApp, use wa.me/ e o número com o código do país. Telefone e e-mail também servem.",
            kind: "links",
            max: 32,
            maxItems: 10,
          },
          {
            path: "links.visitTitle",
            label: "Título do mapa",
            where: ".rv-links__visit h2",
            kind: "text",
            max: 22,
            look: "display",
          },
          {
            path: "links.address",
            label: "Endereço do salão",
            help: "O mapa e a rota acompanham o que estiver aqui.",
            where: ".rv-links__place address, .rv-links__map",
            kind: "lines",
            max: 40,
          },
          {
            path: "links.directions",
            label: "Botão da rota",
            where: ".rv-links__place a",
            kind: "text",
            max: 22,
          },
        ],
      },
    ],
  },
];

export const EDITABLE_FIELDS: Map<string, EditableField> = new Map(
  EDITABLE_SECTIONS.flatMap((section) =>
    section.groups.flatMap((group) => group.fields.map((field) => [field.path, field] as const)),
  ),
);

export function sectionFields(section: EditableSection): EditableField[] {
  return section.groups.flatMap((group) => group.fields);
}
