export interface IntelEraProduct {
  id: string;
  name: string;
  tagline: string;
  description: string;
  image?: string;
  url?: string;
  comingSoon?: boolean;
}

export const INTELERA_PRODUCTS: IntelEraProduct[] = [
  {
    id: "pickandtry",
    name: "Pickandtry",
    tagline: "See It Before You Buy",
    description:
      "Virtually try on modern and traditional outfits, compare multiple looks, and find your perfect fit before making a purchase.",
    image: "/products/pickandtry.png",
    url: "https://pickandtry.com/",
  },
  {
    id: "gotoslide",
    name: "GoToSlide",
    tagline: "Stunning Presentations in Minutes",
    description:
      "Transform your ideas into professional presentations with AI-powered slide creation, customizable templates, charts, timelines, and designs. No design skills required.",
    image: "/products/gotoslide.png",
    url: "https://www.gotoslide.com/",
  },
  {
    id: "doctorsvedika",
    name: "Doctors Vedika",
    tagline: "Find India's Top Medical Specialists",
    description:
      "Find and consult India's top medical specialists and hospitals. Explore verified clinical credentials, super-specialty surgical centers, and direct consultations with Hyderabad's most distinguished doctors.",
    image: "/products/doctorsvedika.png",
    url: "https://doctorsvedika.com/",
  },
  {
    id: "more-ai-innovations",
    name: "More AI Innovations",
    tagline: "More Intelligent Solutions Ahead",
    description:
      "Discover more innovative AI-powered products and solutions from IntelEra AI, designed to simplify workflows and transform everyday experiences.",
    url: "https://inteleraai.com/",
    comingSoon: true,
  },
];
