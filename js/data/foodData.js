/**
 * BiteWise — Food Items Mock Dataset
 * 
 * Contains realistic multi-platform menu items, delivery charges, platform fees,
 * discounts, and restaurant locations to demonstrate accurate price comparison.
 */

export const foodItems = [
  {
    id: "dish-101",
    name: "Royal Chicken Dum Biryani",
    category: "Biryani",
    cuisine: "Mughlai / Hyderabadi",
    isVeg: false,
    rating: 4.6,
    ratingCount: 2450,
    description: "Slow-cooked succulent chicken pieces layered with aromatic long-grain basmati rice and signature spices.",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-001",
      name: "Behrouz Biryani",
      location: "Civil Lines, Meerut, UP",
      distanceKm: 3.4
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 380,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 50,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 395,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 30,
        estimatedDeliveryTime: "25 mins",
        deliveryTimeMins: 25,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 360,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 20,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-102",
    name: "Farmhouse Cheese Burst Pizza",
    category: "Pizza",
    cuisine: "Italian",
    isVeg: true,
    rating: 4.4,
    ratingCount: 3120,
    description: "Delightful combination of grilled onions, crisp capsicum, fresh tomatoes, and button mushrooms on a molten cheese crust.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-002",
      name: "Domino's Pizza",
      location: "Abu Lane, Meerut, UP",
      distanceKm: 2.1
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 429,
        deliveryCharge: 45,
        platformFee: 6,
        discount: 0,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 429,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 50,
        estimatedDeliveryTime: "24 mins",
        deliveryTimeMins: 24,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 439,
        deliveryCharge: 25,
        platformFee: 4,
        discount: 30,
        estimatedDeliveryTime: "32 mins",
        deliveryTimeMins: 32,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-103",
    name: "Crispy Veg Whopper Double Patty",
    category: "Burger",
    cuisine: "American / Fast Food",
    isVeg: true,
    rating: 4.3,
    ratingCount: 1890,
    description: "Our signature double crispy veg patty loaded with creamy mayo, crunchy lettuce, and sliced onions in a toasted sesame bun.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-003",
      name: "Burger King",
      location: "Shopprix Mall, Meerut, UP",
      distanceKm: 1.8
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 199,
        deliveryCharge: 35,
        platformFee: 6,
        discount: 25,
        estimatedDeliveryTime: "20 mins",
        deliveryTimeMins: 20,
        restaurantLocation: "Shopprix Mall, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 209,
        deliveryCharge: 30,
        platformFee: 5,
        discount: 15,
        estimatedDeliveryTime: "18 mins",
        deliveryTimeMins: 18,
        restaurantLocation: "Shopprix Mall, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 189,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 0,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Shopprix Mall, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-104",
    name: "Steamed Chicken Darjeeling Momos (8 Pcs)",
    category: "Momos",
    cuisine: "Tibetan / Asian",
    isVeg: false,
    rating: 4.5,
    ratingCount: 1540,
    description: "Juicy minced chicken infused with herbs and ginger stuffed in paper-thin dough, served with fiery spicy red chutney.",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-004",
      name: "Wow! Momo",
      location: "Civil Lines, Meerut, UP",
      distanceKm: 2.9
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 239,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 30,
        estimatedDeliveryTime: "25 mins",
        deliveryTimeMins: 25,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 239,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 45,
        estimatedDeliveryTime: "20 mins",
        deliveryTimeMins: 20,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 229,
        deliveryCharge: 30,
        platformFee: 4,
        discount: 10,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-105",
    name: "Classic Chicken Tikka Kathi Roll",
    category: "Rolls",
    cuisine: "North Indian / Street Food",
    isVeg: false,
    rating: 4.4,
    ratingCount: 2210,
    description: "Smoky tandoori chicken tikka rolled in a flakey golden laccha paratha with mint mayo and pickled onions.",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-005",
      name: "Faasos",
      location: "Civil Lines, Meerut, UP",
      distanceKm: 3.0
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 249,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 20,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 259,
        deliveryCharge: 30,
        platformFee: 5,
        discount: 30,
        estimatedDeliveryTime: "22 mins",
        deliveryTimeMins: 22,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 229,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 15,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-106",
    name: "Creamy White Sauce Alfredo Pasta",
    category: "Pasta",
    cuisine: "Italian",
    isVeg: true,
    rating: 4.2,
    ratingCount: 980,
    description: "Penne pasta tossed in rich garlic parmesan cream sauce, seasoned with black pepper, oregano, and sautéed bell peppers.",
    image: "https://images.unsplash.com/photo-1621996346565-e3d5d6281084?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-006",
      name: "Firangi Bake",
      location: "Abu Lane, Meerut, UP",
      distanceKm: 2.7
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 289,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 35,
        estimatedDeliveryTime: "32 mins",
        deliveryTimeMins: 32,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 299,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 25,
        estimatedDeliveryTime: "26 mins",
        deliveryTimeMins: 26,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 265,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 10,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-107",
    name: "Special Paneer Hyderabadi Biryani",
    category: "Biryani",
    cuisine: "Hyderabadi",
    isVeg: true,
    rating: 4.5,
    ratingCount: 1780,
    description: "Char-grilled marinated paneer cubes layered with saffron spiced basmati rice, served with salan and raita.",
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-007",
      name: "Meghana Foods",
      location: "Begum Bridge, Meerut, UP",
      distanceKm: 1.5
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 320,
        deliveryCharge: 45,
        platformFee: 6,
        discount: 40,
        estimatedDeliveryTime: "25 mins",
        deliveryTimeMins: 25,
        restaurantLocation: "Begum Bridge, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 330,
        deliveryCharge: 40,
        platformFee: 5,
        discount: 20,
        estimatedDeliveryTime: "22 mins",
        deliveryTimeMins: 22,
        restaurantLocation: "Begum Bridge, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 310,
        deliveryCharge: 35,
        platformFee: 4,
        discount: 0,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Begum Bridge, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-108",
    name: "McSpicy Chicken Burger",
    category: "Burger",
    cuisine: "American / Fast Food",
    isVeg: false,
    rating: 4.4,
    ratingCount: 3450,
    description: "Tender, juicy chicken patty coated in spicy batter, topped with fresh lettuce and mayo inside a toasted bun.",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-008",
      name: "McDonald's",
      location: "Shopprix Mall, Delhi Road, Meerut, UP",
      distanceKm: 2.4
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 195,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 20,
        estimatedDeliveryTime: "24 mins",
        deliveryTimeMins: 24,
        restaurantLocation: "Shopprix Mall, Delhi Road, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 190,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 30,
        estimatedDeliveryTime: "20 mins",
        deliveryTimeMins: 20,
        restaurantLocation: "Shopprix Mall, Delhi Road, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 200,
        deliveryCharge: 25,
        platformFee: 4,
        discount: 10,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Shopprix Mall, Delhi Road, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-109",
    name: "Margherita Supreme Cheese Burst Pizza",
    category: "Pizza",
    cuisine: "Italian",
    isVeg: true,
    rating: 4.3,
    ratingCount: 1650,
    description: "Classic pizza with San Marzano style herb tomato sauce, loaded with molten 100% mozzarella and basil.",
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-009",
      name: "Ovenstory Pizza",
      location: "Civil Lines, Meerut, UP",
      distanceKm: 3.1
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 279,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 30,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 289,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 20,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 249,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 0,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-110",
    name: "Belgian Dark Chocolate Overload Waffle",
    category: "Dessert",
    cuisine: "Desserts / Bakery",
    isVeg: true,
    rating: 4.7,
    ratingCount: 2900,
    description: "Crispy freshly baked warm waffle smothered with rich melted Belgian dark chocolate ganache and chocolate chips.",
    image: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-010",
      name: "The Belgian Waffle Co.",
      location: "Abu Lane, Meerut, UP",
      distanceKm: 1.9
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 165,
        deliveryCharge: 35,
        platformFee: 6,
        discount: 15,
        estimatedDeliveryTime: "22 mins",
        deliveryTimeMins: 22,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 165,
        deliveryCharge: 30,
        platformFee: 5,
        discount: 25,
        estimatedDeliveryTime: "18 mins",
        deliveryTimeMins: 18,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 155,
        deliveryCharge: 30,
        platformFee: 4,
        discount: 0,
        estimatedDeliveryTime: "25 mins",
        deliveryTimeMins: 25,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-111",
    name: "Paneer Butter Masala Combo with Naan",
    category: "North Indian",
    cuisine: "North Indian / Mughlai",
    isVeg: true,
    rating: 4.6,
    ratingCount: 1420,
    description: "Rich cottage cheese cooked in creamy tomato butter gravy, served with 2 freshly baked butter naans.",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-011",
      name: "Punjab Grill",
      location: "Civil Lines, Meerut, UP",
      distanceKm: 2.8
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 280,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 40,
        estimatedDeliveryTime: "25 mins",
        deliveryTimeMins: 25,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 275,
        deliveryCharge: 30,
        platformFee: 5,
        discount: 30,
        estimatedDeliveryTime: "22 mins",
        deliveryTimeMins: 22,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 299,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 10,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-112",
    name: "Spicy Tandoori Chicken Pizza",
    category: "Pizza",
    cuisine: "Italian-Indian Fusion",
    isVeg: false,
    rating: 4.5,
    ratingCount: 2340,
    description: "Smoky tandoori chicken, caramelized onions, bell peppers, and paneer on a spiced red sauce base with mozzarella.",
    image: "https://images.unsplash.com/photo-1535920527894-b400006f5ffb?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-012",
      name: "Pizza Hut",
      location: "Abu Lane, Meerut, UP",
      distanceKm: 4.2
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 449,
        deliveryCharge: 50,
        platformFee: 7,
        discount: 60,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 459,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 50,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 439,
        deliveryCharge: 30,
        platformFee: 5,
        discount: 0,
        estimatedDeliveryTime: "40 mins",
        deliveryTimeMins: 40,
        restaurantLocation: "Abu Lane, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-113",
    name: "Non-Veg Supreme Pizza",
    category: "Pizza",
    cuisine: "Italian",
    isVeg: false,
    rating: 4.6,
    ratingCount: 2890,
    description: "Loaded with BBQ chicken, pork sausage, pepperoni, bacon, onions, and mozzarella on a signature tomato base.",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07f4ee?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-013",
      name: "Chicago Pizza Pie",
      location: "Modipuram, Meerut, UP",
      distanceKm: 2.3
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 469,
        deliveryCharge: 45,
        platformFee: 7,
        discount: 45,
        estimatedDeliveryTime: "32 mins",
        deliveryTimeMins: 32,
        restaurantLocation: "Modipuram, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 479,
        deliveryCharge: 35,
        platformFee: 6,
        discount: 35,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Modipuram, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 449,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 20,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Modipuram, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-114",
    name: "Paneer & Corn Deluxe Pizza",
    category: "Pizza",
    cuisine: "Italian",
    isVeg: true,
    rating: 4.4,
    ratingCount: 1760,
    description: "Creamy corn kernels, paneer cubes, fresh mushrooms, and colored capsicums topped with extra cheese.",
    image: "https://images.unsplash.com/photo-1571407-918b36231a19?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-014",
      name: "Jumbo's Pizza",
      location: "Saket, Meerut, UP",
      distanceKm: 3.5
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 379,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 40,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Saket, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 389,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 30,
        estimatedDeliveryTime: "26 mins",
        deliveryTimeMins: 26,
        restaurantLocation: "Saket, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 349,
        deliveryCharge: 30,
        platformFee: 4,
        discount: 15,
        estimatedDeliveryTime: "32 mins",
        deliveryTimeMins: 32,
        restaurantLocation: "Saket, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-115",
    name: "Classic Chicken Tikka Burger",
    category: "Burger",
    cuisine: "Indian Fusion",
    isVeg: false,
    rating: 4.5,
    ratingCount: 2110,
    description: "Grilled marinated chicken tikka patty with cucumber, tomato, and mint yogurt sauce in a sesame bun.",
    image: "https://images.unsplash.com/photo-1585238341710-4913a4ef9d6e?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-015",
      name: "Theobroma Cacao",
      location: "Civil Lines, Meerut, UP",
      distanceKm: 2.6
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 279,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 35,
        estimatedDeliveryTime: "25 mins",
        deliveryTimeMins: 25,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 289,
        deliveryCharge: 30,
        platformFee: 5,
        discount: 40,
        estimatedDeliveryTime: "21 mins",
        deliveryTimeMins: 21,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 259,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 0,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Civil Lines, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-116",
    name: "Double Cheese & Bacon Burger",
    category: "Burger",
    cuisine: "American / Fast Food",
    isVeg: false,
    rating: 4.4,
    ratingCount: 1950,
    description: "Juicy beef patty stacked with double melted cheddar cheese, crispy bacon strips, and special sauce.",
    image: "https://images.unsplash.com/photo-1561758033-d89a0ad1d128?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-016",
      name: "Byg Byg Burger",
      location: "Meerut Cantt, Meerut, UP",
      distanceKm: 1.2
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 349,
        deliveryCharge: 30,
        platformFee: 5,
        discount: 30,
        estimatedDeliveryTime: "20 mins",
        deliveryTimeMins: 20,
        restaurantLocation: "Meerut Cantt, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 359,
        deliveryCharge: 25,
        platformFee: 4,
        discount: 50,
        estimatedDeliveryTime: "18 mins",
        deliveryTimeMins: 18,
        restaurantLocation: "Meerut Cantt, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 329,
        deliveryCharge: 20,
        platformFee: 3,
        discount: 10,
        estimatedDeliveryTime: "22 mins",
        deliveryTimeMins: 22,
        restaurantLocation: "Meerut Cantt, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-117",
    name: "Paneer Masala Veg Burger",
    category: "Burger",
    cuisine: "Indian Fusion",
    isVeg: true,
    rating: 4.3,
    ratingCount: 1320,
    description: "Crispy paneer fritter patty with green chutney, sliced cucumber, and tomato in a soft brioche bun.",
    image: "https://images.unsplash.com/photo-1571115764595-644a262f30b7?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-017",
      name: "Meals on Cloud",
      location: "Ganga Nagar, Meerut, UP",
      distanceKm: 3.8
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 219,
        deliveryCharge: 45,
        platformFee: 6,
        discount: 25,
        estimatedDeliveryTime: "32 mins",
        deliveryTimeMins: 32,
        restaurantLocation: "Ganga Nagar, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 229,
        deliveryCharge: 40,
        platformFee: 5,
        discount: 35,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Ganga Nagar, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 199,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 10,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Ganga Nagar, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-118",
    name: "Triple Delight Mega Burger",
    category: "Burger",
    cuisine: "American / Fast Food",
    isVeg: false,
    rating: 4.6,
    ratingCount: 2780,
    description: "Towering burger with triple beef patties, triple cheddar, lettuce, tomato, pickles, onions, and special BBQ sauce.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-018",
      name: "Smoke House Deli",
      location: "Shastri Nagar, Meerut, UP",
      distanceKm: 3.2
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 399,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 40,
        estimatedDeliveryTime: "28 mins",
        deliveryTimeMins: 28,
        restaurantLocation: "Shastri Nagar, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 409,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 30,
        estimatedDeliveryTime: "24 mins",
        deliveryTimeMins: 24,
        restaurantLocation: "Shastri Nagar, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 379,
        deliveryCharge: 30,
        platformFee: 4,
        discount: 0,
        estimatedDeliveryTime: "32 mins",
        deliveryTimeMins: 32,
        restaurantLocation: "Shastri Nagar, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  },
  {
    id: "dish-119",
    name: "BBQ Chicken & Mushroom Pizza",
    category: "Pizza",
    cuisine: "Italian",
    isVeg: false,
    rating: 4.5,
    ratingCount: 2010,
    description: "Smoky BBQ sauce base with grilled chicken chunks, sautéed mushrooms, red onions, and mozzarella cheese.",
    image: "https://images.unsplash.com/photo-1503050487149-e64b2ba09ee1?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-019",
      name: "Craft Pizzeria",
      location: "Mangal Pandey Nagar, Meerut, UP",
      distanceKm: 2.8
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 419,
        deliveryCharge: 40,
        platformFee: 6,
        discount: 35,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Mangal Pandey Nagar, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 429,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 45,
        estimatedDeliveryTime: "26 mins",
        deliveryTimeMins: 26,
        restaurantLocation: "Mangal Pandey Nagar, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "eatsure",
        platformName: "EatSure",
        foodPrice: 399,
        deliveryCharge: 0,
        platformFee: 0,
        discount: 15,
        estimatedDeliveryTime: "33 mins",
        deliveryTimeMins: 33,
        restaurantLocation: "Mangal Pandey Nagar, Meerut, UP",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  },
  {
    id: "dish-120",
    name: "Spicy Peri Peri Chicken Burger",
    category: "Burger",
    cuisine: "Portuguese-Indian Fusion",
    isVeg: false,
    rating: 4.4,
    ratingCount: 1680,
    description: "Fiery peri peri marinated chicken breast with coleslaw, chili mayo, and crispy fried onions.",
    image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=600&auto=format&fit=crop&q=80",
    restaurant: {
      id: "rest-020",
      name: "Nando's Peri-Peri",
      location: "Era Mall, Delhi Road, Meerut, UP",
      distanceKm: 4.5
    },
    platforms: [
      {
        platformId: "zomato",
        platformName: "Zomato",
        foodPrice: 319,
        deliveryCharge: 50,
        platformFee: 7,
        discount: 40,
        estimatedDeliveryTime: "35 mins",
        deliveryTimeMins: 35,
        restaurantLocation: "Era Mall, Delhi Road, Meerut, UP",
        orderUrl: "https://www.zomato.com"
      },
      {
        platformId: "swiggy",
        platformName: "Swiggy",
        foodPrice: 329,
        deliveryCharge: 45,
        platformFee: 6,
        discount: 50,
        estimatedDeliveryTime: "30 mins",
        deliveryTimeMins: 30,
        restaurantLocation: "Era Mall, Delhi Road, Meerut, UP",
        orderUrl: "https://www.swiggy.com"
      },
      {
        platformId: "magicpin",
        platformName: "Magicpin",
        foodPrice: 299,
        deliveryCharge: 35,
        platformFee: 5,
        discount: 20,
        estimatedDeliveryTime: "38 mins",
        deliveryTimeMins: 38,
        restaurantLocation: "Era Mall, Delhi Road, Meerut, UP",
        orderUrl: "https://magicpin.in"
      }
    ]
  }
];
