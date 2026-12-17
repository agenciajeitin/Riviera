export type ServiceProgramKey = "head" | "body" | "face";

export interface ServiceCardTier {
  name: string;
  duration: string;
  price: string;
  pricingClass: "program--pricing-1" | "program--pricing-2" | "program--pricing-3";
  halfName?: boolean;
  hideDash?: boolean;
}

export interface ServiceCardData {
  id: string;
  programKey: ServiceProgramKey;
  cardClass: string;
  title: string;
  description: string;
  descriptionClass?: string;
  illustration: string;
  illustrationClass: string;
  tiers: ServiceCardTier[];
}

export interface ProgramPackageAccordion {
  title: string;
  pills: {
    label: string;
    pricingClass: "program--pricing-1" | "program--pricing-2" | "program--pricing-3";
    smaller?: boolean;
  }[];
  subtitle?: string;
  columns: {
    heading?: string;
    headingBold?: string;
    subheading?: string;
    items: string[];
  }[];
  isComboLayout?: boolean;
}

export interface ProgramBenefitSlide {
  heading: string;
  headingClass?: string;
  description: string;
  image: string;
  slideClass?: string;
}

export interface ProgramExperienceCard {
  title: string;
  description: string;
  image: string;
  wrapperClass: string;
}

export interface ServiceProgramDetail {
  key: ServiceProgramKey;
  slug: string;
  targetId: string;
  wrapperClass: string;
  heading: string;
  heroImage: string;
  heroImageClass?: string;
  packages: ProgramPackageAccordion[];
  benefits: ProgramBenefitSlide[];
  experiences: ProgramExperienceCard[];
  ctaWrapperClass: string;
}

export interface ResultBenefitItem {
  id: string;
  itemClass: string;
  serviceItemExtraClass?: string;
  heading: string;
  description: string;
  mobileParagraphClass?: string;
}

export interface TestimonialItem {
  author: string;
  quote: string;
  itemClass: string;
  paragraphClass: string;
}

export interface LegalSection {
  numberTitle: string;
  intro?: string;
  bullets?: string[];
  hasPrivacyTrigger?: boolean;
}

export const SITE_ASSETS = {
  favicon: "/img/exportpng-a959c3.png",
  appleTouchIcon: "/img/untitled-5-a959c2.png",
  aboutSpreadPhoto: "/img/rectangle-50-a9593f.png",
  storyBotanicalSvg: "/img/vector-11-a9593e.svg",
  quoteBotanicalSvg: "/img/vector-12-a95950.svg",
  fiveStarsSvg: "/img/group-287-a9597d.svg",
  accordionChevronSvg: "/img/vector-9-a959ba.svg",
  socialTiktokSvg: "/img/vector-4-a95927.svg",
  socialFacebookSvg: "/img/vector-5-a95926.svg",
  socialInstagramSvg: "/img/group-10-a95925.svg",
  iconClockSvg: "/img/vector-6-a95930.svg",
  iconMailSvg: "/img/vector-7-a9592d.svg",
  iconLocationSvg: "/img/vector-8-a9593b.svg",
  iconPhoneSvg: "/img/vector-9-a9592c.svg",
  lineQrImage: "/img/325597-a959b4.jpg",
  copyIconSvg: "/img/copy-svgrepo-com-1-a959b3.svg",
};

export const SERVICE_CARDS: ServiceCardData[] = [
  {
    id: "head__programme",
    programKey: "head",
    cardClass: "our__service--item service--item1",
    title: "Hair SPA",
    description:
      "Indulge in a journey of rejuvenation. Our hair spa program revitalizes every strand, leaving your locks nourished, silky, and smooth.",
    illustration: "/img/mask-group-4-a959be.png",
    illustrationClass: "image-8",
    tiers: [
      {
        name: "kalm mind",
        duration: "60 minutes",
        price: "690 THB",
        pricingClass: "program--pricing-1",
      },
      {
        name: "kalm mind Full Service",
        duration: "90 minutes",
        price: "990 THB",
        pricingClass: "program--pricing-2",
      },
      {
        name: "kalm mind treatment",
        duration: "100 minutes",
        price: "1,290 THB",
        pricingClass: "program--pricing-3",
      },
    ],
  },
  {
    id: "body__programme",
    programKey: "body",
    cardClass: "our__service--item service--item2",
    title: "body massage",
    description:
      "Relax and recharge with our body massage. Let the calming touch and gentle oils melt away stress, ease tension, and bring peace to your body and mind.",
    descriptionClass: "midle",
    illustration: "/img/mask-group-6-a959bc.png",
    illustrationClass: "image-8 middle-image",
    tiers: [
      {
        name: "office syndrome mini",
        duration: "60 minutes - 120 minutes",
        price: "590 THB - 1180 THB",
        pricingClass: "program--pricing-1",
      },
      {
        name: "office syndrome full service",
        duration: "90 minutes",
        price: "1,190 THB",
        pricingClass: "program--pricing-2",
        halfName: true,
        hideDash: true,
      },
      {
        name: "Full body",
        duration: "60 minutes - 120 minutes",
        price: "750 THB - 1500 THB",
        pricingClass: "program--pricing-3",
      },
    ],
  },
  {
    id: "face__programme",
    programKey: "face",
    cardClass: "our__service--item service--item3",
    title: "face massage",
    description:
      "A refreshing treatment that enhances your natural glow. Combining soothing techniques that restore and elevate your complexion.",
    descriptionClass: "midle",
    illustration: "/img/mask-group-7-a959bd.png",
    illustrationClass: "image-8 last-image",
    tiers: [
      {
        name: "face exercise glowing skin",
        duration: "60 minutes",
        price: "1,490 THB",
        pricingClass: "program--pricing-1",
      },
      {
        name: "face exercise lifting",
        duration: "75 minutes",
        price: "1,990 THB",
        pricingClass: "program--pricing-2",
      },
      {
        name: "face exercise combo",
        duration: "120 minutes",
        price: "1,990 THB",
        pricingClass: "program--pricing-3",
      },
    ],
  },
];

export const SERVICE_PROGRAMS: Record<ServiceProgramKey, ServiceProgramDetail> = {
  head: {
    key: "head",
    slug: "hair-spa",
    targetId: "head__programme__target",
    wrapperClass: "head__program",
    heading: "HAIR\u00A0SPA",
    heroImage: "/img/group-159-3-a95988.png",
    heroImageClass: "image-9",
    ctaWrapperClass: "div-block-50",
    packages: [
      {
        title: "kalm mind",
        pills: [{ label: "60 min. | 690 THB", pricingClass: "program--pricing-1" }],
        columns: [
          {
            items: [
              "Shoulder & Neck Massage",
              "Head Massage ( During Shampoo Wash, Shiseido Product )",
              "Hair Conditioner ( Shiseido Product )",
              "Waterfall Ring Spa",
              "Blow Dry Hair ( Dyson Airwrap )",
            ],
          },
        ],
      },
      {
        title: "kalm mind - full service",
        pills: [{ label: "90 min. | 990 THB", pricingClass: "program--pricing-3" }],
        columns: [
          {
            items: [
              "Shoulder & Neck Massage",
              "Hot-Oil Ayurveda Head Maasage",
              "Guasha Head Massage",
              "Head Massage ( During Shampoo Wash, Shiseido Product )",
              "Hair Conditioner",
              "Waterfall Ring Spa",
              "Blow Dry Hair ( Dyson Airwrap )",
            ],
          },
        ],
      },
      {
        title: "kalm mind - treatment",
        pills: [{ label: "100 min. | 1,290 THB", pricingClass: "program--pricing-2" }],
        columns: [
          {
            items: [
              "Shoulder & Neck Massage",
              "Hot-Oil Ayurveda Head Maasage",
              "Guasha Head Massage",
              "Head Massage ( During Shampoo Wash, Shiseido Product )",
              "Hair Conditioner ( Shiseido Product )",
              "Hair Treatment ( Shiseido Product )",
              "Waterfall Ring Spa",
              "Blow Dry Hair ( Dyson Airwrap )",
            ],
          },
        ],
      },
    ],
    benefits: [
      {
        heading: "promotes hair growth",
        description:
          "Head massage promotes hair growth by stimulating blood circulation in the scalp, which helps deliver oxygen and essential nutrients to the hair follicles. This improved circulation can strengthen the roots and encourage healthier, faster hair growth. Additionally, massaging the scalp reduces stress, which is often linked to hair loss.",
        image: "/img/image-1-a9599e.png",
      },
      {
        heading: "relieves stress and anxiety",
        description:
          "Head massage relieves stress and anxiety by activating the parasympathetic nervous system, which helps the body relax and unwind. The soothing motions release tension in the scalp, neck, and shoulders, areas where stress often accumulates. Additionally, head massage stimulates the production of endorphins, the body's natural \"feel-good\" hormones, promoting a sense of calm and well-being.",
        image: "/img/image-2-a9599f.png",
        slideClass: "popup__content--3",
      },
      {
        heading: "improves sleep quality",
        description:
          "Head massage improves sleep quality by calming the nervous system and reducing tension in the scalp and surrounding muscles, helping the body transition into a more relaxed state. The gentle stimulation also increase the production of serotonin, a precursor to melatonin, the hormone responsible for regulating sleep cycles.",
        image: "/img/image-3-a959aa.png",
        slideClass: "popup__content--4",
      },
    ],
    experiences: [
      {
        title: "premium hair care",
        description:
          "A touch of Clarin’s quality hair serum after your treatment to nourish and revitalize your hair, leaving it healthy, soft, and shining.",
        image: "/img/image-4-a9599d.png",
        wrapperClass: "div-block-23",
      },
      {
        title: "high quality equipment",
        description:
          "Our salon is equipped with state-of-the-art tools, using the finest quality equipment and products such as Dyson, Shiseido, Clarins, and Esthemax.",
        image: "/img/image-6-a9594d.png",
        wrapperClass: "div-block-24",
      },
      {
        title: "waterfall ring",
        description:
          "A soothing head massage feature designed to mimic the calming flow of water. Enhances relaxation and improves scalp circulation.",
        image: "/img/image-5-a959a4.png",
        wrapperClass: "div-block-25",
      },
    ],
  },
  body: {
    key: "body",
    slug: "body-massage",
    targetId: "body__programme__target",
    wrapperClass: "body__program",
    heading: "Body massage",
    heroImage: "/img/group-159-1-a95997.png",
    heroImageClass: "image-9",
    ctaWrapperClass: "div-block-51",
    packages: [
      {
        title: "Office Syndrome - Mini",
        pills: [
          { label: "60 min. | 590 THB", pricingClass: "program--pricing-1" },
          { label: "90 min. | 885 THB", pricingClass: "program--pricing-3" },
          { label: "120 min. | 1,180 THB", pricingClass: "program--pricing-2" },
        ],
        columns: [
          {
            items: [
              "Swedish Massage ( Back, Shoulder and neck massage )",
              "Hot Prakob Stone Massage",
            ],
          },
        ],
      },
      {
        title: "Office Syndrome - Full Service",
        pills: [{ label: "90 min. | 1,190 THB", pricingClass: "program--pricing-1" }],
        columns: [
          {
            items: [
              "Swedish Massage ( Back, Shoulder and neck massage )",
              "Hot Prakob Stone Massage",
              "Head Massage ( During Shampoo Wash, Shiseido Product )",
              "Hair Conditioner ( Shiseido Product )",
              "Waterfall Ring Spa",
              "Blow Dry Hair ( Dyson Airwrap )",
            ],
          },
        ],
      },
      {
        title: "Full Body",
        pills: [
          { label: "60 min. | 750 THB", pricingClass: "program--pricing-1", smaller: true },
          { label: "90 min. | 1,125 THB", pricingClass: "program--pricing-3", smaller: true },
          { label: "120 min. | 1,500 THB", pricingClass: "program--pricing-2", smaller: true },
        ],
        columns: [
          {
            items: ["Swedish Massage (Full Body)", "Hot Prakob Stone Massage"],
          },
        ],
      },
    ],
    benefits: [
      {
        heading: "enhances circulation and detox",
        headingClass: "reduced-size",
        description:
          "Body massage enhances circulation and detoxification by stimulating blood flow throughout the body, ensuring that oxygen and vital nutrients reach muscles and tissues more efficiently. This improved circulation also aids in flushing out toxins and metabolic waste products, promoting overall health and vitality.",
        image: "/img/image-10-a959a5.png",
      },
      {
        heading: "reduces muscle tension",
        description:
          "Body massage reduces muscle tension by applying targeted pressure to tight or overworked muscles, helping them relax and release built-up stress. The kneading and stretching motions increase blood flow, which delivers oxygen and nutrients while removing waste products like lactic acid that can cause stiffness and soreness.",
        image: "/img/image-11-a959a3.png",
        slideClass: "popup__content--3",
      },
      {
        heading: "relaxation and stress relief",
        description:
          "The soothing touch and rhythmic movements of a body massage help lower cortisol levels, the hormone associated with stress, while promoting the production of feel-good hormones like serotonin and dopamine. This creates a deep sense of calm and well-being, easing both physical and emotional stress.",
        image: "/img/image-12-a959a1.png",
        slideClass: "popup__content--4",
      },
    ],
    experiences: [
      {
        title: "pick your aroma therapy",
        description:
          "Choose your favorite scent from our collection — lavender, eucalyptus, and citrus. Let the perfect aroma elevate your massage experience.",
        image: "/img/image-1-a9594c.png",
        wrapperClass: "div-block-23",
      },
      {
        title: "professional masseuse",
        description:
          "Experienced and certified masseuses dedicated to delivering expert care and tailored treatments for your ultimate relaxation.",
        image: "/img/image-13-a959a6.png",
        wrapperClass: "div-block-24",
      },
      {
        title: "private room",
        description:
          "Our massage parlor provides fully private rooms to ensure your comfort and privacy. Single and couple rooms are available for your choosing.",
        image: "/img/image-3-a95941.png",
        wrapperClass: "div-block-25",
      },
    ],
  },
  face: {
    key: "face",
    slug: "face-massage",
    targetId: "face__programme__target",
    wrapperClass: "face__program",
    heading: "FACE massage",
    heroImage: "/img/group-232-a95982.png",
    heroImageClass: "image-9 face",
    ctaWrapperClass: "div-block-51",
    packages: [
      {
        title: "Face Exercise - Glowing Skin",
        pills: [{ label: "60 min. | 1,490 THB", pricingClass: "program--pricing-1" }],
        subtitle: "(Bioderma, Clarins, Elixir, Anessa Product)",
        columns: [
          {
            items: [
              "Water Cleansing",
              "Scrub",
              "European face massage",
              "Mask",
              "Mini Massage ( Shoulder&Neck )",
              "Moisturizer Cryo Face Massage",
              "Apply sunscreen",
            ],
          },
        ],
      },
      {
        title: "Face Exercise - Lifting",
        pills: [{ label: "75 min. | 1,990 THB", pricingClass: "program--pricing-3" }],
        columns: [
          {
            subheading: "(Bioderma, Clarins, Elixir, Esthemax, Anessa Product)",
            items: [
              "Water Cleansing",
              "Scrub",
              "European face massage",
              "Guasha Face Massage",
              "Lifting Face Massage",
            ],
          },
          {
            subheading: "\u200D",
            items: [
              "Mask",
              "Mini Massage ( Shoulder & Neck )",
              "Moisturizer Cryo Face Massage",
              "Apply sunscreen",
            ],
          },
        ],
      },
      {
        title: "Face Exercise Combo",
        pills: [{ label: "120 min. | 1,990 THB", pricingClass: "program--pricing-2" }],
        isComboLayout: true,
        columns: [
          {
            headingBold: "Face Exercise ",
            heading: "- Glowing Skin",
            subheading: "( Bioderma, Clarins, Elixir, Anessa Product )",
            items: [
              "Water Cleansing",
              "Scrub",
              "European face massage",
              "Mask",
              "Mini Massage (Shoulder&Neck)",
              "Moisturizer Cryo Face Massage",
              "Apply sunscreen",
            ],
          },
          {
            headingBold: "Kalm Mind - Treatment",
            items: [
              "Shoulder & Neck Massage",
              "Hot-Oil Ayurveda Head Massage",
              "Guasha Head Massage",
              "Head Massage ( During Shampoo Wash, Shiseido Product )",
              "Hair Conditioner ( Shiseido Product )",
              "Hair Treatment ( Shiseido Product )",
              "Waterfall Ring Spa",
              "Blow Dry Hair ( Dyson Airwrap )",
            ],
          },
        ],
      },
    ],
    benefits: [
      {
        heading: "improves circulation",
        description:
          "Face massage improves circulation by stimulating blood flow to the skin, delivering oxygen and nutrients that promote a healthy, radiant complexion. The gentle pressure help enhance microcirculation, which can reduce puffiness and brighten dull skin. This boost in circulation revitalizes the skin, leaving it looking refreshed and rejuvenated.",
        image: "/img/image-17-a959b0.png",
      },
      {
        heading: "Relieves Tension",
        description:
          "Face massage relieves tension by relaxing the muscles in the face, jaw, and forehead, where stress and strain often accumulate. The gentle pressure and soothing motions help release tightness, reduce discomfort, and prevent issues like tension headaches or jaw clenching.",
        image: "/img/image-18-a959a2.png",
        slideClass: "popup__content--3",
      },
      {
        heading: "boosts lymphatic drainage",
        description:
          "Face massage boosts lymphatic drainage by stimulating the lymphatic system, which helps remove toxins, waste, and excess fluids from the facial tissues. Gentle, upward strokes encourage the flow of lymph, reducing puffiness, swelling, and bloating in the face. This process promotes a clearer, more toned complexion.",
        image: "/img/image-19-a95985.png",
        slideClass: "popup__content--4",
      },
    ],
    experiences: [
      {
        title: "gentle touch",
        description:
          "Our expert therapists use specialized tools and techniques to relax facial muscles, improve circulation, and enhance your skin’s natural glow.",
        image: "/img/image-14-a959a8.png",
        wrapperClass: "div-block-23",
      },
      {
        title: "high quality skin care",
        description:
          "Glow from the inside out with our skincare. We provide you with the finest quality products to cleanse, hydrate, and revitalize your skin.",
        image: "/img/image-15-a959ad.png",
        wrapperClass: "div-block-24",
      },
      {
        title: "Hygienic \u00A0Treatments",
        description:
          "We use sanitized tools, single-use applicators, and non-comedogenic products to ensure your skin stays free from irritation or breakouts.",
        image: "/img/image-16-a959a7.png",
        wrapperClass: "div-block-25",
      },
    ],
  },
};

export const RESULTS_BENEFITS: ResultBenefitItem[] = [
  {
    id: "face",
    itemClass: "face__massage",
    heading: "face massage benefits",
    description:
      "Face massages offer a variety of benefits for both the skin and overall well-being. Not only does it enhances skin health & texture, it also relieves stress and tension, boosts skin absorption, reduces puffiness and dark circles, natural sculpting and firming.",
    mobileParagraphClass: "paragraph-13",
  },
  {
    id: "body",
    itemClass: "body__massage",
    serviceItemExtraClass: "service__item--2",
    heading: "Body massage benefits",
    description:
      "Relieve muscle tension, improve blood circulation, and promote relaxation by reducing stress hormones such as cortisol. Regular massages can also enhance flexibility, provide a sense of calm and rejuvenation support immune function, and alleviate chronic pain.",
  },
  {
    id: "head",
    itemClass: "head__massage",
    heading: "Head massage benefits",
    description:
      "Head massages help relieve tension headaches, reduce stress, and improve blood circulation to the scalp, which promotes hair growth. Additionally, head massages relax the nervous system, enhance focus, and encourage better sleep, making it a rejuvenating practice.",
  },
];

export const TESTIMONIALS_PRIMARY: TestimonialItem[] = [
  {
    author: "duanghatai v",
    quote:
      "The massage was very comfortable. The service was good. The auntie was very polite. Use good products",
    itemClass: "testimonial--item",
    paragraphClass: "paragraph-21",
  },
  {
    author: "andrea pinti",
    quote:
      "Great head massage, super relaxing, even better than normal massage! Totally recommended, will definitely be back :)",
    itemClass: "testimonial--item item--3",
    paragraphClass: "paragraph-21 item--3",
  },
  {
    author: "mahe combe",
    quote: "An incredible moment of relaxation",
    itemClass: "testimonial--item item--4",
    paragraphClass: "paragraph-21 item--4",
  },
  {
    author: "peckhan tan",
    quote:
      "I received the kalm mind (full service) 90 minutes treatment and it was JUST what I needed after my travels. It’s so wonderfully relaxing, I wish it wouldn’t end. The service was very professional and attentive. I would highly recommend!",
    itemClass: "testimonial--item item--2",
    paragraphClass: "paragraph-21",
  },
  {
    author: "nicky kung",
    quote:
      "Very good service. Super comfortable and reasonable price. The location is super convenient too.",
    itemClass: "testimonial--item item--5",
    paragraphClass: "paragraph-21 item--4",
  },
  {
    author: "Madeleine Segieth",
    quote:
      "It was an amazing experience. Lovely team. We would ever book this Treatment again when we are in Bangkok.",
    itemClass: "testimonial--item item--6",
    paragraphClass: "paragraph-21 item--6",
  },
  {
    author: "Suthasinee Sivara",
    quote: "The service is great and very professional. Highly recommended.",
    itemClass: "testimonial--item item--8",
    paragraphClass: "paragraph-21 item--8",
  },
  {
    author: "째용스",
    quote:
      "It was such a good&relaxing experience. All the service was nice. I would definately come back next time :)",
    itemClass: "testimonial--item item--7",
    paragraphClass: "paragraph-21 item--4",
  },
];

export const TESTIMONIALS_SECONDARY: TestimonialItem[] = TESTIMONIALS_PRIMARY.filter(
  (t) => t.author !== "Suthasinee Sivara"
);

export const GALLERY_ITEMS = [
  "item-1",
  "item-2",
  "item-3",
  "item-5",
  "item-6",
  "item-4",
  "item-7",
  "item-4",
  "item-7",
];

export const BOOKING_TREATMENTS = [
  "Kalm Mind",
  "Kalm Mind Full Service",
  "Kalm Mind Treatment",
  "Office Syndrome Mini",
  "Office Syndrome Full Service",
  "Full Body",
  "Face Exercise Glowing Skin",
  "Face Exercise Lifting",
  "Face Exercise Combo",
];

export const BOOKING_TIME_SLOTS = [
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 AM",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
  "08:00 PM",
];

export const BOOKING_CONTACT_METHODS = [
  "Phone Call",
  "Email",
  "Line",
  "WhatsApp",
  "WeChat",
  "Facebook Messenger",
  "Others",
];

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    numberTitle: "01. Information We Collect",
    intro: "We may collect the following types of personal information:",
    bullets: [
      "Personal Identification Information: Name, email address, phone number, and date of birth.",
      "Booking Information: Services you book, appointment details, and payment information.",
      "Health and Preference Information: Any preferences or health-related details shared for the purpose of providing appropriate services (e.g., allergies or special treatment needs).",
      "Usage Data: Information about how you interact with our website, such as IP address, browser type, and website usage patterns.",
      "Payment Information: Credit card information or other payment methods for booking services.",
    ],
  },
  {
    numberTitle: "02. How We Use Your Information",
    intro: "We use the information we collect for the following purposes:",
    bullets: [
      "To provide our services (e.g., massage and salon treatments).",
      "To process bookings and payments.",
      "To send appointment confirmations, reminders, and promotional offers.",
      "To personalize your experience and cater to your specific needs and preferences.",
      "To improve our website, services, and customer experience.",
      "To comply with legal obligations and enforce our terms and conditions.",
    ],
  },
  {
    numberTitle: "03. Sharing Your Information",
    intro:
      "We do not sell, rent, or trade your personal information to third parties. However, we may share your information in the following situations:",
    bullets: [
      "Service Providers: We may share your information with third-party service providers (e.g., payment processors) to facilitate our services.",
      "Legal Requirements: We may disclose your information if required to do so by law or in response to legal requests by authorities.",
      "•\tBusiness Transfers: In the event of a merger, acquisition, or sale of Kalm Moments, your information may be transferred as part of that transaction.",
    ],
  },
  {
    numberTitle: "04. Data Security",
    intro:
      "We take the security of your personal information seriously. We use industry-standard security measures, such as encryption and secure servers, to protect your data from unauthorized access, alteration, disclosure, or destruction. However, no method of electronic transmission or storage is 100% secure, and we cannot guarantee absolute security.\nTo exercise any of these rights, please contact us using the information below.",
  },
  {
    numberTitle: "05. Retention of Data",
    intro:
      "We will retain your personal information for as long as necessary to fulfill the purposes for which it was collected, as outlined in this Privacy Policy, or as required by law.",
  },
  {
    numberTitle: "06. Changes to This Privacy Policy",
    intro:
      "We may update this Privacy Policy from time to time. Any changes will be posted on this page, and the effective date will be updated accordingly. Please review this Privacy Policy periodically for any updates.",
  },
];

export const TERMS_CONDITIONS_SECTIONS: LegalSection[] = [
  {
    numberTitle: "01. General Information",
    intro:
      'Kalm Moments ("we," "our," or "us") provides massage, beauty, and wellness services at our salon located in Thailand. Our website allows you to view services, make bookings, and access other information. By using our website or services, you accept and agree to abide by these Terms.',
  },
  {
    numberTitle: "02. Booking and Payment",
    bullets: [
      "Booking: To book a service, you may use our online booking system, contact us directly via phone or email, or visit our salon in person. All bookings are subject to availability.",
      "Payment: Payment for services is due at the time of booking or upon completion of the service, depending on the payment method chosen. We accept payments via credit/debit cards, online payment systems, and cash.",
      "Cancellations and Refunds: If you need to cancel or reschedule your appointment, please provide at least [Insert Number of Hours/Days] notice. Cancellations made with less notice may be subject to a cancellation fee. Refunds will be provided at our discretion in the event of booking issues, but we reserve the right to refuse refunds under certain circumstances.",
    ],
  },
  {
    numberTitle: "03. Health and Safety",
    bullets: [
      "Health Conditions: You are responsible for informing us of any medical conditions or allergies that may affect your treatment. Our therapists may refuse service if they believe it may harm your health or well-being.",
      "Pregnancy and Special Conditions: If you are pregnant or have any specific health concerns, please consult with your doctor before booking a service. Some treatments may not be suitable for pregnant individuals or those with certain medical conditions.",
      "Age Restrictions: Certain treatments or services may have age restrictions, which will be communicated to you upon booking.",
    ],
  },
  {
    numberTitle: "04. Privacy and Personal Data",
    hasPrivacyTrigger: true,
  },
  {
    numberTitle: "05. Changes to Terms and Conditions",
    intro:
      "We reserve the right to update or modify these Terms at any time. Any changes will be posted on this page with the updated effective date. We recommend that you periodically review these Terms to stay informed about any changes.",
  },
  {
    numberTitle: "06. Termination",
    intro:
      "We may suspend or terminate your access to our website or services at our discretion if you violate these Terms or engage in any activity that is harmful to us or our clients. Upon termination, all provisions of these Terms that should survive (such as indemnification and limitations of liability) will remain in effect.",
  },
];

export const CONTACT_INFO = {
  hours: "Opening Hours 10.00 AM - 08.00 PM",
  email: "kalm.moments@gmail.com",
  address: "Sathorn Soi 11 (BTS. Saint Louis)",
  phoneDisplay: "+66 99 473 8584",
  phoneHref: "tel:+66994738584",
  lineId: "@165bhbmj",
  social: {
    tiktok: "https://www.tiktok.com/@kalm.moments",
    facebook:
      "https://www.facebook.com/people/Kalm-Moments-Sleep-Salon-Massage/61564133863380/?_rdr",
    instagram: "https://www.instagram.com/kalmmoments.sleepsalon/",
  },
  googleMapsEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3875.9768265892317!2d100.52374767605633!3d13.719852786668639!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30e299643517dab7%3A0x9fa46740b68d19e3!2sKalm%20Moments%20Sleep%20Salon%20%26%20Massage!5e0!3m2!1sen!2sid!4v1736401895318!5m2!1sen!2sid",
};
