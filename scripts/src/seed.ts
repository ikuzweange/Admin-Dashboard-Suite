/**
 * Database seeder for Camellia Restaurant.
 * Run with: pnpm --filter @workspace/scripts run seed
 */
import { db } from "@workspace/db";
import { adminsTable, categoriesTable, menuItemsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

// Pre-computed bcrypt hash for "camellia2024" (12 rounds)
// Generated with: bcrypt.hash('camellia2024', 12)
// To regenerate: node -e "const b=require('bcryptjs');b.hash('camellia2024',12).then(console.log)"
const ADMIN_HASH = "$2a$12$rW2JvbHPJb8/VhJE6oJsOuF6HZ/IbJTnM2x5YO0JJmKtRd3B5EFkW";

async function seed() {
  console.log("Seeding database...");

  // Admin user — hash generated for 'camellia2024'
  // We'll generate it at runtime using the hash from api-server's bcryptjs
  const { default: bcrypt } = await import("../../artifacts/api-server/node_modules/bcryptjs/umd/index.js");
  const hash = await bcrypt.hash("camellia2024", 12);

  await db
    .insert(adminsTable)
    .values({ username: "admin", passwordHash: hash })
    .onConflictDoNothing();
  console.log("✓ Admin user seeded (username: admin, password: camellia2024)");

  // Categories
  const categoryData = [
    { name: "Brewed & Special", description: "Our signature hot coffee selection", sortOrder: 1 },
    { name: "Iced Frappes", description: "Refreshing iced coffee drinks", sortOrder: 2 },
    { name: "Teas", description: "A curated selection of teas", sortOrder: 3 },
    { name: "Executive", description: "Premium breakfast packages", sortOrder: 4 },
    { name: "Business", description: "Hearty omelette breakfasts", sortOrder: 5 },
    { name: "Snacks & Desserts", description: "Light bites and sweet treats", sortOrder: 6 },
    { name: "Pastry", description: "Freshly baked goods", sortOrder: 7 },
    { name: "Ice Cream", description: "Classic ice cream flavours", sortOrder: 8 },
    { name: "Fresh Juices", description: "Cold-pressed and freshly made juices", sortOrder: 9 },
    { name: "Soft Drinks", description: "Water and sodas", sortOrder: 10 },
    { name: "Smoothies", description: "Blended fruit and nutrient-rich smoothies", sortOrder: 11 },
    { name: "Shakes", description: "Classic milk shakes", sortOrder: 12 },
    { name: "Virgin Mojitos", description: "Refreshing non-alcoholic mojitos", sortOrder: 13 },
    { name: "Kingsize Meals", description: "Our generous main course dishes", sortOrder: 14 },
    { name: "Mexican Dishes", description: "Tex-Mex inspired specialties", sortOrder: 15 },
    { name: "Asian Dishes", description: "Asian-inspired curries and rice dishes", sortOrder: 16 },
  ];

  const insertedCategories: Record<string, number> = {};
  for (const cat of categoryData) {
    const existing = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.name, cat.name))
      .limit(1);
    if (existing.length > 0) {
      insertedCategories[cat.name] = existing[0]!.id;
    } else {
      const [inserted] = await db.insert(categoriesTable).values(cat).returning();
      insertedCategories[cat.name] = inserted!.id;
    }
  }
  console.log("✓ Categories seeded:", Object.keys(insertedCategories).length);

  const catId = (name: string): number => {
    const id = insertedCategories[name];
    if (!id) throw new Error(`Category not found: ${name}`);
    return id;
  };

  // Menu items
  const items = [
    // Brewed & Special
    { name: "Espresso", price: "2000", categoryId: catId("Brewed & Special"), description: "Single shot of bold espresso" },
    { name: "Double Espresso", price: "2500", categoryId: catId("Brewed & Special"), description: "Double shot of bold espresso" },
    { name: "Cafe Americano", price: "2500", categoryId: catId("Brewed & Special"), description: "Espresso with hot water" },
    { name: "Cappuccino", price: "3000", categoryId: catId("Brewed & Special"), description: "Espresso with steamed milk foam" },
    { name: "Cafe Latte", price: "3000", categoryId: catId("Brewed & Special"), description: "Espresso with steamed milk" },
    { name: "Cafe Mocha", price: "3500", categoryId: catId("Brewed & Special"), description: "Espresso with chocolate and steamed milk" },
    { name: "Macchiato", price: "2500", categoryId: catId("Brewed & Special"), description: "Espresso with a dash of milk foam" },
    { name: "Flat White", price: "3000", categoryId: catId("Brewed & Special"), description: "Double ristretto with steamed milk" },
    { name: "White Chocolate Mocha", price: "4000", categoryId: catId("Brewed & Special"), description: "White chocolate sauce with espresso and steamed milk" },
    { name: "Caramel Latte", price: "4000", categoryId: catId("Brewed & Special"), description: "Caramel syrup with espresso and steamed milk" },
    { name: "Hazelnut Latte", price: "4000", categoryId: catId("Brewed & Special"), description: "Hazelnut syrup with espresso and steamed milk" },
    { name: "Hot Chocolate", price: "3000", categoryId: catId("Brewed & Special"), description: "Rich creamy hot chocolate" },
    { name: "Spiced Chai Latte", price: "3500", categoryId: catId("Brewed & Special"), description: "Spiced tea with steamed milk" },
    { name: "French Press (1 cup)", price: "3000", categoryId: catId("Brewed & Special"), description: "Single-origin French press coffee" },
    { name: "French Press (2 cups)", price: "5000", categoryId: catId("Brewed & Special"), description: "Single-origin French press coffee" },
    // Iced Frappes
    { name: "Iced Coffee", price: "3000", categoryId: catId("Iced Frappes"), description: "Cold espresso over ice" },
    { name: "Iced Latte", price: "3500", categoryId: catId("Iced Frappes"), description: "Espresso and milk over ice" },
    { name: "Iced Mocha", price: "4000", categoryId: catId("Iced Frappes"), description: "Chocolate espresso over ice" },
    { name: "Vanilla Frappe", price: "4500", categoryId: catId("Iced Frappes"), description: "Blended vanilla coffee frappe" },
    { name: "Caramel Frappe", price: "4500", categoryId: catId("Iced Frappes"), description: "Blended caramel coffee frappe" },
    { name: "Mocha Frappe", price: "4500", categoryId: catId("Iced Frappes"), description: "Blended mocha coffee frappe" },
    { name: "Oreo Frappe", price: "5000", categoryId: catId("Iced Frappes"), description: "Blended Oreo coffee frappe" },
    // Teas
    { name: "English Breakfast Tea", price: "2000", categoryId: catId("Teas"), description: "Classic black tea" },
    { name: "Green Tea", price: "2000", categoryId: catId("Teas"), description: "Light and refreshing green tea" },
    { name: "Masala Chai", price: "2500", categoryId: catId("Teas"), description: "Spiced Indian tea with milk" },
    { name: "Peppermint Tea", price: "2000", categoryId: catId("Teas"), description: "Refreshing herbal peppermint" },
    { name: "Ginger Tea", price: "2000", categoryId: catId("Teas"), description: "Fresh ginger herbal tea" },
    { name: "Hibiscus Tea", price: "2000", categoryId: catId("Teas"), description: "Tangy floral hibiscus tea" },
    { name: "Chamomile Tea", price: "2000", categoryId: catId("Teas"), description: "Calming chamomile herbal tea" },
    // Executive
    { name: "Executive Breakfast A", price: "9500", categoryId: catId("Executive"), description: "2 eggs (any style), 2 sausages, 2 strips bacon, toast, juice & tea/coffee" },
    { name: "Executive Breakfast B", price: "11000", categoryId: catId("Executive"), description: "2 eggs (any style), beef steak, toast, juice & tea/coffee" },
    // Business
    { name: "Plain Omelette", price: "4500", categoryId: catId("Business"), description: "3-egg plain omelette with toast" },
    { name: "Cheese Omelette", price: "5000", categoryId: catId("Business"), description: "3-egg omelette with cheddar cheese and toast" },
    { name: "Ham & Cheese Omelette", price: "6000", categoryId: catId("Business"), description: "3-egg omelette with ham and cheese and toast" },
    { name: "Veggie Omelette", price: "5000", categoryId: catId("Business"), description: "3-egg omelette with mixed vegetables and toast" },
    { name: "Full Omelette", price: "7000", categoryId: catId("Business"), description: "3-egg omelette with sausage, mushroom, tomato, cheese and toast" },
    // Snacks & Desserts
    { name: "Club Sandwich", price: "6000", categoryId: catId("Snacks & Desserts"), description: "Triple-decker chicken club sandwich with fries" },
    { name: "BLT Sandwich", price: "5000", categoryId: catId("Snacks & Desserts"), description: "Bacon, lettuce, tomato on toasted bread" },
    { name: "Chicken Wrap", price: "5500", categoryId: catId("Snacks & Desserts"), description: "Grilled chicken, salad, sauce in a flour tortilla" },
    { name: "French Fries", price: "3000", categoryId: catId("Snacks & Desserts"), description: "Crispy golden fries" },
    { name: "Spring Rolls (4 pcs)", price: "4000", categoryId: catId("Snacks & Desserts"), description: "Vegetable spring rolls with sweet chili dip" },
    { name: "Chicken Wings (6 pcs)", price: "7000", categoryId: catId("Snacks & Desserts"), description: "Grilled or fried chicken wings with sauce" },
    { name: "Chocolate Cake Slice", price: "3500", categoryId: catId("Snacks & Desserts"), description: "Rich chocolate layered cake" },
    { name: "Cheesecake", price: "4000", categoryId: catId("Snacks & Desserts"), description: "New York style cheesecake" },
    { name: "Tiramisu", price: "4500", categoryId: catId("Snacks & Desserts"), description: "Classic Italian coffee dessert" },
    // Pastry
    { name: "Croissant", price: "2500", categoryId: catId("Pastry"), description: "Buttery flaky croissant" },
    { name: "Pain au Chocolat", price: "3000", categoryId: catId("Pastry"), description: "Chocolate-filled pastry" },
    { name: "Blueberry Muffin", price: "2500", categoryId: catId("Pastry"), description: "Fresh baked blueberry muffin" },
    { name: "Cinnamon Roll", price: "2500", categoryId: catId("Pastry"), description: "Warm cinnamon roll with icing" },
    { name: "Banana Bread Slice", price: "2000", categoryId: catId("Pastry"), description: "Moist homemade banana bread" },
    // Ice Cream
    { name: "Vanilla Scoop", price: "2000", categoryId: catId("Ice Cream"), description: "Classic vanilla ice cream" },
    { name: "Chocolate Scoop", price: "2000", categoryId: catId("Ice Cream"), description: "Rich chocolate ice cream" },
    { name: "Strawberry Scoop", price: "2000", categoryId: catId("Ice Cream"), description: "Fresh strawberry ice cream" },
    { name: "Mixed 3 Scoops", price: "5000", categoryId: catId("Ice Cream"), description: "Three scoops of your choice" },
    { name: "Ice Cream Sundae", price: "6000", categoryId: catId("Ice Cream"), description: "Three scoops with toppings, whipped cream, cherry" },
    // Fresh Juices
    { name: "Orange Juice", price: "3000", categoryId: catId("Fresh Juices"), description: "Freshly squeezed orange juice" },
    { name: "Pineapple Juice", price: "3000", categoryId: catId("Fresh Juices"), description: "Freshly pressed pineapple juice" },
    { name: "Watermelon Juice", price: "2500", categoryId: catId("Fresh Juices"), description: "Freshly blended watermelon" },
    { name: "Passion Fruit Juice", price: "3000", categoryId: catId("Fresh Juices"), description: "Fresh passion fruit juice" },
    { name: "Mango Juice", price: "3000", categoryId: catId("Fresh Juices"), description: "Fresh mango juice" },
    { name: "Mixed Fruit Juice", price: "3500", categoryId: catId("Fresh Juices"), description: "Blend of seasonal fruits" },
    { name: "Avocado Juice", price: "3500", categoryId: catId("Fresh Juices"), description: "Creamy fresh avocado juice with milk" },
    // Soft Drinks
    { name: "Still Water (500ml)", price: "1000", categoryId: catId("Soft Drinks"), description: "Still mineral water" },
    { name: "Sparkling Water (500ml)", price: "1500", categoryId: catId("Soft Drinks"), description: "Sparkling mineral water" },
    { name: "Coca-Cola", price: "1500", categoryId: catId("Soft Drinks"), description: "330ml can" },
    { name: "Sprite", price: "1500", categoryId: catId("Soft Drinks"), description: "330ml can" },
    { name: "Fanta Orange", price: "1500", categoryId: catId("Soft Drinks"), description: "330ml can" },
    { name: "Ginger Ale", price: "2000", categoryId: catId("Soft Drinks"), description: "330ml can" },
    { name: "Tonic Water", price: "2000", categoryId: catId("Soft Drinks"), description: "330ml can" },
    // Smoothies
    { name: "Tropical Smoothie", price: "4000", categoryId: catId("Smoothies"), description: "Mango, pineapple, passion fruit" },
    { name: "Berry Smoothie", price: "4000", categoryId: catId("Smoothies"), description: "Mixed berries and banana" },
    { name: "Green Detox Smoothie", price: "4500", categoryId: catId("Smoothies"), description: "Spinach, cucumber, green apple, ginger" },
    { name: "Banana Peanut Butter Smoothie", price: "4500", categoryId: catId("Smoothies"), description: "Banana, peanut butter, milk" },
    { name: "Avocado Smoothie", price: "4500", categoryId: catId("Smoothies"), description: "Fresh avocado, honey, milk" },
    // Shakes
    { name: "Vanilla Milkshake", price: "4500", categoryId: catId("Shakes"), description: "Classic creamy vanilla shake" },
    { name: "Chocolate Milkshake", price: "4500", categoryId: catId("Shakes"), description: "Rich chocolate shake" },
    { name: "Strawberry Milkshake", price: "4500", categoryId: catId("Shakes"), description: "Fresh strawberry shake" },
    { name: "Oreo Milkshake", price: "5000", categoryId: catId("Shakes"), description: "Blended Oreo cookie shake" },
    // Virgin Mojitos
    { name: "Classic Mint Mojito", price: "3500", categoryId: catId("Virgin Mojitos"), description: "Fresh mint, lime, soda" },
    { name: "Strawberry Mojito", price: "4000", categoryId: catId("Virgin Mojitos"), description: "Strawberry, mint, lime, soda" },
    { name: "Watermelon Mojito", price: "4000", categoryId: catId("Virgin Mojitos"), description: "Watermelon, mint, lime, soda" },
    { name: "Passion Fruit Mojito", price: "4000", categoryId: catId("Virgin Mojitos"), description: "Passion fruit, mint, lime, soda" },
    { name: "Mango Mojito", price: "4000", categoryId: catId("Virgin Mojitos"), description: "Mango, mint, lime, soda" },
    { name: "Blueberry Mojito", price: "4000", categoryId: catId("Virgin Mojitos"), description: "Blueberry, mint, lime, soda" },
    // Kingsize Meals
    { name: "Grilled Chicken Platter", price: "9000", categoryId: catId("Kingsize Meals"), description: "Grilled half chicken with fries, coleslaw and sauce" },
    { name: "Beef Steak", price: "14000", categoryId: catId("Kingsize Meals"), description: "200g grilled beef steak with fries and salad" },
    { name: "Fish & Chips", price: "9000", categoryId: catId("Kingsize Meals"), description: "Battered fish fillet with fries and tartar sauce" },
    { name: "Prawn Platter", price: "12000", categoryId: catId("Kingsize Meals"), description: "Grilled prawns with fries and garlic sauce" },
    { name: "Chicken Tikka Masala", price: "10000", categoryId: catId("Kingsize Meals"), description: "Creamy tomato-based chicken curry with naan" },
    { name: "Mixed Grill Platter", price: "16000", categoryId: catId("Kingsize Meals"), description: "Chicken, beef, lamb with fries and salad" },
    { name: "Pasta Carbonara", price: "8000", categoryId: catId("Kingsize Meals"), description: "Spaghetti with creamy carbonara sauce and bacon" },
    { name: "Pasta Bolognese", price: "8000", categoryId: catId("Kingsize Meals"), description: "Spaghetti with rich beef bolognese sauce" },
    { name: "Grilled Salmon", price: "14000", categoryId: catId("Kingsize Meals"), description: "Grilled salmon fillet with vegetables and lemon butter" },
    { name: "Pizza Margherita", price: "9000", categoryId: catId("Kingsize Meals"), description: "Classic tomato, mozzarella, basil pizza" },
    { name: "Chicken Pizza", price: "10000", categoryId: catId("Kingsize Meals"), description: "Grilled chicken, capsicum, onion pizza" },
    // Mexican Dishes
    { name: "Chicken Quesadillas", price: "7000", categoryId: catId("Mexican Dishes"), description: "Grilled flour tortilla with chicken, cheese and salsa" },
    { name: "Beef Tacos (3 pcs)", price: "7500", categoryId: catId("Mexican Dishes"), description: "Corn tortillas with spiced beef, salsa and guacamole" },
    { name: "Chicken Burrito", price: "8000", categoryId: catId("Mexican Dishes"), description: "Large flour tortilla with chicken, rice, beans and cheese" },
    { name: "Beef Nachos", price: "7000", categoryId: catId("Mexican Dishes"), description: "Tortilla chips with beef, cheese sauce, jalapeños and salsa" },
    { name: "Veggie Burrito", price: "7000", categoryId: catId("Mexican Dishes"), description: "Flour tortilla with roasted vegetables, rice and beans" },
    // Asian Dishes
    { name: "Chicken Fried Rice", price: "7000", categoryId: catId("Asian Dishes"), description: "Wok-fried rice with chicken, egg and vegetables" },
    { name: "Beef Fried Rice", price: "7500", categoryId: catId("Asian Dishes"), description: "Wok-fried rice with beef, egg and vegetables" },
    { name: "Prawn Fried Rice", price: "9000", categoryId: catId("Asian Dishes"), description: "Wok-fried rice with prawns, egg and vegetables" },
    { name: "Chicken Curry", price: "8000", categoryId: catId("Asian Dishes"), description: "Aromatic Thai-style chicken curry with jasmine rice" },
    { name: "Beef Teriyaki", price: "10000", categoryId: catId("Asian Dishes"), description: "Grilled beef in teriyaki glaze with steamed rice" },
    { name: "Pad Thai", price: "8500", categoryId: catId("Asian Dishes"), description: "Stir-fried rice noodles with egg, peanuts and lime" },
    { name: "Vegetable Stir Fry", price: "7000", categoryId: catId("Asian Dishes"), description: "Mixed seasonal vegetables in garlic sauce with rice" },
  ];

  let itemsInserted = 0;
  for (const item of items) {
    await db.insert(menuItemsTable).values(item).onConflictDoNothing();
    itemsInserted++;
  }
  console.log("✓ Menu items seeded:", itemsInserted);
  console.log("\n✅ Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
