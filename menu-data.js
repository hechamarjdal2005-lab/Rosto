/* ==========================================================================
   ROSTO — Menu data
   Edit names, prices (in DH), images, categories and descriptions here.
   Categories: chicken | shawarma | sides | drinks
   ========================================================================== */

const MENU_ITEMS = [
  /* ---- Roasted Chicken ---- */
  {
    id: "chicken-whole",
    name: "Poulet Rôti Entier",
    price: 95,
    category: "chicken",
    badge: "Best seller",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=900&q=80",
    desc: "Poulet entier mariné 24h, rôti à la flamme. Servi avec sauce à l'ail, sauce épicée et pain chaud.",
  },
  {
    id: "chicken-half",
    name: "Demi Poulet Rôti",
    price: 55,
    category: "chicken",
    badge: "",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=80",
    desc: "Un demi-poulet doré à la broche, juteux à l'intérieur, croustillant à l'extérieur, avec ses sauces.",
  },
  {
    id: "chicken-quarter",
    name: "Quart Poulet Rôti",
    price: 35,
    category: "chicken",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=900&q=80",
    desc: "Le quart de poulet parfait pour une faim rapide. Servi avec pain et sauce au choix.",
  },
  {
    id: "chicken-spicy",
    name: "Poulet Rôti Épicé",
    price: 100,
    category: "chicken",
    badge: "Spicy",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=900&q=80",
    desc: "Poulet entier enrobé d'une laque harissa-miel et rôti lentement. Ça pique, ça fond, ça se partage.",
  },

  /* ---- Shawarma ---- */
  {
    id: "shawarma-chicken",
    name: "Shawarma Poulet",
    price: 35,
    category: "shawarma",
    badge: "Most ordered",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=900&q=80",
    desc: "Poulet mariné à la broche, pickles, sauce à l'ail et pain moelleux. Le classique qui ne déçoit jamais.",
  },
  {
    id: "shawarma-beef",
    name: "Shawarma Viande",
    price: 45,
    category: "shawarma",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=80",
    desc: "Viande marinée tranchée finement, oignons, persil et sauce tahini pour un shawarma bien généreux.",
  },
  {
    id: "shawarma-mixte",
    name: "Shawarma Mixte",
    price: 55,
    category: "shawarma",
    badge: "Loaded",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=80",
    desc: "Poulet + viande dans le même pain, double sauce, salade croquante. Pour ceux qui veulent tout.",
  },
  {
    id: "shawarma-xl",
    name: "Shawarma XL",
    price: 65,
    category: "shawarma",
    badge: "XL",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=900&q=80",
    desc: "Format XXL : double viande, frites à l'intérieur, cheddar fondu et sauces maison. À tomber.",
  },

  /* ---- Sides & Fries ---- */
  {
    id: "fries",
    name: "Frites Maison",
    price: 20,
    category: "sides",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=80",
    desc: "Pommes de terre fraîches coupées à la main, frites deux fois pour un croustillant parfait.",
  },
  {
    id: "cheddar-fries",
    name: "Frites Cheddar",
    price: 30,
    category: "sides",
    badge: "Crowd favorite",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=900&q=80",
    desc: "Frites maison noyées de sauce cheddar chaude, oignons croustillants et une pointe de piment.",
  },
  {
    id: "spicy-potatoes",
    name: "Potatoes Épicées",
    price: 25,
    category: "sides",
    badge: "Spicy",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=900&q=80",
    desc: "Quartiers de pommes de terre croustillants, épices fumées et mayo harissa. Addictif.",
  },
  {
    id: "salad",
    name: "Salade Fraîche",
    price: 25,
    category: "sides",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
    desc: "Salade croquante de saison, tomates, concombres et vinaigrette légère. La pause fraîche.",
  },
  {
    id: "bread-sauces",
    name: "Pain & Sauces",
    price: 10,
    category: "sides",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    desc: "Pain chaud supplémentaire avec sauce à l'ail et sauce épicée maison. Ne laissez rien tomber.",
  },

  /* ---- Drinks ---- */
  {
    id: "cola",
    name: "Coca-Cola 33cl",
    price: 12,
    category: "drinks",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=900&q=80",
    desc: "Bien fraîche, la boisson qui éteint le feu. Bouteille 33cl.",
  },
  {
    id: "fanta",
    name: "Fanta 33cl",
    price: 12,
    category: "drinks",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=900&q=80",
    desc: "L'orange pétillante qui accompagne parfaitement le poulet épicé. Bouteille 33cl.",
  },
  {
    id: "water",
    name: "Eau Minérale 50cl",
    price: 6,
    category: "drinks",
    badge: "",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=900&q=80",
    desc: "Une eau fraîche et simple, toujours la bienvenue. Bouteille 50cl.",
  },
  {
    id: "orange-juice",
    name: "Jus d'Orange Frais",
    price: 18,
    category: "drinks",
    badge: "Fresh",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=80",
    desc: "Oranges pressées minute, sans sucre ajouté. Le soleil dans le verre.",
  },
  {
    id: "milkshake",
    name: "Milkshake Vanille",
    price: 25,
    category: "drinks",
    badge: "New",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=80",
    desc: "Milkshake épais et crémeux à la vanille, pour finir sur une note douce. Paille fournie.",
  },
];

const MENU_CATEGORIES = {
  chicken: "Roasted Chicken",
  shawarma: "Shawarma",
  sides: "Sides & Fries",
  drinks: "Drinks",
};

window.MENU_ITEMS = MENU_ITEMS;
window.MENU_CATEGORIES = MENU_CATEGORIES;
