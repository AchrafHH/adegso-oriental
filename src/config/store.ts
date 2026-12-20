export const storeConfig = {
  name: "ADEGSO ORIENTAL",
  city: "Oujda",
  country: "Maroc",
  currency: "MAD",
  shippingScope: "national",
  guestCheckoutEnabled: true,
  tagline: "Tout l'équipement pour vos projets, votre atelier et votre exploitation agricole.",
  whatsapp: {
    phone: "212616111376",
    displayPhone: "+212616111376",
    url: "https://wa.me/212616111376",
  },
  assets: {
    logo: "/brand/logo.svg",
    logoDark: "/brand/logo-dark.svg",
    mark: "/brand/logo-mark.svg",
    storeImage: "/brand/store-scene.svg",
    poster: "/brand/store-bg.png",
    heroVideo: "/brand/hero.mp4",
  },
} as const;

export const brandIdentities = {
  adegso: {
    id: "adegso",
    name: "ADEGSO",
    primary: "#1F4FA8",
    bright: "#2155C4",
    gray: "#B5B8BC",
    text: "#FFFFFF",
  },
  qawi: {
    id: "qawi",
    name: "QAWI",
    primary: "#F47B20",
    anthracite: "#4A4D4F",
    dark: "#3C3F41",
  },
} as const;
