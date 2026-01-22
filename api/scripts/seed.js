import bcrypt from 'bcryptjs';
import { connectDb } from '../src/db.js';
import { assertEnv } from '../src/config/env.js';
import { logger } from '../src/utils/logger.js';
import { User } from '../src/models/User.js';
import { Category } from '../src/models/Category.js';
import { Product } from '../src/models/Product.js';

async function upsertUser({ email, password, role }) {
  const passwordHash = await bcrypt.hash(password, 10);
  await User.updateOne(
    { email: email.toLowerCase() },
    { $set: { email: email.toLowerCase(), passwordHash, role } },
    { upsert: true }
  );
  logger.info(`User upserted: ${email} (${role})`);
}

async function clearMenu() {
  await Product.deleteMany({});
  await Category.deleteMany({});
  logger.info('Cleared existing categories and products');
}

async function seedMenu(fresh = false) {
  if (fresh) {
    await clearMenu();
  } else {
    const catCount = await Category.countDocuments();
    if (catCount > 0) {
      logger.info('Categories already exist, skipping menu seed (use --fresh to reset)');
      return;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // CATÉGORIES
  // ═══════════════════════════════════════════════════════════════════════════
  const cafes = await Category.create({ name: 'Cafés', sortOrder: 1 });
  const sandwiches = await Category.create({ name: 'Sandwiches', sortOrder: 2 });
  const salades = await Category.create({ name: 'Salades', sortOrder: 3 });
  const boissons = await Category.create({ name: 'Boissons Fraîches', sortOrder: 4 });
  const patisseries = await Category.create({ name: 'Pâtisseries', sortOrder: 5 });

  // ═══════════════════════════════════════════════════════════════════════════
  // CAFÉS - Collection Premium
  // ═══════════════════════════════════════════════════════════════════════════
  await Product.create([
    // --- Espresso & Classiques ---
    {
      name: 'Espresso Single Origin',
      description: 'Shot unique de café éthiopien Yirgacheffe aux notes florales et agrumes. Torréfaction artisanale légère.',
      priceCents: 320,
      categoryId: cafes._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Espresso Double',
      description: 'Double shot intense de notre blend signature. Notes de cacao et noisette grillée.',
      priceCents: 420,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Ristretto',
      description: 'Extraction courte et concentrée. Café colombien aux arômes puissants de caramel brun.',
      priceCents: 350,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Lungo',
      description: 'Espresso allongé pour une expérience plus douce. Notes subtiles de fruits rouges.',
      priceCents: 380,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Americano',
      description: 'Espresso double allongé à l\'eau chaude. Intensité maîtrisée, arômes préservés.',
      priceCents: 420,
      categoryId: cafes._id,
      isAvailable: true
    },

    // --- Lattes & Cappuccinos ---
    {
      name: 'Cappuccino Classique',
      description: 'Espresso, lait micro-moussé et mousse veloutée. Saupoudré de cacao pur.',
      priceCents: 490,
      categoryId: cafes._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Flat White',
      description: 'Double ristretto et micro-mousse de lait soyeuse. L\'équilibre parfait café-lait.',
      priceCents: 520,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Latte Macchiato',
      description: 'Lait chaud micro-moussé tacheté d\'espresso. Douceur et élégance.',
      priceCents: 520,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Café Crème',
      description: 'Espresso allongé avec une touche de crème fraîche fouettée maison.',
      priceCents: 480,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Cortado',
      description: 'Espresso coupé avec une quantité égale de lait chaud. Équilibre hispanique.',
      priceCents: 450,
      categoryId: cafes._id,
      isAvailable: true
    },

    // --- Cafés Signature ---
    {
      name: 'Mocha Premium',
      description: 'Espresso, chocolat Valrhona 70%, lait moussé. Chantilly maison et copeaux de chocolat.',
      priceCents: 620,
      categoryId: cafes._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Caramel Latte',
      description: 'Espresso, caramel beurre salé artisanal, lait moussé. Filet de caramel.',
      priceCents: 590,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Vanilla Bean Latte',
      description: 'Espresso infusé à la vanille bourbon de Madagascar. Lait moussé onctueux.',
      priceCents: 590,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Noisette Pralinée',
      description: 'Espresso, praliné noisette du Piémont, lait moussé. Éclats de noisettes torréfiées.',
      priceCents: 620,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Spiced Chai Latte',
      description: 'Thé noir Assam, mélange d\'épices (cardamome, cannelle, gingembre), lait moussé.',
      priceCents: 550,
      categoryId: cafes._id,
      isAvailable: true
    },

    // --- Cafés Glacés ---
    {
      name: 'Iced Americano',
      description: 'Espresso double sur glace, allongé à l\'eau froide filtrée. Rafraîchissant et intense.',
      priceCents: 480,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Cold Brew 12h',
      description: 'Extraction à froid pendant 12 heures. Notes chocolatées, zéro acidité, ultra smooth.',
      priceCents: 550,
      categoryId: cafes._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Iced Latte',
      description: 'Espresso double, lait frais et glaçons. Simple et efficace.',
      priceCents: 520,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Frappé Grec',
      description: 'Café instantané fouetté, eau glacée et mousse crémeuse. Recette athénienne authentique.',
      priceCents: 490,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Affogato',
      description: 'Boule de glace vanille bourbon noyée sous un espresso brûlant. Dessert-café.',
      priceCents: 650,
      categoryId: cafes._id,
      isAvailable: true
    },

    // --- Matcha & Alternatives ---
    {
      name: 'Matcha Latte',
      description: 'Matcha cérémonial Uji, lait moussé. Fouetté traditionnellement au chasen.',
      priceCents: 580,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Golden Latte',
      description: 'Curcuma, gingembre, cannelle, poivre noir et lait d\'avoine moussé. Anti-inflammatoire.',
      priceCents: 550,
      categoryId: cafes._id,
      isAvailable: true
    },
    {
      name: 'Chocolat Chaud Maison',
      description: 'Chocolat Valrhona fondu, lait entier, chantilly maison. Réconfort absolu.',
      priceCents: 520,
      categoryId: cafes._id,
      isAvailable: true
    }
  ]);

  // ═══════════════════════════════════════════════════════════════════════════
  // SANDWICHES - Artisanaux
  // ═══════════════════════════════════════════════════════════════════════════
  await Product.create([
    {
      name: 'Club Sandwich Premium',
      description: 'Pain de mie brioché toasté, poulet fermier rôti, bacon fumé au bois de hêtre, œuf mollet, tomate confite, salade, mayo truffe.',
      priceCents: 1450,
      categoryId: sandwiches._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Croque Monsieur Traditionnel',
      description: 'Pain de campagne, jambon blanc Label Rouge, gruyère AOP fondu, béchamel maison gratinée.',
      priceCents: 1190,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Croque Madame',
      description: 'Notre Croque Monsieur surmonté d\'un œuf fermier parfaitement poché.',
      priceCents: 1350,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Bagel Saumon Gravlax',
      description: 'Bagel maison aux graines, saumon gravlax, cream cheese aux herbes, câpres, oignon rouge, aneth frais.',
      priceCents: 1490,
      categoryId: sandwiches._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Bagel Poulet Avocat',
      description: 'Bagel aux sésames, poulet mariné aux épices douces, avocat frais, roquette, sauce yaourt citron.',
      priceCents: 1390,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Panini Mozzarella',
      description: 'Ciabatta croustillante, mozzarella di bufala, tomates séchées, pesto genovese, basilic frais.',
      priceCents: 1250,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Panini Poulet Pesto',
      description: 'Ciabatta, poulet grillé mariné au citron, pesto rosso, roquette, parmesan.',
      priceCents: 1290,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Focaccia Jambon Cru',
      description: 'Focaccia maison aux olives, jambon San Daniele 18 mois, burrata crémeuse, roquette, huile d\'olive extra vierge.',
      priceCents: 1590,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Wrap César Poulet',
      description: 'Tortilla complète, poulet grillé, salade romaine, parmesan, croûtons, sauce César maison.',
      priceCents: 1190,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Wrap Veggie',
      description: 'Tortilla aux épinards, houmous maison, falafel croustillants, légumes croquants, sauce tahini.',
      priceCents: 1150,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Tartine Avocat Toast',
      description: 'Pain au levain toasté, avocat écrasé au citron vert, œuf poché, graines de sésame, piment d\'Espelette.',
      priceCents: 1190,
      categoryId: sandwiches._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Tartine Chèvre Miel',
      description: 'Pain aux noix toasté, chèvre frais, miel de lavande, noix caramélisées, roquette.',
      priceCents: 1090,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'BLT Gourmet',
      description: 'Pain brioché toasté, bacon croustillant, laitue iceberg, tomate cœur de bœuf, mayo maison au basilic.',
      priceCents: 1250,
      categoryId: sandwiches._id,
      isAvailable: true
    },
    {
      name: 'Grilled Cheese Truffe',
      description: 'Pain de mie artisanal, trio de fromages (comté, gruyère, emmental), huile de truffe noire.',
      priceCents: 1190,
      categoryId: sandwiches._id,
      isAvailable: true
    }
  ]);

  // ═══════════════════════════════════════════════════════════════════════════
  // SALADES - Fraîcheur & Équilibre
  // ═══════════════════════════════════════════════════════════════════════════
  await Product.create([
    {
      name: 'César Classique',
      description: 'Romaine croquante, poulet fermier grillé, parmesan 24 mois, croûtons à l\'ail, sauce César maison aux anchois.',
      priceCents: 1390,
      categoryId: salades._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Salade Niçoise',
      description: 'Thon rouge mi-cuit, haricots verts, pommes de terre, œuf mollet, olives de Nice, anchois, vinaigrette provençale.',
      priceCents: 1490,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Buddha Bowl',
      description: 'Quinoa, pois chiches rôtis, avocat, patate douce, edamames, chou rouge, sauce tahini citron.',
      priceCents: 1450,
      categoryId: salades._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Salade Chèvre Chaud',
      description: 'Mesclun, toasts de chèvre gratinés au miel, noix, pomme Granny Smith, vinaigrette au miel.',
      priceCents: 1350,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Salade Grecque',
      description: 'Tomates, concombre, oignon rouge, poivron, olives Kalamata, feta AOP, origan, huile d\'olive vierge.',
      priceCents: 1250,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Poke Bowl Saumon',
      description: 'Riz vinaigré, saumon frais mariné, avocat, edamames, mangue, algues wakame, sauce ponzu.',
      priceCents: 1590,
      categoryId: salades._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Salade Thaï Bœuf',
      description: 'Bœuf grillé saignant, vermicelles de riz, menthe, coriandre, cacahuètes, sauce nuoc-mâm citronnée.',
      priceCents: 1490,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Salade Italienne',
      description: 'Roquette, jambon de Parme, mozzarella di bufala, tomates cerises, pignons de pin, balsamique de Modène.',
      priceCents: 1450,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Salade Détox',
      description: 'Kale massé au citron, quinoa, grenade, graines de courge, avocat, vinaigrette gingembre-curcuma.',
      priceCents: 1350,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Salade Océane',
      description: 'Crevettes roses, avocat, pamplemousse, fenouil, aneth, vinaigrette agrumes.',
      priceCents: 1550,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Salade Poulet Thaï',
      description: 'Poulet grillé mariné citronnelle, chou, carottes, menthe, cacahuètes, sauce satay.',
      priceCents: 1390,
      categoryId: salades._id,
      isAvailable: true
    },
    {
      name: 'Taboulé Libanais',
      description: 'Boulgour fin, persil plat abondant, menthe, tomates, oignon, jus de citron, huile d\'olive.',
      priceCents: 1090,
      categoryId: salades._id,
      isAvailable: true
    }
  ]);

  // ═══════════════════════════════════════════════════════════════════════════
  // BOISSONS FRAÎCHES
  // ═══════════════════════════════════════════════════════════════════════════
  await Product.create([
    {
      name: 'Jus d\'Orange Pressé',
      description: 'Oranges fraîchement pressées à la commande. Vitamines garanties.',
      priceCents: 490,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Limonade Maison',
      description: 'Citrons frais, eau pétillante, sirop de canne, menthe fraîche.',
      priceCents: 450,
      categoryId: boissons._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Thé Glacé Pêche',
      description: 'Thé noir infusé à froid, pêches fraîches, touche de miel.',
      priceCents: 420,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Smoothie Green Detox',
      description: 'Épinards, banane, mangue, gingembre, lait de coco.',
      priceCents: 590,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Smoothie Fruits Rouges',
      description: 'Fraises, framboises, myrtilles, yaourt grec, miel.',
      priceCents: 590,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Eau Minérale',
      description: 'Evian 50cl.',
      priceCents: 350,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Eau Pétillante',
      description: 'San Pellegrino 50cl.',
      priceCents: 390,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Coca-Cola',
      description: 'Canette 33cl. Classique ou Zéro.',
      priceCents: 390,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Orangina',
      description: 'Bouteille 25cl.',
      priceCents: 390,
      categoryId: boissons._id,
      isAvailable: true
    },
    {
      name: 'Perrier Citron',
      description: 'Bouteille 33cl.',
      priceCents: 420,
      categoryId: boissons._id,
      isAvailable: true
    }
  ]);

  // ═══════════════════════════════════════════════════════════════════════════
  // PÂTISSERIES
  // ═══════════════════════════════════════════════════════════════════════════
  await Product.create([
    {
      name: 'Croissant Pur Beurre',
      description: 'Feuilletage doré, beurre AOP Charentes-Poitou. Croustillant à souhait.',
      priceCents: 290,
      categoryId: patisseries._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Pain au Chocolat',
      description: 'Viennoiserie feuilletée, deux barres de chocolat Valrhona.',
      priceCents: 320,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Croissant aux Amandes',
      description: 'Croissant garni de crème d\'amandes, amandes effilées torréfiées.',
      priceCents: 390,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Pain aux Raisins',
      description: 'Spirale de pâte feuilletée, crème pâtissière, raisins secs macérés au rhum.',
      priceCents: 350,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Muffin Myrtilles',
      description: 'Moelleux aux myrtilles fraîches, streusel croustillant.',
      priceCents: 420,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Muffin Chocolat',
      description: 'Double chocolat : pâte et pépites. Cœur fondant.',
      priceCents: 420,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Cookie Géant',
      description: 'Cookie XXL aux pépites de chocolat noir et fleur de sel.',
      priceCents: 390,
      categoryId: patisseries._id,
      isAvailable: true,
      isPinned: true
    },
    {
      name: 'Brownie Noix de Pécan',
      description: 'Brownie fondant, chocolat intense, noix de pécan caramélisées.',
      priceCents: 450,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Tarte Citron Meringuée',
      description: 'Pâte sablée, crème citron acidulée, meringue italienne torchée.',
      priceCents: 520,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Éclair Café',
      description: 'Pâte à choux, crème pâtissière café, glaçage café.',
      priceCents: 490,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Carrot Cake',
      description: 'Gâteau moelleux aux carottes, noix, épices. Glaçage cream cheese.',
      priceCents: 490,
      categoryId: patisseries._id,
      isAvailable: true
    },
    {
      name: 'Cheesecake New York',
      description: 'Base spéculoos, cream cheese onctueux, coulis fruits rouges.',
      priceCents: 550,
      categoryId: patisseries._id,
      isAvailable: true
    }
  ]);

  logger.info('Menu seeded with premium Smart Café data');
}

async function main() {
  const fresh = process.argv.includes('--fresh');
  
  assertEnv();
  await connectDb();

  await upsertUser({ email: 'manager@demo.com', password: 'manager123', role: 'MANAGER' });
  await upsertUser({ email: 'staff@demo.com', password: 'staff123', role: 'STAFF' });

  await seedMenu(fresh);

  logger.info('Seed done');
  process.exit(0);
}

main().catch((err) => {
  logger.error({ err }, 'Seed failed');
  process.exit(1);
});
