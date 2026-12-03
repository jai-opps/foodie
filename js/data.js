/* ==========================================================
   Foodie — static data (restaurants, menus, categories, coupons)
   Edit this file to change restaurants, dishes, prices, photos or coupons.
   ========================================================== */
(function () {
  'use strict';

  // Unsplash image URL from a photo id
  const U = (id, w = 600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

  // Local last-resort image (used only if every online photo fails)
  const LOCAL_FALLBACK = 'images/food-fallback.jpg';

  /* ---------- Photo library (Unsplash photo ids) ----------
     To change a dish photo: replace the id here, or give the dish its own key. */
  const P = {
    // Biryani & Indian
    biryani1: '1563379091339-03b21ab4a4f8', biryani2: '1589302168068-964664d93dc0', biryani3: '1633945274405-b6c8069047b0',
    curry1: '1585937421612-70a008356fbe', curry2: '1565557623262-b51c2513a641', curry3: '1546833999-b9f581a1996d',
    butterChicken: '1603894584373-5ac82b2ae398', chickenCurry: '1604908176997-125f25cc6f3d', dal: '1574484284002-952d92456975',
    paneer: '1631452180519-c014fe946bc7', paneerTikka: '1567188040759-fb8a883dc6d8', tandoori: '1599487488170-d11ec9c172f0',
    kebab: '1603360946369-dc9bb6258143', samosa: '1601050690597-df0568f70950', naan: '1626777552726-4a6b54c97e46',
    friedChicken: '1626082927389-6cd097cdc6ec', prawn: '1565680018434-b513d5e5fd47', fish: '1519708227418-c8fd9a32b7a2',
    // South Indian
    idli: '1589301760014-d929f3979dbc', dosa: '1630383249896-424e482df921', dosa2: '1668236543090-82eba5ee5976',
    vada: '1626132647523-66f5bf380027', southMeal: '1610192244261-3f33de3f55e4',
    // Pizza & Italian
    pizza1: '1565299624946-b28f40a0ae38', pizza2: '1513104890138-7c749659a591', margherita: '1574071318508-1cdbab80d002',
    pepperoni: '1628840042765-356cda07504e', pizza3: '1594007654729-407eedc4be65', pizza4: '1571407970349-bc81e7e96d47',
    pizza5: '1593560708920-61dd98c46a4e', pizza6: '1604382354936-07c5d9983bd3',
    pasta: '1621996346565-e3dbc646d9a9', pasta2: '1563379926898-05f4575a45d8', alfredo: '1645112411341-6c4fd023714a',
    garlicBread: '1619535860434-ba1d8fa12536',
    // Burgers & sides
    burger1: '1568901346375-23c9450c58cd', burger2: '1550547660-d9450f859349', burger3: '1571091718767-18b5b1457add',
    burger4: '1553979459-d2229ba7433b', burger5: '1586190848861-99aa4a171e90', burger6: '1561758033-d89a9ad46330',
    burger7: '1594212699903-ec8a3eca50f5', fries: '1573080496219-bb080dd4f877', fries2: '1630384060421-cb20d0e0649d',
    wings: '1567620832903-9fc6debc209f', wings2: '1527477396000-e27163b481c2', onionRings: '1639024471283-03518883512d',
    // Chinese & Asian
    noodles: '1585032226651-759b368d7246', noodles2: '1612929633738-8fe44f7ec841', ramen: '1569718212165-3a8278d5f624',
    ramen2: '1557872943-16a5ac26437e', friedRice: '1603133872878-684f208fb84b', friedRice2: '1512058564366-18510be2db19',
    dumplings: '1496116218417-1a781b1c416c', momos: '1563245372-f21724e3856d', momos2: '1625220194771-7ebdea0b70b9',
    chilliChicken: '1525755662778-989d0524087e', springRolls: '1606525437679-037aca74a3e9', soup: '1547592166-23ac45744acd',
    sushi: '1579871494447-9811cf80d66c', sushi2: '1553621042-f6e147245754', sushi3: '1611143669185-af224c5e3252',
    teriyaki: '1598515214211-89d3c73ae83b', bowl: '1546069901-ba9599a7e63c',
    // Desserts
    chocCake: '1578985545062-69928b1d9587', cheesecake: '1567171466295-4afa63d45416', redVelvet: '1586985289688-ca3cf47d3e6e',
    icecream: '1563805042-7684c019e1cb', icecream2: '1497034825429-c343d7c6a68f', sundae: '1488477181946-6428a0291777',
    brownie: '1606313564200-e75d5e30476c', waffle: '1562376552-0d160a2f238d', tiramisu: '1571877227200-a0d98ea607e9',
    lava: '1624353365286-3f8d62daad51', cookie: '1499636136210-6f4ee915583e', donut: '1551024601-bec78aea704b',
    // Drinks
    coffee: '1495474472287-4d71bcdd2085', cappuccino: '1514432324607-a09d9b4aefdd', latte: '1509042239860-f550ce710b93',
    icedCoffee: '1461023058943-07fcbe16d735', icedCoffee2: '1517701604599-bb29b565090c', shake: '1572490122747-3968b75cc699',
    shake2: '1579954115545-a95591f28bfc', smoothie: '1553530666-ba11a7da3888', mojito: '1551538827-9c037cb4f32a',
    icedTea: '1556679343-c7306c1976bc', chai: '1571934811356-5cc061b6821f', juice: '1600271886742-f049cd451bba',
    cola: '1622483767028-3f66f32aef97',
    // Café & misc
    club: '1528735602780-2552fd46c7af', sandwich: '1553909489-cd47e0907980', wrap: '1626700051175-6818013e1d4f',
    salad: '1512621776951-a57141f2eefd', salad2: '1540189549336-e6e99c3679fe', food: '1504674900247-0877df9cc836',
    bowl2: '1546069901-ba9599a7e63c', avoToast: '1541519227354-08fa5d50c44d', acai: '1590301157890-4810ed352733',
    // Mexican, Middle Eastern, Thai
    tacos: '1565299585323-38d6b0865b47', nachos: '1513456852971-30c0b8199d4d', quesadilla: '1618040996337-56904b7850b9',
    shawarma: '1529006557810-274b9b2fc783', hummus: '1577805947697-89e18249d767', falafel: '1593001874117-c99c800e3eb7',
    padThai: '1559314809-0d155014e29e', thaiCurry: '1455619452474-d2be8b1e70cd',
    // More ice cream
    iceCone: '1501443762994-82bd5dace89a', gelato: '1557142046-c704a3adf364',
  };

  // Backup photos per food group (most reliable, widely used images), tried in order if a dish photo fails
  const FB = {
    biryani: ['biryani1', 'curry1'],
    indian: ['curry1', 'curry2'],
    south: ['idli', 'dosa'],
    pizza: ['pizza1', 'pizza2'],
    italian: ['pasta', 'pizza1'],
    burger: ['burger1', 'burger3'],
    sides: ['fries', 'burger1'],
    chinese: ['noodles', 'dumplings'],
    japanese: ['sushi', 'sushi2'],
    dessert: ['chocCake', 'donut'],
    drink: ['coffee', 'shake'],
    cafe: ['club', 'coffee'],
    mexican: ['tacos', 'salad'],
    healthy: ['salad', 'salad2'],
    middleeast: ['salad', 'club'],
  };
  const fbUrls = (group) => (FB[group] || []).map((k) => U(P[k])).concat(U(P.food));

  // Builds a menu. Section: [title, backupGroup, dishes]
  // Dish: [name, price, isVeg (1/0), description, isBestseller (1/0), photoKey]
  function menu(rid, sections) {
    let n = 0;
    return sections.map(([title, group, items]) => ({
      title,
      items: items.map(([name, price, veg, desc, bs, photo]) => {
        if (!P[photo]) console.warn('Missing photo key:', photo, 'for', name);
        return {
          id: `${rid}-${++n}`, name, price, veg: !!veg, desc, bestseller: !!bs,
          img: U(P[photo] || P.food, 400),
          fb: fbUrls(group).map((u) => u.replace('w=600', 'w=400')),
        };
      }),
    }));
  }

  // Restaurant factory: cover photo key + backup group
  function rest(o) {
    return { ...o, img: U(P[o.photo], 800), fb: fbUrls(o.fbGroup).map((u) => u.replace('w=600', 'w=800')) };
  }

  const CATEGORIES = [
    { id: 'all', photo: 'food', name: 'All', emoji: '🍽️' },
    { id: 'biryani', photo: 'biryani1', name: 'Biryani', emoji: '🍛' },
    { id: 'pizza', photo: 'pizza1', name: 'Pizza', emoji: '🍕' },
    { id: 'burgers', photo: 'burger1', name: 'Burgers', emoji: '🍔' },
    { id: 'north-indian', photo: 'curry1', name: 'North Indian', emoji: '🫓' },
    { id: 'south-indian', photo: 'dosa', name: 'South Indian', emoji: '🥞' },
    { id: 'chinese', photo: 'noodles', name: 'Chinese & Asian', emoji: '🥡' },
    { id: 'desserts', photo: 'chocCake', name: 'Desserts', emoji: '🍰' },
    { id: 'beverages', photo: 'shake', name: 'Beverages', emoji: '🥤' },
  ];

  // type: 'percent' (value % off, capped at max), 'flat' (value off), 'delivery' (free delivery)
  // min = minimum ITEM TOTAL required
  CATEGORIES.forEach((c) => { c.img = U(P[c.photo], 200); c.fb = [U(P.food, 200)]; });

  const COUPONS = [
    { code: 'WELCOME50', type: 'percent', value: 50, max: 100, min: 199, title: '50% OFF up to ₹100', desc: 'On orders above ₹199', tone: 'lime' },
    { code: 'FEAST150', type: 'flat', value: 150, min: 499, title: 'Flat ₹150 OFF', desc: 'On orders above ₹499', tone: 'peach' },
    { code: 'TASTY20', type: 'percent', value: 20, max: 80, min: 299, title: '20% OFF up to ₹80', desc: 'On orders above ₹299', tone: 'pink' },
    { code: 'FREEDEL', type: 'delivery', min: 249, title: 'Free delivery', desc: 'On orders above ₹249', tone: 'sky' },
  ];

  const RESTAURANTS = [
    rest({
      id: 'r1', name: "Nawab's Biryani Darbar", photo: 'biryani1', fbGroup: 'biryani',
      gradient: 'linear-gradient(135deg,#ffd9a8,#ff9f6b)',
      cuisines: ['Biryani', 'Mughlai', 'North Indian'], tags: ['biryani', 'north-indian', 'desserts', 'beverages'],
      rating: 4.4, ratingCount: '12k+', time: 35, priceForTwo: 500, distance: 2.1, area: 'Old City Market', offer: '50% OFF up to ₹100', pureVeg: false,
      menu: menu('r1', [
        ['Biryani', 'biryani', [
          ['Chicken Dum Biryani', 289, 0, 'Slow-cooked basmati layered with tender chicken, saffron and fried onions. Served with raita & salan.', 1, 'biryani1'],
          ['Mutton Dum Biryani', 379, 0, 'Succulent mutton pieces dum-cooked with aged basmati and whole spices.', 1, 'biryani2'],
          ['Veg Dum Biryani', 219, 1, 'Seasonal vegetables, mint and saffron rice sealed and slow cooked.', 0, 'biryani3'],
          ['Paneer Tikka Biryani', 259, 1, 'Smoky tandoori paneer cubes folded into fragrant biryani rice.', 0, 'biryani2'],
          ['Egg Biryani', 229, 0, 'Masala-roasted boiled eggs on a bed of spiced biryani rice.', 0, 'biryani1'],
        ]],
        ['Starters', 'indian', [
          ['Chicken 65', 249, 0, 'Crispy, fiery fried chicken tossed with curry leaves and green chilli.', 1, 'friedChicken'],
          ['Paneer Tikka', 229, 1, 'Paneer cubes char-grilled with peppers and onion.', 0, 'paneerTikka'],
          ['Tandoori Chicken (Half)', 299, 0, 'Charred in the tandoor after an overnight yoghurt-spice marinade.', 0, 'tandoori'],
        ]],
        ['Curries & Breads', 'indian', [
          ['Butter Chicken', 319, 0, 'Tandoori chicken simmered in a velvety tomato-butter gravy.', 0, 'butterChicken'],
          ['Dal Makhani', 229, 1, 'Black lentils slow-cooked overnight with butter and cream.', 0, 'dal'],
          ['Butter Naan', 55, 1, 'Soft tandoor-baked naan brushed with butter.', 0, 'naan'],
        ]],
        ['Desserts & Drinks', 'dessert', [
          ['Double ka Meetha', 119, 1, 'Hyderabadi bread pudding with saffron, nuts and rabri.', 0, 'sundae'],
          ['Masala Chaas', 59, 1, 'Spiced buttermilk with roasted cumin and mint.', 0, 'smoothie'],
        ]],
      ]),
    }),
    rest({
      id: 'r2', name: 'Slice Republic', photo: 'pizza2', fbGroup: 'pizza',
      gradient: 'linear-gradient(135deg,#ffe3c2,#ff8a65)',
      cuisines: ['Pizza', 'Italian', 'Fast Food'], tags: ['pizza', 'beverages', 'desserts'],
      rating: 4.3, ratingCount: '8.4k', time: 30, priceForTwo: 600, distance: 3.4, area: 'MG Road', offer: '₹150 OFF above ₹499', pureVeg: false,
      menu: menu('r2', [
        ['Veg Pizzas', 'pizza', [
          ['Margherita', 249, 1, 'San Marzano tomato sauce, fresh mozzarella and basil on a hand-tossed base.', 1, 'margherita'],
          ['Farmhouse', 349, 1, 'Onion, capsicum, tomato, mushroom and sweet corn.', 0, 'pizza3'],
          ['Paneer Tikka Pizza', 379, 1, 'Tandoori paneer, onion and capsicum with a mint mayo drizzle.', 1, 'pizza4'],
          ['Peppy Paneer', 359, 1, 'Paneer, crisp capsicum and red paprika.', 0, 'pizza5'],
        ]],
        ['Non-Veg Pizzas', 'pizza', [
          ['Pepperoni Classic', 449, 0, 'Loaded with chicken pepperoni and extra mozzarella.', 1, 'pepperoni'],
          ['BBQ Chicken', 429, 0, 'Smoky barbecue chicken, red onion and coriander.', 0, 'pizza1'],
          ['Chicken Tikka Supreme', 469, 0, 'Chicken tikka, jalapeño, onion and olives.', 0, 'pizza6'],
        ]],
        ['Sides', 'italian', [
          ['Garlic Breadsticks', 149, 1, 'Baked fresh with garlic butter and herbs.', 0, 'garlicBread'],
          ['Pasta Alfredo', 229, 1, 'Penne in a creamy parmesan white sauce.', 0, 'alfredo'],
        ]],
        ['Desserts & Drinks', 'dessert', [
          ['Choco Lava Cake', 109, 1, 'Molten chocolate centre, best eaten warm.', 1, 'lava'],
          ['Lemon Iced Tea', 99, 1, 'Freshly brewed tea with lemon and mint.', 0, 'icedTea'],
          ['Coke (500 ml)', 60, 1, 'Chilled.', 0, 'cola'],
        ]],
      ]),
    }),
    rest({
      id: 'r3', name: 'Smash Stack Burgers', photo: 'burger1', fbGroup: 'burger',
      gradient: 'linear-gradient(135deg,#fff1b8,#ffb347)',
      cuisines: ['Burgers', 'American', 'Fast Food'], tags: ['burgers', 'beverages'],
      rating: 4.2, ratingCount: '6.1k', time: 25, priceForTwo: 450, distance: 1.8, area: 'Park Street', offer: '20% OFF up to ₹80', pureVeg: false,
      menu: menu('r3', [
        ['Burgers', 'burger', [
          ['Classic Smash Chicken', 199, 0, 'Double-smashed chicken patty, cheddar, pickles and house sauce.', 1, 'burger1'],
          ['Double Smash Chicken', 279, 0, 'Two patties, two slices of cheese, caramelised onions.', 0, 'burger4'],
          ['Crispy Paneer Burger', 189, 1, 'Crumb-fried paneer slab, slaw and chipotle mayo.', 1, 'burger6'],
          ['Aloo Tikki Crunch', 129, 1, 'Spiced potato patty, tomato, onion and tangy mayo.', 0, 'burger7'],
          ['Spicy Lamb Smash', 329, 0, 'Lamb patty, jalapeño relish and pepper jack.', 0, 'burger5'],
        ]],
        ['Sides', 'sides', [
          ['Peri Peri Fries', 129, 1, 'Crisp fries tossed in peri peri seasoning.', 1, 'fries'],
          ['Loaded Cheese Fries', 169, 1, 'Fries smothered in cheese sauce and jalapeños.', 0, 'fries2'],
          ['Chicken Wings (6 pcs)', 239, 0, 'Glazed in hot honey sauce.', 0, 'wings'],
          ['Onion Rings', 119, 1, 'Beer-battered and golden.', 0, 'onionRings'],
        ]],
        ['Shakes', 'drink', [
          ['Oreo Shake', 169, 1, 'Thick shake blended with Oreo cookies.', 0, 'shake'],
          ['Cold Coffee', 139, 1, 'Creamy, chilled and not too sweet.', 0, 'icedCoffee'],
        ]],
      ]),
    }),
    rest({
      id: 'r4', name: 'Punjab Da Dhaba', photo: 'curry1', fbGroup: 'indian',
      gradient: 'linear-gradient(135deg,#ffe0b2,#e57373)',
      cuisines: ['North Indian', 'Punjabi', 'Tandoor'], tags: ['north-indian', 'desserts', 'beverages'],
      rating: 4.5, ratingCount: '15k+', time: 40, priceForTwo: 550, distance: 4.2, area: 'Highway Plaza', offer: 'Free delivery above ₹249', pureVeg: false,
      menu: menu('r4', [
        ['Tandoor Starters', 'indian', [
          ['Paneer Tikka', 269, 1, 'Cottage cheese marinated in hung curd and spices, char-grilled.', 1, 'paneerTikka'],
          ['Chicken Tikka', 299, 0, 'Boneless chicken, smoky and juicy from the clay oven.', 0, 'tandoori'],
          ['Punjabi Samosa (2 pcs)', 89, 1, 'Flaky pastry stuffed with spiced potato and peas.', 0, 'samosa'],
        ]],
        ['Main Course', 'indian', [
          ['Dal Makhani', 239, 1, 'The dhaba classic — black dal simmered for 12 hours.', 1, 'dal'],
          ['Kadai Paneer', 279, 1, 'Paneer, capsicum and onion in a coarse kadai masala.', 0, 'paneer'],
          ['Butter Chicken', 339, 0, 'Rich, buttery and mildly sweet tomato gravy.', 1, 'butterChicken'],
          ['Mutton Rogan Josh', 389, 0, 'Slow-braised mutton in a Kashmiri chilli gravy.', 0, 'curry3'],
        ]],
        ['Breads', 'indian', [
          ['Butter Naan', 50, 1, 'Soft and buttery.', 0, 'naan'],
          ['Amritsari Kulcha', 99, 1, 'Stuffed with spiced potato, served with chole.', 0, 'curry2'],
        ]],
        ['Desserts & Drinks', 'dessert', [
          ['Kulfi Falooda', 119, 1, 'Malai kulfi with falooda, rose syrup and nuts.', 0, 'icecream'],
          ['Sweet Lassi', 89, 1, 'Thick Punjabi lassi topped with malai.', 0, 'smoothie'],
        ]],
      ]),
    }),
    rest({
      id: 'r5', name: 'Udupi Tiffin House', photo: 'idli', fbGroup: 'south',
      gradient: 'linear-gradient(135deg,#f6ffc9,#c8f33a)',
      cuisines: ['South Indian', 'Tiffin', 'Pure Veg'], tags: ['south-indian', 'beverages'],
      rating: 4.6, ratingCount: '20k+', time: 20, priceForTwo: 300, distance: 1.2, area: 'Temple Road', offer: '50% OFF up to ₹100', pureVeg: true,
      menu: menu('r5', [
        ['Dosa', 'south', [
          ['Masala Dosa', 119, 1, 'Crisp golden dosa with potato palya, sambar and chutneys.', 1, 'dosa'],
          ['Ghee Roast Dosa', 139, 1, 'Paper-thin and roasted in pure ghee.', 1, 'dosa2'],
          ['Mysore Masala Dosa', 139, 1, 'Spread with spicy red chutney and potato masala.', 0, 'dosa'],
        ]],
        ['Idli & Vada', 'south', [
          ['Idli (2 pcs)', 69, 1, 'Steamed, pillow-soft rice cakes with sambar and chutney.', 0, 'idli'],
          ['Medu Vada (2 pcs)', 79, 1, 'Crisp outside, fluffy inside.', 0, 'vada'],
          ['Sambar Idli', 89, 1, 'Idlis soaked in piping hot sambar.', 0, 'idli'],
        ]],
        ['Meals', 'south', [
          ['South Indian Thali', 219, 1, 'Rice, sambar, rasam, poriyal, kootu, curd, papad and payasam.', 1, 'southMeal'],
          ['Bisi Bele Bath', 129, 1, 'Spiced rice-lentil one-pot with vegetables and ghee.', 0, 'curry2'],
        ]],
        ['Beverages', 'drink', [
          ['Filter Coffee', 49, 1, 'Strong decoction with frothy hot milk.', 1, 'latte'],
          ['Fresh Lime Soda', 59, 1, 'Sweet or salted.', 0, 'mojito'],
        ]],
      ]),
    }),
    rest({
      id: 'r6', name: 'Sugar & Spoon', photo: 'donut', fbGroup: 'dessert',
      gradient: 'linear-gradient(135deg,#ffe0ef,#ff8fb1)',
      cuisines: ['Desserts', 'Bakery', 'Ice Cream'], tags: ['desserts', 'beverages'],
      rating: 4.5, ratingCount: '5.2k', time: 25, priceForTwo: 350, distance: 2.6, area: 'Lake View', offer: '20% OFF up to ₹80', pureVeg: true,
      menu: menu('r6', [
        ['Cakes & Pastries', 'dessert', [
          ['Chocolate Truffle Pastry', 129, 1, 'Layers of dark chocolate sponge and ganache.', 1, 'chocCake'],
          ['Red Velvet Pastry', 139, 1, 'With cream cheese frosting.', 0, 'redVelvet'],
          ['Blueberry Cheesecake', 189, 1, 'Baked New York-style with blueberry compote.', 1, 'cheesecake'],
          ['Glazed Donut Box (4)', 199, 1, 'Assorted glazed and sprinkled donuts.', 0, 'donut'],
        ]],
        ['Ice Creams & Sundaes', 'dessert', [
          ['Death by Chocolate', 219, 1, 'Brownie, chocolate ice cream, fudge and nuts.', 1, 'sundae'],
          ['Belgian Chocolate Scoop', 99, 1, 'Single scoop, rich and dark.', 0, 'icecream2'],
          ['Triple Scoop Cone', 149, 1, 'Vanilla, strawberry and chocolate.', 0, 'icecream'],
        ]],
        ['Brownies & Waffles', 'dessert', [
          ['Walnut Brownie', 109, 1, 'Fudgy with toasted walnuts.', 0, 'brownie'],
          ['Nutella Waffle', 179, 1, 'Crisp Belgian waffle loaded with Nutella.', 0, 'waffle'],
        ]],
        ['Shakes', 'drink', [
          ['KitKat Shake', 179, 1, 'Blended thick with KitKat chunks.', 0, 'shake2'],
          ['Strawberry Smoothie', 159, 1, 'Made with real strawberries.', 0, 'smoothie'],
        ]],
      ]),
    }),
    rest({
      id: 'r7', name: 'Brew & Chill Café', photo: 'coffee', fbGroup: 'cafe',
      gradient: 'linear-gradient(135deg,#e7d7c9,#b08968)',
      cuisines: ['Café', 'Beverages', 'Continental'], tags: ['beverages', 'desserts'],
      rating: 4.1, ratingCount: '3.9k', time: 30, priceForTwo: 400, distance: 2.9, area: 'Central Square', offer: 'Free delivery above ₹249', pureVeg: false,
      menu: menu('r7', [
        ['Coffee', 'drink', [
          ['Cappuccino', 149, 1, 'Double espresso with velvety steamed milk.', 1, 'cappuccino'],
          ['Hazelnut Cold Brew', 179, 1, '18-hour cold brew with hazelnut and cream.', 1, 'icedCoffee2'],
          ['Café Latte', 159, 1, 'Smooth espresso with lots of milk.', 0, 'latte'],
        ]],
        ['Coolers & Teas', 'drink', [
          ['Virgin Mojito', 129, 1, 'Lime, mint and soda.', 0, 'mojito'],
          ['Peach Iced Tea', 119, 1, 'House-brewed with peach syrup.', 0, 'icedTea'],
          ['Masala Chai', 59, 1, 'Kadak, with ginger and cardamom.', 0, 'chai'],
        ]],
        ['Bites', 'cafe', [
          ['Grilled Chicken Sandwich', 199, 0, 'Herbed chicken, cheese and pesto on sourdough.', 0, 'sandwich'],
          ['Veg Club Sandwich', 169, 1, 'Triple-decker with veggies, cheese and mayo.', 0, 'club'],
          ['Chicken Caesar Wrap', 219, 0, 'Grilled chicken, romaine and caesar dressing.', 0, 'wrap'],
          ['Greek Salad Bowl', 199, 1, 'Cucumber, olives, feta and cherry tomato.', 0, 'salad'],
        ]],
        ['Desserts', 'dessert', [
          ['Tiramisu Jar', 189, 1, 'Coffee-soaked layers with mascarpone.', 0, 'tiramisu'],
          ['Choco Chip Cookie', 69, 1, 'Big, chewy and warm.', 0, 'cookie'],
        ]],
      ]),
    }),
    rest({
      id: 'r8', name: 'Hyderabadi Spice Route', photo: 'biryani2', fbGroup: 'biryani',
      gradient: 'linear-gradient(135deg,#ffd6a5,#d4573a)',
      cuisines: ['Biryani', 'Andhra', 'South Indian'], tags: ['biryani', 'south-indian', 'beverages', 'desserts'],
      rating: 4.3, ratingCount: '9.7k', time: 45, priceForTwo: 550, distance: 5.1, area: 'Charminar Lane', offer: '₹150 OFF above ₹499', pureVeg: false,
      menu: menu('r8', [
        ['Biryani', 'biryani', [
          ['Hyderabadi Chicken Biryani', 299, 0, 'Kacchi-style dum biryani with mirchi ka salan.', 1, 'biryani2'],
          ['Gongura Mutton Biryani', 399, 0, 'Tangy sorrel-leaf mutton with spicy Andhra rice.', 1, 'biryani1'],
          ['Ulavacharu Veg Biryani', 239, 1, 'Horse-gram broth-infused veg biryani.', 0, 'biryani3'],
          ['Prawn Biryani', 379, 0, 'Coastal prawns, green masala and basmati.', 0, 'prawn'],
        ]],
        ['Starters', 'indian', [
          ['Apollo Fish', 289, 0, 'Spicy, tangy boneless fish fry — a Hyderabad classic.', 0, 'fish'],
          ['Pepper Chicken Fry', 259, 0, 'Andhra-style dry chicken with crushed black pepper.', 0, 'friedChicken'],
        ]],
        ['Andhra Meals', 'south', [
          ['Andhra Veg Meals', 229, 1, 'Rice, pappu, two curries, rasam, pickle, curd and sweet.', 0, 'southMeal'],
          ['Chicken Curry Meals', 289, 0, 'Andhra meals with a fiery chicken curry.', 0, 'chickenCurry'],
        ]],
        ['Sweets & Drinks', 'dessert', [
          ['Qubani ka Meetha', 129, 1, 'Stewed apricots with fresh cream.', 0, 'sundae'],
          ['Irani Chai', 49, 1, 'Slow-brewed, creamy Hyderabadi tea.', 0, 'chai'],
        ]],
      ]),
    }),
    rest({
      id: 'r9', name: 'Wok This Way', photo: 'noodles', fbGroup: 'chinese',
      gradient: 'linear-gradient(135deg,#ffe1c7,#e0533a)',
      cuisines: ['Chinese', 'Indo-Chinese', 'Asian'], tags: ['chinese', 'beverages'],
      rating: 4.2, ratingCount: '7.3k', time: 30, priceForTwo: 450, distance: 2.4, area: 'Sector 5', offer: '20% OFF up to ₹80', pureVeg: false,
      menu: menu('r9', [
        ['Noodles & Rice', 'chinese', [
          ['Veg Hakka Noodles', 189, 1, 'Wok-tossed noodles with crunchy vegetables and soy.', 1, 'noodles'],
          ['Chicken Schezwan Noodles', 229, 0, 'Fiery Schezwan sauce, chicken strips and spring onion.', 1, 'noodles2'],
          ['Egg Fried Rice', 199, 0, 'Smoky wok-fried rice with scrambled egg.', 0, 'friedRice'],
          ['Veg Fried Rice', 179, 1, 'Classic fried rice with garden vegetables.', 0, 'friedRice2'],
        ]],
        ['Starters', 'chinese', [
          ['Chilli Chicken (Dry)', 259, 0, 'Crispy chicken tossed with peppers, garlic and green chilli.', 1, 'chilliChicken'],
          ['Veg Spring Rolls', 159, 1, 'Crisp rolls filled with stir-fried veggies.', 0, 'springRolls'],
          ['Honey Chilli Wings', 249, 0, 'Sticky, sweet and spicy.', 0, 'wings2'],
        ]],
        ['Soups', 'chinese', [
          ['Hot & Sour Soup', 129, 1, 'Peppery, tangy and loaded with veggies.', 0, 'soup'],
          ['Chicken Manchow Soup', 149, 0, 'Topped with crispy fried noodles.', 0, 'soup'],
        ]],
        ['Drinks', 'drink', [
          ['Lemon Iced Tea', 99, 1, 'Freshly brewed.', 0, 'icedTea'],
        ]],
      ]),
    }),
    rest({
      id: 'r10', name: 'Momo Mantra', photo: 'dumplings', fbGroup: 'chinese',
      gradient: 'linear-gradient(135deg,#fff4d6,#f2a65a)',
      cuisines: ['Tibetan', 'Momos', 'Chinese'], tags: ['chinese', 'beverages'],
      rating: 4.4, ratingCount: '11k+', time: 20, priceForTwo: 250, distance: 1.1, area: 'College Street', offer: '50% OFF up to ₹100', pureVeg: false,
      menu: menu('r10', [
        ['Steamed Momos', 'chinese', [
          ['Veg Steamed Momos (8)', 119, 1, 'Cabbage, carrot and onion filling, served with fiery red chutney.', 1, 'momos'],
          ['Chicken Steamed Momos (8)', 149, 0, 'Juicy minced chicken with ginger and garlic.', 1, 'dumplings'],
          ['Paneer Momos (8)', 139, 1, 'Spiced paneer and spring onion.', 0, 'momos2'],
        ]],
        ['Fried & Special', 'chinese', [
          ['Chicken Fried Momos', 169, 0, 'Golden and crunchy.', 0, 'momos2'],
          ['Veg Thukpa', 159, 1, 'Tibetan noodle soup with vegetables.', 0, 'ramen2'],
          ['Chicken Thukpa', 189, 0, 'Hearty noodle soup with chicken.', 0, 'ramen'],
        ]],
        ['Drinks', 'drink', [
          ['Butter Tea', 69, 1, 'Traditional Tibetan po cha.', 0, 'chai'],
          ['Fresh Lime Soda', 59, 1, 'Sweet or salted.', 0, 'mojito'],
        ]],
      ]),
    }),
    rest({
      id: 'r11', name: 'Tokyo Bento Bar', photo: 'sushi', fbGroup: 'japanese',
      gradient: 'linear-gradient(135deg,#ffe9e3,#e86c5a)',
      cuisines: ['Japanese', 'Sushi', 'Asian'], tags: ['chinese', 'desserts'],
      rating: 4.6, ratingCount: '4.1k', time: 40, priceForTwo: 1100, distance: 4.8, area: 'Bandstand', offer: '₹150 OFF above ₹499', pureVeg: false,
      menu: menu('r11', [
        ['Sushi', 'japanese', [
          ['Salmon Nigiri (4 pcs)', 449, 0, 'Fresh salmon over seasoned sushi rice.', 1, 'sushi2'],
          ['California Roll (8 pcs)', 399, 0, 'Crab stick, avocado and cucumber.', 1, 'sushi'],
          ['Avocado Maki (8 pcs)', 329, 1, 'Simple and creamy.', 0, 'sushi3'],
        ]],
        ['Ramen & Bowls', 'japanese', [
          ['Tonkotsu-style Chicken Ramen', 429, 0, 'Rich broth, noodles, soft egg and chashu-style chicken.', 1, 'ramen'],
          ['Miso Veg Ramen', 379, 1, 'Miso broth with tofu, corn and greens.', 0, 'ramen2'],
          ['Chicken Teriyaki Rice', 399, 0, 'Glazed chicken over steamed rice with sesame.', 0, 'teriyaki'],
          ['Tofu Poke Bowl', 349, 1, 'Rice, tofu, edamame, avocado and ponzu.', 0, 'bowl'],
        ]],
        ['Desserts', 'dessert', [
          ['Matcha Ice Cream', 179, 1, 'Earthy green tea ice cream.', 0, 'icecream2'],
        ]],
      ]),
    }),
    rest({
      id: 'r12', name: 'Royal Kebab Factory', photo: 'tandoori', fbGroup: 'indian',
      gradient: 'linear-gradient(135deg,#ffd8b0,#b5462e)',
      cuisines: ['Kebabs', 'Mughlai', 'North Indian'], tags: ['north-indian', 'biryani', 'desserts'],
      rating: 4.5, ratingCount: '8.8k', time: 35, priceForTwo: 700, distance: 3.7, area: 'Civil Lines', offer: '20% OFF up to ₹80', pureVeg: false,
      menu: menu('r12', [
        ['Kebabs', 'indian', [
          ['Mutton Seekh Kebab', 349, 0, 'Minced mutton with spices, grilled on skewers.', 1, 'kebab'],
          ['Tandoori Chicken (Full)', 499, 0, 'Whole chicken, smoky and juicy.', 1, 'tandoori'],
          ['Paneer Malai Tikka', 289, 1, 'Creamy, mildly spiced paneer tikka.', 0, 'paneerTikka'],
          ['Tandoori Prawns', 449, 0, 'Jumbo prawns with ajwain and lemon.', 0, 'prawn'],
        ]],
        ['Mains & Biryani', 'indian', [
          ['Chicken Korma', 349, 0, 'Rich cashew and yoghurt gravy.', 0, 'chickenCurry'],
          ['Paneer Butter Masala', 299, 1, 'Smooth tomato-butter gravy with soft paneer.', 0, 'paneer'],
          ['Lucknowi Mutton Biryani', 429, 0, 'Fragrant awadhi-style dum biryani.', 0, 'biryani3'],
          ['Garlic Naan', 65, 1, 'Topped with garlic and coriander.', 0, 'naan'],
        ]],
        ['Dessert', 'dessert', [
          ['Shahi Tukda', 139, 1, 'Fried bread soaked in rabri and saffron.', 0, 'sundae'],
        ]],
      ]),
    }),
    rest({
      id: 'r13', name: 'Crust & Co. Wood-Fired', photo: 'pizza1', fbGroup: 'pizza',
      gradient: 'linear-gradient(135deg,#fff0d4,#d9822b)',
      cuisines: ['Pizza', 'Italian', 'Pasta'], tags: ['pizza', 'desserts', 'beverages'],
      rating: 4.7, ratingCount: '6.6k', time: 35, priceForTwo: 900, distance: 3.9, area: 'Riverside', offer: '₹150 OFF above ₹499', pureVeg: false,
      menu: menu('r13', [
        ['Wood-fired Pizzas', 'pizza', [
          ['Neapolitan Margherita', 399, 1, 'Leopard-spotted crust, fior di latte and basil.', 1, 'margherita'],
          ['Burrata & Tomato', 549, 1, 'Creamy burrata added after the bake.', 0, 'pizza6'],
          ['Spicy Salami', 579, 0, 'Spicy salami, chilli honey and mozzarella.', 1, 'pepperoni'],
          ['Four Cheese', 499, 1, 'Mozzarella, gorgonzola, parmesan and cheddar.', 0, 'pizza3'],
        ]],
        ['Pasta', 'italian', [
          ['Spaghetti Arrabbiata', 349, 1, 'Spicy tomato sauce with garlic and chilli.', 0, 'pasta2'],
          ['Chicken Pesto Penne', 399, 0, 'Basil pesto, grilled chicken and parmesan.', 0, 'pasta'],
          ['Truffle Mushroom Alfredo', 429, 1, 'Creamy alfredo with mushrooms and truffle oil.', 0, 'alfredo'],
        ]],
        ['Desserts & Drinks', 'dessert', [
          ['Classic Tiramisu', 249, 1, 'Espresso-soaked ladyfingers and mascarpone.', 1, 'tiramisu'],
          ['Italian Lemonade', 129, 1, 'Sparkling lemon and mint.', 0, 'mojito'],
        ]],
      ]),
    }),
    rest({
      id: 'r14', name: 'Bun Intended', photo: 'burger2', fbGroup: 'burger',
      gradient: 'linear-gradient(135deg,#ffeecf,#f0a030)',
      cuisines: ['Burgers', 'Fried Chicken', 'Shakes'], tags: ['burgers', 'beverages', 'desserts'],
      rating: 4.3, ratingCount: '5.5k', time: 30, priceForTwo: 500, distance: 2.2, area: 'Mall Road', offer: 'Free delivery above ₹249', pureVeg: false,
      menu: menu('r14', [
        ['Burgers', 'burger', [
          ['Cheeseburger Deluxe', 249, 0, 'Grilled patty, double cheddar, lettuce and tomato.', 1, 'burger2'],
          ['Nashville Hot Chicken', 269, 0, 'Fiery fried chicken thigh, slaw and pickles.', 1, 'burger3'],
          ['Mushroom Swiss Veg', 219, 1, 'Veg patty, sautéed mushrooms and Swiss cheese.', 0, 'burger5'],
          ['BBQ Bacon-style Chicken', 289, 0, 'Smoky BBQ, crispy onions and cheese.', 0, 'burger4'],
        ]],
        ['Chicken & Sides', 'sides', [
          ['Fried Chicken Bucket (6 pcs)', 449, 0, 'Crispy, juicy, southern-style.', 1, 'friedChicken'],
          ['Classic Salted Fries', 99, 1, 'Golden and crisp.', 0, 'fries'],
          ['Buffalo Wings (6)', 249, 0, 'Tossed in tangy buffalo sauce.', 0, 'wings2'],
        ]],
        ['Shakes & Desserts', 'dessert', [
          ['Salted Caramel Shake', 179, 1, 'Thick, creamy and salty-sweet.', 0, 'shake2'],
          ['Fudge Brownie Sundae', 169, 1, 'Warm brownie with vanilla ice cream.', 0, 'brownie'],
        ]],
      ]),
    }),
    rest({
      id: 'r15', name: 'Chettinad Mess', photo: 'dosa', fbGroup: 'south',
      gradient: 'linear-gradient(135deg,#fff3c4,#e0a43a)',
      cuisines: ['South Indian', 'Chettinad', 'Biryani'], tags: ['south-indian', 'biryani', 'beverages'],
      rating: 4.4, ratingCount: '9.2k', time: 30, priceForTwo: 400, distance: 2.8, area: 'Mount Road', offer: '50% OFF up to ₹100', pureVeg: false,
      menu: menu('r15', [
        ['Tiffin', 'south', [
          ['Ghee Podi Dosa', 139, 1, 'Crisp dosa dusted with spicy gun powder and ghee.', 1, 'dosa2'],
          ['Kal Dosa with Chicken Curry', 199, 0, 'Soft dosas with Chettinad chicken kuzhambu.', 0, 'dosa'],
          ['Mini Idli Sambar', 99, 1, '14 mini idlis drowned in sambar.', 0, 'idli'],
          ['Medu Vada', 79, 1, 'With coconut chutney.', 0, 'vada'],
        ]],
        ['Chettinad Specials', 'indian', [
          ['Chicken Chettinad', 299, 0, 'Fiery, peppery gravy with roasted spices.', 1, 'chickenCurry'],
          ['Dindigul Mutton Biryani', 349, 0, 'Seeraga samba rice with tender mutton.', 1, 'biryani3'],
          ['Meen Kuzhambu', 289, 0, 'Tangy tamarind fish curry.', 0, 'fish'],
          ['Veg Meals', 189, 1, 'Unlimited-style meal with rice, sambar, rasam and poriyal.', 0, 'southMeal'],
        ]],
        ['Drinks', 'drink', [
          ['Madras Filter Coffee', 49, 1, 'Strong, frothy, served in a davara tumbler.', 0, 'latte'],
          ['Rose Milk', 69, 1, 'Chilled milk with rose syrup.', 0, 'shake'],
        ]],
      ]),
    }),
    rest({
      id: 'r16', name: 'Kathi Junction', photo: 'wrap', fbGroup: 'indian',
      gradient: 'linear-gradient(135deg,#ffe4c4,#e07a3a)',
      cuisines: ['Rolls', 'North Indian', 'Street Food'], tags: ['north-indian', 'beverages'],
      rating: 4.3, ratingCount: '10k+', time: 25, priceForTwo: 300, distance: 1.6, area: 'Camac Street', offer: '50% OFF up to ₹100', pureVeg: false,
      menu: menu('r16', [
        ['Rolls', 'indian', [
          ['Chicken Kathi Roll', 149, 0, 'Flaky paratha wrapped around smoky chicken tikka, onions and green chutney.', 1, 'wrap'],
          ['Egg Roll', 99, 0, 'Paratha layered with egg, onions and a squeeze of lime.', 0, 'wrap'],
          ['Paneer Tikka Roll', 139, 1, 'Char-grilled paneer, peppers and mint mayo.', 1, 'paneerTikka'],
          ['Mutton Seekh Roll', 189, 0, 'Juicy seekh kebab rolled with pickled onions.', 0, 'kebab'],
          ['Aloo Masala Roll', 89, 1, 'Spiced potato filling with tangy chutney.', 0, 'wrap'],
        ]],
        ['Sides & Drinks', 'sides', [
          ['Masala Fries', 99, 1, 'Fries tossed in chaat masala.', 0, 'fries2'],
          ['Mango Lassi', 89, 1, 'Thick, sweet and chilled.', 0, 'smoothie'],
        ]],
      ]),
    }),
    rest({
      id: 'r17', name: 'Shawarma Street', photo: 'shawarma', fbGroup: 'middleeast',
      gradient: 'linear-gradient(135deg,#fff0d9,#c9853a)',
      cuisines: ['Lebanese', 'Arabian', 'Rolls'], tags: ['beverages'],
      rating: 4.2, ratingCount: '6.8k', time: 30, priceForTwo: 400, distance: 2.7, area: 'Food Street', offer: '20% OFF up to ₹80', pureVeg: false,
      menu: menu('r17', [
        ['Shawarma', 'middleeast', [
          ['Classic Chicken Shawarma', 159, 0, 'Slow-roasted chicken, garlic toum and pickles in soft pita.', 1, 'shawarma'],
          ['Shawarma Platter', 279, 0, 'Chicken shawarma, fries, salad, hummus and pita.', 0, 'shawarma'],
          ['Falafel Wrap', 149, 1, 'Crispy falafel, tahini and fresh veggies.', 0, 'falafel'],
        ]],
        ['Mezze', 'middleeast', [
          ['Hummus with Pita', 179, 1, 'Silky chickpea hummus with olive oil and warm pita.', 1, 'hummus'],
          ['Falafel (6 pcs)', 159, 1, 'Herby chickpea fritters with tahini dip.', 0, 'falafel'],
          ['Fattoush Salad', 169, 1, 'Crunchy salad with toasted pita and sumac.', 0, 'salad'],
        ]],
        ['Drinks', 'drink', [
          ['Mint Lemonade', 99, 1, 'Fresh lemon and mint, blended with ice.', 0, 'mojito'],
        ]],
      ]),
    }),
    rest({
      id: 'r18', name: 'Taco Loco', photo: 'tacos', fbGroup: 'mexican',
      gradient: 'linear-gradient(135deg,#fff2c2,#e86a33)',
      cuisines: ['Mexican', 'Tex-Mex'], tags: ['beverages', 'desserts'],
      rating: 4.4, ratingCount: '4.9k', time: 35, priceForTwo: 600, distance: 3.3, area: 'Hauz Khas', offer: '₹150 OFF above ₹499', pureVeg: false,
      menu: menu('r18', [
        ['Tacos', 'mexican', [
          ['Chicken Tinga Tacos (3)', 299, 0, 'Chipotle-braised chicken, pico de gallo and lime crema.', 1, 'tacos'],
          ['Paneer Tacos (3)', 269, 1, 'Spiced paneer, salsa verde and pickled onion.', 0, 'tacos'],
          ['Crispy Fish Tacos (3)', 339, 0, 'Beer-battered fish, slaw and chipotle mayo.', 0, 'tacos'],
        ]],
        ['Burritos & More', 'mexican', [
          ['Chicken Burrito', 289, 0, 'Rice, beans, chicken, cheese and salsa in a big tortilla.', 0, 'wrap'],
          ['Bean & Cheese Burrito', 249, 1, 'Refried beans, rice, cheese and guacamole.', 0, 'wrap'],
          ['Loaded Nachos', 229, 1, 'Cheese sauce, jalapeños, salsa and sour cream.', 1, 'nachos'],
          ['Cheese Quesadilla', 219, 1, 'Grilled tortilla stuffed with melted cheese and peppers.', 0, 'quesadilla'],
        ]],
        ['Desserts & Drinks', 'dessert', [
          ['Tres Leches Cake', 179, 1, 'Sponge soaked in three milks.', 0, 'chocCake'],
          ['Virgin Margarita', 149, 1, 'Lime, orange and a salted rim.', 0, 'mojito'],
        ]],
      ]),
    }),
    rest({
      id: 'r19', name: 'Green Bowl Co.', photo: 'bowl', fbGroup: 'healthy',
      gradient: 'linear-gradient(135deg,#eaffd6,#7cc243)',
      cuisines: ['Healthy', 'Salads', 'Bowls'], tags: ['beverages'],
      rating: 4.5, ratingCount: '3.6k', time: 25, priceForTwo: 500, distance: 2.0, area: 'Koramangala', offer: 'Free delivery above ₹249', pureVeg: false,
      menu: menu('r19', [
        ['Bowls & Salads', 'healthy', [
          ['Grilled Chicken Protein Bowl', 329, 0, 'Brown rice, grilled chicken, edamame, greens and sesame dressing.', 1, 'bowl'],
          ['Paneer Quinoa Bowl', 299, 1, 'Quinoa, tikka paneer, roasted veggies and hummus.', 0, 'bowl'],
          ['Greek Salad', 249, 1, 'Cucumber, tomato, olives and feta.', 0, 'salad'],
          ['Chicken Caesar Salad', 289, 0, 'Romaine, grilled chicken, parmesan and croutons.', 0, 'salad2'],
        ]],
        ['Breakfast', 'healthy', [
          ['Avocado Toast', 229, 1, 'Sourdough, smashed avocado, chilli flakes and seeds.', 0, 'avoToast'],
          ['Açaí Smoothie Bowl', 279, 1, 'Açaí, banana, granola and fresh berries.', 1, 'acai'],
        ]],
        ['Juices & Smoothies', 'drink', [
          ['Fresh Orange Juice', 129, 1, 'Cold-pressed, no added sugar.', 0, 'juice'],
          ['Berry Blast Smoothie', 149, 1, 'Strawberry, banana and yoghurt.', 0, 'smoothie'],
        ]],
      ]),
    }),
    rest({
      id: 'r20', name: 'Chaat Chowk', photo: 'samosa', fbGroup: 'indian',
      gradient: 'linear-gradient(135deg,#fff3cf,#f2a33a)',
      cuisines: ['Street Food', 'Chaat', 'North Indian'], tags: ['north-indian', 'beverages', 'desserts'],
      rating: 4.4, ratingCount: '14k+', time: 20, priceForTwo: 200, distance: 1.4, area: 'Chandni Chowk', offer: '50% OFF up to ₹100', pureVeg: true,
      menu: menu('r20', [
        ['Chaat & Snacks', 'indian', [
          ['Samosa (2 pcs)', 49, 1, 'Crisp, flaky and stuffed with spiced potato.', 1, 'samosa'],
          ['Samosa Chaat', 99, 1, 'Crushed samosa with chole, curd, chutneys and sev.', 1, 'samosa'],
          ['Chole Bhature', 179, 1, 'Fluffy bhature with spicy Punjabi chole.', 1, 'curry2'],
          ['Pav Bhaji', 149, 1, 'Buttery mashed-veg bhaji with toasted pav.', 0, 'curry3'],
        ]],
        ['Sweets & Drinks', 'dessert', [
          ['Jalebi with Rabri', 99, 1, 'Hot, crisp jalebis with thick rabri.', 0, 'sundae'],
          ['Kesar Lassi', 89, 1, 'Saffron lassi topped with malai.', 0, 'smoothie'],
          ['Masala Chai', 39, 1, 'Strong and spiced.', 0, 'chai'],
        ]],
      ]),
    }),
    rest({
      id: 'r21', name: 'Pizza Pronto', photo: 'pizza5', fbGroup: 'pizza',
      gradient: 'linear-gradient(135deg,#ffe6d6,#ef6a4a)',
      cuisines: ['Pizza', 'Fast Food'], tags: ['pizza', 'beverages'],
      rating: 4.0, ratingCount: '9.1k', time: 25, priceForTwo: 350, distance: 1.9, area: 'Sector 18', offer: '20% OFF up to ₹80', pureVeg: false,
      menu: menu('r21', [
        ['Pizzas', 'pizza', [
          ['Cheese Burst Margherita', 199, 1, 'Molten cheese-filled crust with classic tomato and mozzarella.', 1, 'margherita'],
          ['Veggie Supreme', 279, 1, 'Onion, capsicum, mushroom, olives and corn.', 0, 'pizza3'],
          ['Chicken Sausage Pizza', 299, 0, 'Chicken sausage, onion and red paprika.', 0, 'pizza1'],
          ['Double Pepperoni', 349, 0, 'Twice the pepperoni, extra mozzarella.', 1, 'pepperoni'],
        ]],
        ['Sides & Drinks', 'italian', [
          ['Cheesy Garlic Bread', 99, 1, 'Garlic butter, mozzarella and herbs.', 0, 'garlicBread'],
          ['Pasta Arrabbiata', 179, 1, 'Penne in spicy tomato sauce.', 0, 'pasta2'],
          ['Coke (500 ml)', 50, 1, 'Chilled.', 0, 'cola'],
        ]],
      ]),
    }),
    rest({
      id: 'r22', name: 'Scoops & Cones', photo: 'icecream', fbGroup: 'dessert',
      gradient: 'linear-gradient(135deg,#ffeaf3,#f59ac0)',
      cuisines: ['Ice Cream', 'Desserts'], tags: ['desserts', 'beverages'],
      rating: 4.6, ratingCount: '7.7k', time: 20, priceForTwo: 250, distance: 1.3, area: 'Marine Drive', offer: 'Free delivery above ₹249', pureVeg: true,
      menu: menu('r22', [
        ['Scoops', 'dessert', [
          ['Belgian Chocolate', 99, 1, 'Dark, rich and intense.', 1, 'icecream2'],
          ['Alphonso Mango', 89, 1, 'Made with real Ratnagiri mangoes.', 1, 'gelato'],
          ['Strawberry Cheesecake', 109, 1, 'Cheesecake ice cream with strawberry swirl.', 0, 'icecream'],
          ['Roasted Pistachio', 109, 1, 'Nutty and creamy.', 0, 'gelato'],
        ]],
        ['Sundaes & Cones', 'dessert', [
          ['Brownie Fudge Sundae', 199, 1, 'Warm brownie, two scoops and hot fudge.', 1, 'sundae'],
          ['Waffle Cone Trio', 179, 1, 'Three scoops in a fresh waffle cone.', 0, 'iceCone'],
        ]],
        ['Shakes', 'drink', [
          ['Cold Coffee Shake', 149, 1, 'Blended with vanilla ice cream.', 0, 'shake'],
        ]],
      ]),
    }),
    rest({
      id: 'r23', name: 'Bong Bites', photo: 'biryani2', fbGroup: 'indian',
      gradient: 'linear-gradient(135deg,#fff0cc,#d9632e)',
      cuisines: ['Bengali', 'Seafood', 'Biryani'], tags: ['biryani', 'desserts'],
      rating: 4.5, ratingCount: '8.3k', time: 40, priceForTwo: 600, distance: 4.4, area: 'Gariahat', offer: '₹150 OFF above ₹499', pureVeg: false,
      menu: menu('r23', [
        ['Biryani', 'biryani', [
          ['Kolkata Chicken Biryani', 279, 0, 'Light, fragrant biryani with the famous potato and egg.', 1, 'biryani2'],
          ['Kolkata Mutton Biryani', 359, 0, 'Tender mutton, potato and boiled egg.', 1, 'biryani1'],
        ]],
        ['Bengali Mains', 'indian', [
          ['Kosha Mangsho', 349, 0, 'Slow-cooked spicy mutton curry, Bengal style.', 1, 'curry3'],
          ['Shorshe Ilish', 449, 0, 'Hilsa in a pungent mustard gravy.', 0, 'fish'],
          ['Chingri Malai Curry', 399, 0, 'Prawns in a coconut-milk curry.', 0, 'prawn'],
          ['Cholar Dal', 149, 1, 'Bengal gram dal with coconut and raisins.', 0, 'dal'],
          ['Basanti Pulao', 179, 1, 'Sweet, fragrant yellow pulao with ghee and cashews.', 0, 'friedRice2'],
        ]],
        ['Sweets', 'dessert', [
          ['Mishti Doi', 79, 1, 'Sweet caramelised set curd.', 0, 'sundae'],
          ['Rasgulla (2 pcs)', 69, 1, 'Spongy cottage-cheese balls in syrup.', 0, 'sundae'],
        ]],
      ]),
    }),
    rest({
      id: 'r24', name: 'Dragon Bowl', photo: 'padThai', fbGroup: 'chinese',
      gradient: 'linear-gradient(135deg,#ffe3d1,#c8442b)',
      cuisines: ['Thai', 'Chinese', 'Asian'], tags: ['chinese', 'beverages'],
      rating: 4.3, ratingCount: '5.4k', time: 35, priceForTwo: 550, distance: 3.1, area: 'Bandra West', offer: '20% OFF up to ₹80', pureVeg: false,
      menu: menu('r24', [
        ['Thai', 'chinese', [
          ['Chicken Pad Thai', 329, 0, 'Rice noodles, tamarind, peanuts and bean sprouts.', 1, 'padThai'],
          ['Veg Pad Thai', 289, 1, 'With tofu and crunchy veggies.', 0, 'padThai'],
          ['Thai Green Curry with Rice', 349, 0, 'Coconut curry with basil and chicken.', 0, 'thaiCurry'],
          ['Tom Yum Soup', 169, 1, 'Hot, sour and fragrant with lemongrass.', 0, 'soup'],
        ]],
        ['Chinese', 'chinese', [
          ['Kung Pao Chicken', 319, 0, 'Wok-tossed chicken with chillies and peanuts.', 0, 'chilliChicken'],
          ['Burnt Garlic Fried Rice', 229, 1, 'Smoky garlic, spring onion and veggies.', 0, 'friedRice'],
          ['Veg Dim Sum Basket (6)', 249, 1, 'Assorted steamed dumplings.', 1, 'dumplings'],
        ]],
        ['Drinks', 'drink', [
          ['Thai Iced Tea', 129, 1, 'Sweet, creamy and orange-hued.', 0, 'icedTea'],
        ]],
      ]),
    }),
    rest({
      id: 'r25', name: 'Chai Sutra', photo: 'chai', fbGroup: 'drink',
      gradient: 'linear-gradient(135deg,#f6e6d3,#a86a3d)',
      cuisines: ['Tea', 'Snacks', 'Beverages'], tags: ['beverages'],
      rating: 4.2, ratingCount: '12k+', time: 15, priceForTwo: 150, distance: 0.9, area: 'Station Road', offer: 'Free delivery above ₹249', pureVeg: true,
      menu: menu('r25', [
        ['Chai', 'drink', [
          ['Cutting Chai', 29, 1, 'The classic half glass, strong and sweet.', 1, 'chai'],
          ['Masala Chai', 39, 1, 'With ginger, cardamom and clove.', 0, 'chai'],
          ['Iced Lemon Tea', 79, 1, 'Chilled black tea with lemon.', 0, 'icedTea'],
          ['Cold Coffee', 99, 1, 'Frothy and chilled.', 0, 'icedCoffee'],
        ]],
        ['Snacks', 'cafe', [
          ['Samosa (2 pcs)', 49, 1, 'Fresh and hot.', 1, 'samosa'],
          ['Veg Grilled Sandwich', 99, 1, 'Mint chutney, veggies and cheese.', 0, 'sandwich'],
          ['Choco Chip Cookies (3)', 59, 1, 'Freshly baked.', 0, 'cookie'],
        ]],
      ]),
    }),
    rest({
      id: 'r26', name: 'Kerala Kitchen', photo: 'southMeal', fbGroup: 'south',
      gradient: 'linear-gradient(135deg,#f3ffd6,#5fa83a)',
      cuisines: ['Kerala', 'South Indian', 'Seafood'], tags: ['south-indian', 'biryani', 'desserts'],
      rating: 4.5, ratingCount: '6.2k', time: 40, priceForTwo: 550, distance: 4.6, area: 'Fort Kochi', offer: '50% OFF up to ₹100', pureVeg: false,
      menu: menu('r26', [
        ['Kerala Specials', 'south', [
          ['Malabar Chicken Biryani', 299, 0, 'Short-grain kaima rice, ghee and tender chicken.', 1, 'biryani3'],
          ['Kerala Fish Curry', 329, 0, 'Tangy kudampuli fish curry in coconut gravy.', 0, 'fish'],
          ['Prawn Roast', 379, 0, 'Prawns roasted with shallots and black pepper.', 0, 'prawn'],
          ['Veg Stew with Appam', 219, 1, 'Mild coconut-milk stew with lacy appams.', 0, 'dosa2'],
          ['Kerala Sadya Meals', 249, 1, 'Rice with sambar, avial, thoran, pachadi and payasam.', 1, 'southMeal'],
        ]],
        ['Sweets & Drinks', 'dessert', [
          ['Palada Payasam', 99, 1, 'Rice ada cooked in sweetened milk.', 0, 'sundae'],
          ['Sulaimani Tea', 39, 1, 'Spiced black tea with lime.', 0, 'chai'],
        ]],
      ]),
    }),
  ];

  /* ---------- Dish customisation ----------
     one = pick exactly one (first option is default unless `def` is set), many = optional, up to `max`.
     p = extra price in ₹, pct = extra as a share of the dish price, nv = only offered on non-veg dishes. */
  const CUSTOM = {
    biryani: [
      { id: 'size', title: 'Quantity', type: 'one', options: [{ n: 'Half · serves 1', p: 0 }, { n: 'Full · serves 2', pct: 0.7 }] },
      { id: 'add', title: 'Add-ons', type: 'many', max: 3, options: [{ n: 'Extra raita', p: 30 }, { n: 'Mirchi ka salan', p: 35 }, { n: 'Boiled egg', p: 25, nv: true }, { n: 'Extra chicken piece', p: 79, nv: true }] },
      { id: 'spice', title: 'Spice level', type: 'one', def: 1, options: [{ n: 'Mild', p: 0 }, { n: 'Medium', p: 0 }, { n: 'Spicy 🌶️', p: 0 }] },
    ],
    pizza: [
      { id: 'size', title: 'Size', type: 'one', options: [{ n: 'Regular · 7"', p: 0 }, { n: 'Medium · 10"', p: 150 }, { n: 'Large · 12"', p: 290 }] },
      { id: 'crust', title: 'Crust', type: 'one', options: [{ n: 'Classic hand-tossed', p: 0 }, { n: 'Thin crust', p: 0 }, { n: 'Cheese burst', p: 99 }] },
      { id: 'top', title: 'Extra toppings', type: 'many', max: 4, options: [{ n: 'Extra cheese', p: 49 }, { n: 'Jalapeños', p: 35 }, { n: 'Black olives', p: 35 }, { n: 'Paneer', p: 59 }, { n: 'Chicken tikka', p: 69, nv: true }, { n: 'Pepperoni', p: 79, nv: true }] },
    ],
    burger: [
      { id: 'meal', title: 'Make it a meal?', type: 'one', options: [{ n: 'Just the burger', p: 0 }, { n: 'Meal · fries + Coke', p: 99 }] },
      { id: 'add', title: 'Add-ons', type: 'many', max: 4, options: [{ n: 'Extra cheese slice', p: 25 }, { n: 'Extra patty', p: 79 }, { n: 'Jalapeños', p: 20 }, { n: 'Caramelised onions', p: 25 }] },
    ],
    curry: [
      { id: 'size', title: 'Portion', type: 'one', options: [{ n: 'Half', p: 0 }, { n: 'Full', pct: 0.6 }] },
      { id: 'spice', title: 'Spice level', type: 'one', def: 1, options: [{ n: 'Mild', p: 0 }, { n: 'Medium', p: 0 }, { n: 'Spicy 🌶️', p: 0 }] },
    ],
    dosa: [
      { id: 'add', title: 'Add-ons', type: 'many', max: 3, options: [{ n: 'Extra sambar', p: 15 }, { n: 'Extra chutney', p: 10 }, { n: 'Cheese', p: 30 }, { n: 'Butter', p: 15 }] },
    ],
    noodles: [
      { id: 'spice', title: 'Spice level', type: 'one', def: 1, options: [{ n: 'Mild', p: 0 }, { n: 'Medium', p: 0 }, { n: 'Extra spicy 🌶️', p: 0 }] },
      { id: 'add', title: 'Add-ons', type: 'many', max: 3, options: [{ n: 'Extra veggies', p: 25 }, { n: 'Paneer', p: 40 }, { n: 'Egg', p: 20, nv: true }, { n: 'Chicken', p: 50, nv: true }] },
    ],
    momos: [
      { id: 'style', title: 'Style', type: 'one', options: [{ n: 'Steamed', p: 0 }, { n: 'Fried', p: 20 }, { n: 'Tandoori', p: 40 }] },
      { id: 'dip', title: 'Extra dips', type: 'many', max: 3, options: [{ n: 'Red chutney', p: 10 }, { n: 'Mayo dip', p: 15 }, { n: 'Cheese dip', p: 25 }] },
    ],
    roll: [
      { id: 'add', title: 'Add-ons', type: 'many', max: 3, options: [{ n: 'Extra egg layer', p: 20, nv: true }, { n: 'Cheese', p: 30 }, { n: 'Double filling', p: 60 }] },
      { id: 'spice', title: 'Spice level', type: 'one', def: 1, options: [{ n: 'Mild', p: 0 }, { n: 'Medium', p: 0 }, { n: 'Spicy 🌶️', p: 0 }] },
    ],
    drink: [
      { id: 'size', title: 'Size', type: 'one', options: [{ n: 'Regular', p: 0 }, { n: 'Large', p: 40 }] },
      { id: 'add', title: 'Add-ons', type: 'many', max: 2, options: [{ n: 'Whipped cream', p: 20 }, { n: 'Ice cream scoop', p: 35 }] },
    ],
    scoop: [
      { id: 'size', title: 'Size', type: 'one', options: [{ n: 'Single scoop', p: 0 }, { n: 'Double scoop', p: 70 }] },
      { id: 'add', title: 'Toppings', type: 'many', max: 3, options: [{ n: 'Hot fudge', p: 30 }, { n: 'Choco chips', p: 20 }, { n: 'Waffle cone', p: 25 }] },
    ],
    chai: [
      { id: 'size', title: 'Size', type: 'one', options: [{ n: 'Regular', p: 0 }, { n: 'Large', p: 20 }] },
      { id: 'sugar', title: 'Sugar', type: 'one', options: [{ n: 'Normal', p: 0 }, { n: 'Less sugar', p: 0 }, { n: 'No sugar', p: 0 }] },
    ],
  };
  // Which menu sections get which options ("restaurantId:Section title")
  const CUSTOM_MAP = {
    'r1:Biryani': 'biryani', 'r8:Biryani': 'biryani', 'r23:Biryani': 'biryani',
    'r2:Veg Pizzas': 'pizza', 'r2:Non-Veg Pizzas': 'pizza', 'r13:Wood-fired Pizzas': 'pizza', 'r21:Pizzas': 'pizza',
    'r3:Burgers': 'burger', 'r14:Burgers': 'burger',
    'r4:Main Course': 'curry',
    'r5:Dosa': 'dosa', 'r15:Tiffin': 'dosa',
    'r9:Noodles & Rice': 'noodles',
    'r10:Steamed Momos': 'momos', 'r16:Rolls': 'roll', 'r22:Scoops': 'scoop', 'r25:Chai': 'chai',
    'r3:Shakes': 'drink', 'r6:Shakes': 'drink', 'r7:Coffee': 'drink', 'r22:Shakes': 'drink',
  };
  const round10 = (n) => Math.round(n / 10) * 10;
  RESTAURANTS.forEach((r) => r.menu.forEach((sec) => {
    const tpl = CUSTOM[CUSTOM_MAP[`${r.id}:${sec.title}`]];
    if (!tpl) return;
    sec.items.forEach((it) => {
      it.custom = tpl.map((g) => ({
        id: g.id, title: g.title, type: g.type, max: g.max || 0, def: g.def || 0,
        options: g.options.filter((o) => !(o.nv && it.veg)).map((o) => ({ n: o.n, p: o.pct ? round10(it.price * o.pct) : o.p })),
      })).filter((g) => g.options.length);
    });
  }));

  window.FOODIE_DATA = { RESTAURANTS, CATEGORIES, COUPONS, LOCAL_FALLBACK, PHOTOS: P, U };
})();
