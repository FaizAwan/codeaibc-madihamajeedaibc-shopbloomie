// ShopBloomie.pk - Product Catalogue
// Single source of truth for all products

const products = [
  // Handmade Keychains
  {
    id: "key-001",
    name: "Crochet Teddy Bear Keychain",
    category: "Handmade Keychains",
    description: "Tiny hand-crocheted teddy bear keychain in soft pastel yarn, perfect for bags and keys.",
    price: 850,
    image: "https://images.unsplash.com/photo-1579697387560-e66a539862e4?w=800&q=80",
    alt: "Hand-crocheted teddy bear keychain on a cream background"
  },
  {
    id: "key-002",
    name: "Heart Resin Keychain",
    category: "Handmade Keychains",
    description: "Hand-poured resin heart keychain with dried rose petals and gold flakes.",
    price: 950,
    image: "https://images.unsplash.com/photo-1610424912744-f62789967b59?w=800&q=80",
    alt: "Resin heart keychain with dried flowers on a blush pink surface"
  },
  {
    id: "key-003",
    name: "Beaded Name Keychain",
    category: "Handmade Keychains",
    description: "Customized beaded keychain with your name in pastel letter beads and smiley charms.",
    price: 750,
    image: "https://images.unsplash.com/photo-1620543356152-9964e1647f7c?w=800&q=80",
    alt: "Beaded name keychain with pastel letter beads on a cream surface"
  },
  {
    id: "key-004",
    name: "Crochet Rose Keychain",
    category: "Handmade Keychains",
    description: "Miniature crochet rose keychain in baby pink yarn with a gold-tone clasp.",
    price: 900,
    image: "https://images.unsplash.com/photo-1587958310511-e83e970e85f7?w=800&q=80",
    alt: "Crochet rose keychain in baby pink on a pastel lavender background"
  },
  {
    id: "key-005",
    name: "Teddy Resin Keychain",
    category: "Handmade Keychains",
    description: "Resin keychain featuring a miniature teddy bear suspended in clear resin with glitter.",
    price: 1050,
    image: "https://images.unsplash.com/photo-1596471396564-e314e6910a0e?w=800&q=80",
    alt: "Teddy bear resin keychain with glitter on a white marble surface"
  },
  {
    id: "key-006",
    name: "Custom Name Resin Keychain",
    category: "Handmade Keychains",
    description: "Personalized resin keychain with your name embedded in pastel resin and gold leaf.",
    price: 1200,
    image: "https://images.unsplash.com/photo-1605922411298-883650543120?w=800&q=80",
    alt: "Custom name resin keychain with gold leaf on a blush pink background"
  },

  // Flower Bouquets
  {
    id: "flower-001",
    name: "Crochet Roses Bouquet",
    category: "Flower Bouquets",
    description: "Everlasting bouquet of hand-crocheted roses in blush and cream, wrapped in aesthetic kraft paper.",
    price: 2500,
    image: "https://images.unsplash.com/photo-1583802871122-73620070133f?w=800&q=80",
    alt: "Crochet roses bouquet in blush and cream wrapped in kraft paper"
  },
  {
    id: "flower-002",
    name: "Crochet Tulips Bouquet",
    category: "Flower Bouquets",
    description: "Aesthetic crochet tulip bouquet in pastel shades with satin ribbon wrapping.",
    price: 2400,
    image: "https://images.unsplash.com/photo-1518908588181-f839b83e759f?w=800&q=80",
    alt: "Crochet tulip bouquet in pastel shades with satin ribbon"
  },
  {
    id: "flower-003",
    name: "Sunflower Bouquet",
    category: "Flower Bouquets",
    description: "Bright sunflower bouquet with eucalyptus fillers, wrapped in pastel lavender paper.",
    price: 2800,
    image: "https://images.unsplash.com/photo-1565905717119-e397c0bb425b?w=800&q=80",
    alt: "Sunflower bouquet with eucalyptus on a lavender background"
  },
  {
    id: "flower-004",
    name: "Aesthetic Mixed Bouquet",
    category: "Flower Bouquets",
    description: "Mixed crochet flower bouquet with roses, tulips and daisies in a gift box.",
    price: 3200,
    image: "https://images.unsplash.com/photo-1590540989674-a00989e13e87?w=800&q=80",
    alt: "Mixed crochet flower bouquet in a pastel gift box"
  },
  {
    id: "flower-005",
    name: "Baby Pink Roses Bouquet",
    category: "Flower Bouquets",
    description: "Delicate baby pink crochet roses bouquet with pearl accents and satin ribbon.",
    price: 2700,
    image: "https://images.unsplash.com/photo-1578888471013-8768003e0b6e?w=800&q=80",
    alt: "Baby pink crochet roses bouquet with pearl accents"
  },
  {
    id: "flower-006",
    name: "Lavender Dream Bouquet",
    category: "Flower Bouquets",
    description: "Pastel lavender and cream crochet flower bouquet in aesthetic packaging.",
    price: 2900,
    image: "https://images.unsplash.com/photo-1604967724191-6191686d1833?w=800&q=80",
    alt: "Lavender and cream crochet flower bouquet in aesthetic packaging"
  },

  // Gift Hampers
  {
    id: "hamper-001",
    name: "Birthday Hamper",
    category: "Gift Hampers",
    description: "Curated birthday hamper with handmade card, chocolates, candle and a cute keychain.",
    price: 3500,
    image: "https://images.unsplash.com/photo-1558107183-096c4b19917d?w=800&q=80",
    alt: "Birthday gift hamper with chocolates and candle on a blush background"
  },
  {
    id: "hamper-002",
    name: "Chocolate Hamper",
    category: "Gift Hampers",
    description: "Premium chocolate hamper with assorted imported chocolates and a handmade rose.",
    price: 3200,
    image: "https://images.unsplash.com/photo-1511437061759-6577389c3215?w=800&q=80",
    alt: "Chocolate hamper with assorted chocolates on a cream background"
  },
  {
    id: "hamper-003",
    name: "Friendship Hamper",
    category: "Gift Hampers",
    description: "Best friend hamper with matching keychains, greeting card and sweet treats.",
    price: 2900,
    image: "https://images.unsplash.com/photo-1544441894-9da6b4213ac2?w=800&q=80",
    alt: "Friendship hamper with matching keychains and greeting card"
  },
  {
    id: "hamper-004",
    name: "Self-Care Hamper",
    category: "Gift Hampers",
    description: "Self-care hamper with scented candle, bath salts, face mask and a chocolate bar.",
    price: 3800,
    image: "https://images.unsplash.com/photo-1597993768349-c051f8246b0e?w=800&q=80",
    alt: "Self-care hamper with candle and bath products on a lavender background"
  },
  {
    id: "hamper-005",
    name: "Luxury Birthday Hamper",
    category: "Gift Hampers",
    description: "Luxury birthday hamper with personalized mug, chocolates, candle and crochet flowers.",
    price: 4500,
    image: "https://images.unsplash.com/photo-1579784933654-270110499700?w=800&q=80",
    alt: "Luxury birthday hamper with personalized mug and crochet flowers"
  },
  {
    id: "hamper-006",
    name: "Mini Self-Care Hamper",
    category: "Gift Hampers",
    description: "Mini self-care hamper with lip balm, hand cream and a mini candle in a gift box.",
    price: 2200,
    image: "https://images.unsplash.com/photo-1600857202591-9515277619f1?w=800&q=80",
    alt: "Mini self-care hamper with lip balm and hand cream in a gift box"
  },

  // Cute Accessories
  {
    id: "accessory-001",
    name: "Pearl Bracelet",
    category: "Cute Accessories",
    description: "Elegant pearl bracelet with pastel beads and a gold-tone heart charm.",
    price: 1100,
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80",
    alt: "Pearl bracelet with pastel beads on a blush pink surface"
  },
  {
    id: "accessory-002",
    name: "Beaded Earrings",
    category: "Cute Accessories",
    description: "Handmade beaded earrings in baby pink and cream with gold hooks.",
    price: 950,
    image: "https://images.unsplash.com/photo-1609364530479-488fa1a443f8?w=800&q=80",
    alt: "Beaded earrings in baby pink and cream on a white background"
  },
  {
    id: "accessory-003",
    name: "Phone Charm",
    category: "Cute Accessories",
    description: "Aesthetic phone charm with beads, pearls and a cute teddy bear pendant.",
    price: 850,
    image: "https://images.unsplash.com/photo-1613532058198-9e8a4463f2f2?w=800&q=80",
    alt: "Phone charm with beads and teddy bear pendant on a cream background"
  },
  {
    id: "accessory-004",
    name: "Bag Charm",
    category: "Cute Accessories",
    description: "Luxury bag charm with faux fur pom-pom and gold-tone hardware.",
    price: 1200,
    image: "https://images.unsplash.com/photo-1584917766475-3135b87b89f2?w=800&q=80",
    alt: "Bag charm with faux fur pom-pom on a blush pink background"
  },
  {
    id: "accessory-005",
    name: "Heart Bracelet",
    category: "Cute Accessories",
    description: "Delicate heart bracelet with pastel enamel beads and an adjustable chain.",
    price: 1050,
    image: "https://images.unsplash.com/photo-1595766817263-8997850883f2?w=800&q=80",
    alt: "Heart bracelet with pastel enamel beads on a lavender background"
  },
  {
    id: "accessory-006",
    name: "Pearl Phone Charm",
    category: "Cute Accessories",
    description: "Classic pearl phone charm with gold-tone beads and a tassel.",
    price: 900,
    image: "https://images.unsplash.com/photo-1556228578-0d85b0e7b4e8?w=800&q=80",
    alt: "Pearl phone charm with gold-tone beads on a cream surface"
  },

  // Personalized Gifts
  {
    id: "personal-001",
    name: "Customized Mug",
    category: "Personalized Gifts",
    description: "Ceramic mug with your name or message printed in elegant pastel lettering.",
    price: 1400,
    image: "https://images.unsplash.com/photo-1514429391208-06217727376b?w=800&q=80",
    alt: "Customized ceramic mug with pastel lettering on a blush background"
  },
  {
    id: "personal-002",
    name: "Photo Frame",
    category: "Personalized Gifts",
    description: "Aesthetic photo frame with pastel ribbon and your choice of engraved message.",
    price: 1600,
    image: "https://images.unsplash.com/photo-1578748479777-3a4f9a330044?w=800&q=80",
    alt: "Photo frame with pastel ribbon on a cream background"
  },
  {
    id: "personal-003",
    name: "Greeting Card Set",
    category: "Personalized Gifts",
    description: "Set of 5 handmade greeting cards with pastel illustrations and envelopes.",
    price: 750,
    image: "https://images.unsplash.com/photo-1580489944761-15a1a96b6b08?w=800&q=80",
    alt: "Handmade greeting cards with pastel illustrations on a lavender background"
  },
  {
    id: "personal-004",
    name: "Memory Box",
    category: "Personalized Gifts",
    description: "Wooden memory box with engraved name and pastel ribbon for keepsakes.",
    price: 2200,
    image: "https://images.unsplash.com/photo-1585797603932-82e064478662?w=800&q=80",
    alt: "Wooden memory box with engraved name on a blush pink background"
  },
  {
    id: "personal-005",
    name: "Custom Photo Mug",
    category: "Personalized Gifts",
    description: "Ceramic mug with your photo printed in high quality, gift boxed.",
    price: 1700,
    image: "https://images.unsplash.com/photo-1559056199-641a0a8b7655?w=800&q=80",
    alt: "Custom photo mug in a gift box on a cream surface"
  },
  {
    id: "personal-006",
    name: "Engraved Photo Frame",
    category: "Personalized Gifts",
    description: "Wooden photo frame with engraved names and date, perfect for anniversaries.",
    price: 1900,
    image: "https://images.unsplash.com/photo-1591666712314-2c44ccc6673f?w=800&q=80",
    alt: "Engraved wooden photo frame on a pastel lavender background"
  },

  // Special Gifts
  {
    id: "special-001",
    name: "Birthday Gift Box",
    category: "Special Gifts",
    description: "Complete birthday gift box with crochet flowers, card, chocolate and a keychain.",
    price: 3800,
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80",
    alt: "Birthday gift box with crochet flowers and chocolate on a blush background"
  },
  {
    id: "special-002",
    name: "Anniversary Gift Set",
    category: "Special Gifts",
    description: "Anniversary gift set with engraved frame, chocolates and a personalized card.",
    price: 4200,
    image: "https://images.unsplash.com/photo-1600585154334-7259d85e968b?w=800&q=80",
    alt: "Anniversary gift set with engraved frame and chocolates on a cream background"
  },
  {
    id: "special-003",
    name: "Valentine's Gift Box",
    category: "Special Gifts",
    description: "Valentine's gift box with red roses, heart chocolates and a love card.",
    price: 3500,
    image: "https://images.unsplash.com/photo-1588247206389-0a1160792b9e?w=800&q=80",
    alt: "Valentine's gift box with roses and heart chocolates on a blush background"
  },
  {
    id: "special-004",
    name: "Graduation Gift Box",
    category: "Special Gifts",
    description: "Graduation gift box with congratulations card, chocolate and a cute keychain.",
    price: 3200,
    image: "https://images.unsplash.com/photo-1574284047724-ae5896933066?w=800&q=80",
    alt: "Graduation gift box with card and chocolate on a lavender background"
  },
  {
    id: "special-005",
    name: "Romantic Anniversary Box",
    category: "Special Gifts",
    description: "Romantic anniversary box with crochet roses, candle and a personalized message card.",
    price: 4500,
    image: "https://images.unsplash.com/photo-1570165741315-5bda13c2c961?w=800&q=80",
    alt: "Romantic anniversary box with crochet roses and candle on a blush background"
  },
  {
    id: "special-006",
    name: "Birthday Surprise Box",
    category: "Special Gifts",
    description: "Birthday surprise box with balloons, card, chocolate and a mini bouquet.",
    price: 3000,
    image: "https://images.unsplash.com/photo-1564636776437-95e36731641c?w=800&q=80",
    alt: "Birthday surprise box with balloons and chocolate on a cream background"
  }
];

const categories = [
  "Handmade Keychains",
  "Flower Bouquets",
  "Gift Hampers",
  "Cute Accessories",
  "Personalized Gifts",
  "Special Gifts"
];

function getProduct(id) {
  return products.find(p => p.id === id);
}

function getProductsByCategory(category) {
  if (category === "All") return products;
  return products.filter(p => p.category === category);
}

function searchProducts(query) {
  const q = query.toLowerCase();
  return products.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  );
}