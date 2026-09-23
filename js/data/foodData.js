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
      location: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
      location: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
      location: "HSR Layout, Bangalore",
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
        restaurantLocation: "HSR Layout, Bangalore",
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
        restaurantLocation: "HSR Layout, Bangalore",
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
        restaurantLocation: "HSR Layout, Bangalore",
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
      location: "BTM Layout, Bangalore",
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
        restaurantLocation: "BTM Layout, Bangalore",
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
        restaurantLocation: "BTM Layout, Bangalore",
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
        restaurantLocation: "BTM Layout, Bangalore",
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
      location: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
      location: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
      location: "Koramangala 5th Block, Bangalore",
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
        restaurantLocation: "Koramangala 5th Block, Bangalore",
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
        restaurantLocation: "Koramangala 5th Block, Bangalore",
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
        restaurantLocation: "Koramangala 5th Block, Bangalore",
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
      location: "Forum Mall, Koramangala, Bangalore",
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
        restaurantLocation: "Forum Mall, Koramangala, Bangalore",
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
        restaurantLocation: "Forum Mall, Koramangala, Bangalore",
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
        restaurantLocation: "Forum Mall, Koramangala, Bangalore",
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
      location: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
      location: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
        restaurantLocation: "Koramangala, Bangalore",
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
      location: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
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
        restaurantLocation: "Indiranagar, Bangalore",
        orderUrl: "https://www.eatsure.com"
      }
    ]
  }
];
