// Site content. Every factual claim here comes from the previous
// groundedtreeservices.com site (home, privacy policy, terms of service).
// Do not add awards, certifications, statistics or reviews that the company
// has not provided.

export const site = {
  name: "Grounded Tree Service",
  legalName: "Grounded Tree Service LLC",
  url: "https://groundedtreeservices.com",
  phone: "(330) 704-1610",
  phoneHref: "tel:+13307041610",
  email: "clarissa@groundedtreeservices.com",
  jobber: "https://clienthub.getjobber.com/hubs/200d2088-0262-4d37-9be5-b40f9bd0074c/public/requests/1366150/new",
  facebook: "https://www.facebook.com/share/1BXbBTMVCk/",
  googleBusiness: "https://maps.google.com/?cid=8152091108708330886",
  ga4: "G-HZ5PYZN87Q",
  // Optional: set to a form backend URL (e.g. Formspree) to post the contact
  // form directly. When empty, the form opens a pre-filled email instead.
  formEndpoint: "",
  motto: "Rooted in family, grounded in purpose.",
  region: "Stark County, Ohio",
};

// Communities shown on the service-area map. Coordinates are real (lat, lon);
// "featured" marks the towns the company itself advertises.
export const towns = [
  { name: "Massillon", lat: 40.7967, lon: -81.5215, featured: true },
  { name: "Louisville", lat: 40.8373, lon: -81.2593, featured: true },
  { name: "Canal Fulton", lat: 40.8898, lon: -81.5976, featured: true },
  { name: "Canton", lat: 40.7989, lon: -81.3784 },
  { name: "North Canton", lat: 40.8759, lon: -81.4023 },
  { name: "Jackson Township", lat: 40.8445, lon: -81.4935 },
  { name: "Perry Township", lat: 40.7781, lon: -81.4651 },
  { name: "Plain Township", lat: 40.8657, lon: -81.3296 },
  { name: "Hartville", lat: 40.9631, lon: -81.3315 },
  { name: "Uniontown", lat: 40.9706, lon: -81.4082 },
  { name: "Alliance", lat: 40.9153, lon: -81.1059 },
  { name: "Navarre", lat: 40.7245, lon: -81.5221 },
  { name: "Brewster", lat: 40.707, lon: -81.5982 },
  { name: "Beach City", lat: 40.6531, lon: -81.5807 },
  { name: "East Canton", lat: 40.787, lon: -81.2826 },
  { name: "Minerva", lat: 40.7298, lon: -81.1051 },
  { name: "Waynesburg", lat: 40.667, lon: -81.2573 },
];

// The single authentic review published by the company on its previous site.
// Add further genuine reviews here (quote, name/attribution, service).
export const testimonials = [
  {
    quote:
      "Highly recommend Grounded for their professionalism, affordability, and quality work! We recently had a large dead tree removed from close to our house by Grounded Tree Service, and I couldn’t be more impressed with their work.",
    attribution: "Stark County homeowner",
    service: "Tree Removal",
    before: "dead-tree-before",
    after: "dead-tree-after",
  },
];

export const services = [
  {
    slug: "tree-pruning",
    name: "Tree Pruning",
    primary: true,
    image: "canopy-lift",
    alt: "Arborist in an aerial lift pruning the canopy of a large mature tree",
    gallery: ["barn-limbs-before", "barn-limbs-after", "aerial-lift-arrival"],
    seoTitle: "Tree Pruning & Trimming in Stark County, OH",
    seoDescription:
      "Expert tree pruning and trimming in Stark County, Ohio. Dead-wood removal, structural pruning and hazard reduction tailored to your trees. Free estimates.",
    kicker: "Pruning",
    headline: "Pruning that serves the tree first.",
    summary:
      "Expert pruning that promotes healthy growth, prevents hazards and improves the look of your property, tailored to each tree.",
    intro:
      "We provide expert tree pruning that promotes tree health and keeps your home, your investments and your family safe.",
    body: [
      "Regular pruning encourages healthy growth, prevents potential hazards and improves the overall appearance of your property. Whether it’s pruning out dead branches or shaping for better structure, the approach is tailored to each tree and to your property’s specific needs.",
      "Not sure whether your trees need attention? Don’t wait for a safety hazard. A free estimate is the simplest way to find out.",
    ],
    listTitle: "Pruning work includes",
    list: [
      ["Dead-wood removal", "clearing dead and broken limbs before they fall."],
      ["Structural pruning", "shaping for a stronger, better-balanced crown."],
      ["Clearance pruning", "lifting limbs away from roofs, buildings and drives."],
      ["Risk-mitigation trimming", "reducing hazards over homes, barns and play areas."],
    ],
    related: ["tree-removal", "tree-planting", "honeybee-tree-removal"],
    faq: [
      [
        "How do I know if my tree needs pruning?",
        "Dead or broken limbs, branches over your roof or outbuildings, and a crown that’s thinning or unbalanced are all signs. We’ll look and give you an honest recommendation in a free estimate.",
      ],
      [
        "Do you follow industry pruning standards?",
        "Yes. Our work is performed in accordance with recognized industry standards and International Society of Arboriculture (ISA) best practices.",
      ],
    ],
  },
  {
    slug: "tree-removal",
    name: "Tree Removal",
    primary: true,
    image: "climber-spruce-rigging",
    alt: "Arborist roped in to a tall spruce, sectioning it down above a residential back yard",
    gallery: ["rigging-pine-removal", "climber-tall-trunk", "backyard-removal"],
    seoTitle: "Tree Removal in Stark County, OH",
    seoDescription:
      "Safe, precise tree removal across Stark County, Ohio. Technical climbing for tight spaces and careful property protection. Free estimates.",
    kicker: "Removal",
    headline: "Difficult trees, taken down with control.",
    summary:
      "Safe, efficient removal of damaged, diseased or unwanted trees by climbing professionals, with every precaution taken to protect your home and landscape.",
    intro:
      "We provide safe and efficient tree removal designed to protect your property and enhance your landscape, backed by professional expertise and a commitment to eco-friendly practice.",
    body: [
      "Mark is a skilled climber who handles removals and trimming in even the most challenging spaces. When a tree can’t simply be felled, it is climbed and taken down in controlled sections.",
      "Whether the tree is damaged, diseased or simply in the wrong place, the work is handled with precision and care to minimize disruption to your property. Safety is the first priority, and every precaution is taken to protect your home and landscape throughout the job.",
    ],
    listTitle: "What happens to the wood is your choice",
    list: [
      ["Keep it as firewood", "logs can be left on site for you."],
      ["Send it away with us", "we haul everything off and leave the site clean."],
    ],
    related: ["tree-pruning", "tree-planting", "honeybee-tree-removal"],
    faq: [
      [
        "Can you remove a tree that’s close to my house?",
        "Yes. Mark climbs and removes trees in tight, challenging spaces, taking every precaution to protect your home and landscape. The work is planned around what’s beneath the tree.",
      ],
      [
        "What happens to the wood?",
        "You decide. Keep the logs for firewood, or have us haul everything away.",
      ],
    ],
  },
  {
    slug: "tree-planting",
    name: "Professional Tree Planting",
    primary: true,
    image: "balled-trees",
    alt: "Balled-and-burlapped young trees ready for planting",
    gallery: [],
    seoTitle: "Professional Tree Planting in Stark County, OH",
    seoDescription:
      "Professional tree planting in Stark County, Ohio. Species selection for your soil, space, sunlight and drainage, planted properly for a strong start. Free estimates.",
    kicker: "Tree Planting",
    headline: "The right tree, in the right place, the right way.",
    summary:
      "Help choosing the right species for your soil, space and light, planted properly so it thrives for generations.",
    intro:
      "Choosing and planting the right tree is one of the most valuable investments you can make in your landscape. The right tree in the right place provides shade, beauty and environmental benefits for generations, but success depends on much more than digging a hole.",
    body: [
      "We help you select the best species for your property, taking into account soil conditions, available space, sunlight, drainage and long-term growth. Proper planting technique and early care give your tree the strongest start, preventing the common problems that lead to stress or failure later in life.",
      "Whether you’re replacing a tree that was lost, adding shade near your home, or planting to support pollinators and wildlife, we make sure your new tree is positioned to thrive for years to come.",
    ],
    listTitle: "When to call us for tree planting",
    list: [
      ["New home or landscape project", "adding beauty, shade and value."],
      ["Replacing a removed or storm-damaged tree", ""],
      ["Improving energy efficiency", "planting for summer shade or winter wind protection."],
      ["Supporting nature", "adding native trees that help pollinators, birds and wildlife."],
      ["Creating a living legacy", "planting a tree for your children, grandchildren or a special life event."],
    ],
    related: ["tree-removal", "tree-pruning", "honeybee-tree-removal"],
    faq: [
      [
        "How do you choose which tree to plant?",
        "We look at your soil conditions, available space, sunlight, drainage and the tree’s long-term growth, then recommend species suited to that spot.",
      ],
    ],
  },
  {
    slug: "honeybee-tree-removal",
    name: "Honeybee Tree Removal",
    primary: true,
    image: "honeybee-trunk-section",
    alt: "A hollow trunk section containing a honeybee colony, loaded for relocation",
    gallery: ["honeybee-oak-cut", "honeybee-trunk-truck"],
    seoTitle: "Honeybee Tree Removal in Stark County, OH",
    seoDescription:
      "Honeybee tree removal in Stark County, Ohio. When a tree with a hive has to come down, we partner with Mueller Honey Bee to relocate the colony safely.",
    kicker: "Honeybee Tree Removal",
    headline: "The tree comes down. The hive lives on.",
    summary:
      "When a tree with a honeybee colony has to come down, we work with a local beekeeper to move the hive safely, so the bees live on.",
    intro:
      "Honeybees matter to our gardens, our crops and the whole local ecosystem, and a colony living in your tree deserves better than extermination. When a tree with a resident hive has to come down for safety or structural reasons, we team up with our beekeeping partners at Mueller Honey Bee to give the colony a new home.",
    body: [
      "Not sure they’re honeybees? Wasps, hornets and other bees can look surprisingly similar. Mueller Honey Bee has a helpful guide to telling them apart, or give us a call and we’ll help you figure it out.",
    ],
    listTitle: "How the relocation works",
    list: [
      ["Seal the entrance", "so the colony stays safely inside while we work."],
      ["Cut out the hive section", "lowering that piece of trunk carefully, with the hive intact."],
      ["Hand it to the beekeeper", "who moves the colony to its new home."],
    ],
    partner: { name: "Mueller Honey Bee", url: "https://www.muellerhoneybee.org/what-we-do" },
    related: ["tree-removal", "tree-pruning", "tree-planting"],
    faq: [
      [
        "Will the bees be harmed?",
        "No. The whole point is to keep the colony alive. The section of trunk holding the hive comes out intact and goes to Mueller Honey Bee, who relocates it.",
      ],
    ],
  },
];

// Portfolio. Captions describe the work shown and nothing more.
export const work = [
  { img: "canopy-lift", cat: "Pruning", caption: "Canopy pruning from an aerial lift", wide: false, tall: true },
  { pair: ["barn-limbs-before", "barn-limbs-after"], cat: "Pruning", caption: "Large broken limbs removed from over a barn" },
  { img: "rigging-pine-removal", cat: "Removal", caption: "Rigging a pine down in sections", tall: true },
  { img: "honeybee-trunk-section", cat: "Honeybee", caption: "Hive section preserved for relocation", wide: true },
  { img: "climber-tall-trunk", cat: "Removal", caption: "Climbing a tall dead trunk", tall: true },
  { pair: ["dead-tree-before", "dead-tree-after"], cat: "Removal", caption: "Large dead tree removed close to a home" },
  { img: "backyard-removal", cat: "Removal", caption: "Backyard removal, sectioned and cleared", wide: true },
  { img: "climber-spruce", cat: "Removal", caption: "Climbing a mature spruce", tall: true },
  { img: "honeybee-oak-cut", cat: "Honeybee", caption: "Suited up for a honeybee oak", tall: true },
  { img: "aerial-lift-arrival", cat: "Pruning", caption: "Bringing in the lift on tracks", tall: true },
  { img: "climber-spruce-rigging", cat: "Removal", caption: "Sectioning a spruce over a yard", tall: true },
];
