export const SITE_DOMAIN = "TuLupa.top";
export const SITE_NAME = "TuLupa.top";
export const SITE_URL = "https://tulupa.top";
export const SITE_TAGLINE =
  "Guía Especializada en Lupas, Óptica de Precisión y Microscopios Digitales";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  city: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
  officialSite: "https://charlielingan.com",
  projects: ["You Minox", "Venzzio", "Proflimsa"],
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  accent: string;
  highlights: string[];
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "microscopios-digitales-pantalla",
    name: "Microscopios Digitales con Pantalla LCD y HDMI",
    shortName: "Digitales LCD/HDMI",
    badge: "Taller y Microsoldadura",
    description:
      "Análisis técnicos y rankings de microscopios digitales con pantalla integrada de 4.3 a 10.1 pulgadas, salida HDMI 4K y distancia de trabajo real para microsoldadura SMD, placas PCB y numismática.",
    seoTitle: "Microscopios Digitales con Pantalla LCD y HDMI: Comparativas",
    seoDescription:
      "Compara microscopios digitales con pantalla LCD y HDMI de TOMLOV, Andonstar y Elikliv para microsoldadura electrónica, reparación PCB y monedas completas.",
    accent: "#0a2a9c",
    highlights: [
      "Distancia de trabajo real (WD) para cautín y aire caliente",
      "Pantallas IPS de 7\" a 10.1\" y salida HDMI sin latencia",
      "Comparativas de TOMLOV, Andonstar, Elikliv y SKYBASIC",
    ],
  },
  {
    id: "microscopios-usb-wifi-portatiles",
    name: "Microscopios Digitales USB, WiFi y para Móvil",
    shortName: "USB y WiFi Portátiles",
    badge: "PC, Mac y Smartphone",
    description:
      "Sondas ópticas USB-C y microscopios inalámbricos WiFi compatibles con Windows, macOS, iOS y Android para inspección portátil, electrónica ligera, textiles, botánica y dermatología doméstica.",
    seoTitle: "Microscopios Digitales USB y WiFi para PC y Móvil: Guía",
    seoDescription:
      "Guía experta de microscopios USB y WiFi portátiles de Plugable, Dino-Lite, Celestron, Carson, Jiusion y Apexel para ordenador y smartphone.",
    accent: "#c8101a",
    highlights: [
      "Aumento óptico real frente al zoom digital interpolado",
      "Compatibilidad UVC Plug & Play en Windows, Mac y Android",
      "Modelos de Plugable, Dino-Lite, Carson, Celestron y Jiusion",
    ],
  },
  {
    id: "microscopios-opticos-estereoscopicos",
    name: "Microscopios Escolares, Biológicos y Estereoscópicos",
    shortName: "Escolares y Estéreo 3D",
    badge: "STEM, Biología y 3D",
    description:
      "Microscopios compuestos ópticos para estudiantes y biología celular junto con estereomicroscopios binoculares y trinoculares con visión tridimensional real para minerales, insectos y microsoldadura avanzada.",
    seoTitle: "Microscopios Escolares, Biológicos y Estereoscópicos 3D",
    seoDescription:
      "Análisis y comparativas de microscopios ópticos escolares y estereomicroscopios binoculares AmScope, Swift, Bresser, National Geographic y Celestron.",
    accent: "#165c3b",
    highlights: [
      "Diferencia real entre microscopio compuesto y estereoscópico 3D",
      "Óptica de cristal acromático, condensador Abbe y luz dual",
      "Equipos de AmScope, Swift, Bresser, Celestron y Carson",
    ],
  },
  {
    id: "lupas-joyero-relojero-coleccionismo",
    name: "Lupas de Joyero, Relojero, Numismática y Filatelia",
    shortName: "Joyero y Coleccionismo",
    badge: "Triplet 10x, UV y Relojería",
    description:
      "Lupas plegables Triplet acromáticas y aplanáticas de estándar gemológico 10x, lupas 30x/40x con LED + UV 365 nm, lupas oculares de relojero y cuentahílos métricos de precisión.",
    seoTitle: "Lupas de Joyero, Relojero, Numismática y Filatelia: Guía",
    seoDescription:
      "Descubre las mejores lupas Triplet 10x, lupas de relojero Bergeon, cuentahílos y lupas UV para monedas y gemas de BelOMO, Bausch & Lomb, Eschenbach y Carson.",
    accent: "#7a4a00",
    highlights: [
      "Óptica Triplet acromática y aplanática sin aberración de color",
      "Iluminación LED blanca + ultravioleta para billetes y gemas",
      "Referentes: BelOMO, Bausch & Lomb, Eschenbach, Bergeon y Peak",
    ],
  },
  {
    id: "lupas-diadema-viseras-manos-libres",
    name: "Lupas de Diadema, Viseras Ópticas y Manos Libres",
    shortName: "Diadema y Viseras",
    badge: "Ergonomía Manos Libres",
    description:
      "Viseras con placas de cristal óptico prismático, diademas recargables con lentes intercambiables LED y gafas lupa galileanas para joyería, modelismo, relojería, odontología y electrónica.",
    seoTitle: "Lupas de Diadema, Viseras Ópticas y Gafas Lupa Manos Libres",
    seoDescription:
      "Compara lupas de cabeza y gafas lupa manos libres de Donegan OptiVISOR, Eschenbach maxDETAIL, Carson MagniVisor y YOCTOSUN en Amazon.",
    accent: "#9b2226",
    highlights: [
      "Cristal óptico prismático (OptiVISOR) vs lentes acrílicas ligeras",
      "Selección de dioptrías (DA-3 a DA-10) según distancia de trabajo",
      "Uso compatible sobre gafas graduadas sin fatiga cervical",
    ],
  },
  {
    id: "lamparas-lupa-mesa-soldadura",
    name: "Lámparas Lupa de Mesa, Flexos y Terceras Manos",
    shortName: "Lámparas Lupa y Mesa",
    badge: "Banco de Trabajo y Estética",
    description:
      "Lámparas lupa articuladas con mordaza o pie rodante de 3 a 8 dioptrías y estaciones de tercera mano con brazos magnéticos para costura, pintura de miniaturas, estética y soldadura.",
    seoTitle: "Lámparas Lupa de Mesa con Luz LED y Terceras Manos: Guía",
    seoDescription:
      "Análisis de lámparas lupa de escritorio y estaciones con pinzas de Neatfi, Brightech, Daylight, Eschenbach, Newacalox y KOTTO.",
    accent: "#3d405b",
    highlights: [
      "Lentes de cristal real de 5\" a 7\" con alto CRI y cero parpadeo",
      "Temperatura de color regulable (3000K–6500K) y brazos estables",
      "Neatfi, Brightech, Daylight, Newacalox, KOTTO y Eschenbach",
    ],
  },
  {
    id: "lupas-lectura-mano-baja-vision",
    name: "Lupas de Mano con Luz, Lectura y Baja Visión",
    shortName: "Lectura y Baja Visión",
    badge: "Mayores, DMAE y LCD",
    description:
      "Lupas asféricas de mano con LED de bajo consumo, lupas de página completa antirreflejos y lupas electrónicas digitales portátiles con modos de alto contraste para lectura cómoda y baja visión.",
    seoTitle: "Lupas con Luz para Leer y Lupas Electrónicas de Baja Visión",
    seoDescription:
      "Guía de lupas de lectura para mayores, degeneración macular (DMAE) y lupas electrónicas de Eschenbach, MagniPros, Carson, Fancii y HumanWare.",
    accent: "#005f73",
    highlights: [
      "Lentes asféricas PXM y Fresnel de página completa sin distorsión",
      "Lupas electrónicas LCD 4x–32x con modos de alto contraste",
      "Eschenbach Mobilux/Smartlux, MagniPros, Carson y HumanWare",
    ],
  },
  {
    id: "accesorios-iluminacion-muestras",
    name: "Accesorios Ópticos, Iluminación Polarizada y Muestras",
    shortName: "Accesorios e Iluminación",
    badge: "Anillos LED, Barlow y Kits",
    description:
      "Anillos de luz LED con filtro polarizador antirreflejos, lentes auxiliares Barlow 0.5x/0.7x, soportes articulados Boom, cámaras oculares USB, micrómetros de calibración y kits de muestras biológicas.",
    seoTitle: "Accesorios para Microscopios: Anillos LED, Barlow y Muestras",
    seoDescription:
      "Mejora tu microscopio o lupa con anillos LED polarizados, lentes Barlow WD165, brazos Boom, portaobjetos, micrómetros y kits de limpieza Zeiss y AmScope.",
    accent: "#5f0f40",
    highlights: [
      "Filtros polarizadores cruzados para eliminar reflejos en estaño y gemas",
      "Lentes Barlow 0.5x y 0.7x para duplicar la distancia de trabajo",
      "AmScope, TOMLOV, National Geographic, Kaisi y kits Zeiss",
    ],
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
