import type { Item, Traveler, TripConstraints } from "./types";

export const FAIRNESS_MIN_COVERAGE = 0.5;

export const DEMO_TRAVELERS: Traveler[] = [
  { id: "maya", name: "Maya", contribution: 700 },
  { id: "alex", name: "Alex", contribution: 550 },
  { id: "sam", name: "Sam", contribution: 450 }
];

export const DEMO_ITEMS: Item[] = [
  {
    id: "lodge-cabin",
    name: "Riverside Cabin",
    category: "lodging",
    price: 450,
    tags: ["cabin", "cozy", "scenic"]
  },
  {
    id: "lodge-resort",
    name: "Lakeside Resort Suite",
    category: "lodging",
    price: 900,
    tags: ["resort", "luxury"]
  },
  {
    id: "lodge-hostel",
    name: "Downtown Hostel Dorm",
    category: "lodging",
    price: 150,
    tags: ["budget", "social"]
  },
  {
    id: "act-hike",
    name: "Guided Sunrise Hike",
    category: "activities",
    price: 60,
    tags: ["outdoor", "relaxing"]
  },
  {
    id: "act-zipline",
    name: "Canyon Zipline Tour",
    category: "activities",
    price: 180,
    tags: ["intense", "adventure"]
  },
  {
    id: "act-spa",
    name: "Hot Springs Spa Day",
    category: "activities",
    price: 120,
    tags: ["relaxing", "wellness"]
  },
  {
    id: "act-whitewater",
    name: "Whitewater Rafting",
    category: "activities",
    price: 150,
    tags: ["intense", "adventure", "water"]
  },
  {
    id: "act-museum",
    name: "Local History Museum",
    category: "activities",
    price: 25,
    tags: ["culture", "relaxing"]
  },
  {
    id: "food-tasting",
    name: "Farm-to-Table Tasting Menu",
    category: "food",
    price: 140,
    tags: ["dinner", "local"]
  },
  {
    id: "food-picnic",
    name: "Trailhead Picnic Basket",
    category: "food",
    price: 45,
    tags: ["lunch", "budget"]
  },
  {
    id: "food-groceries",
    name: "Group Groceries Run",
    category: "food",
    price: 90,
    tags: ["self-catered", "budget"]
  },
  {
    id: "trans-van",
    name: "Shared Van Rental (3 days)",
    category: "transport",
    price: 210,
    tags: ["group", "flexible"]
  },
  {
    id: "trans-shuttle",
    name: "Airport Shuttle Passes",
    category: "transport",
    price: 75,
    tags: ["essential"]
  },
  {
    id: "trans-bikes",
    name: "Mountain Bike Rentals",
    category: "transport",
    price: 90,
    tags: ["active", "outdoor"]
  }
];

// Matches the plan's demo story: a $100 buffer, keeping the cabin, and
// vetoing intense activities. The human can edit every field below.
export const DEFAULT_CONSTRAINTS: TripConstraints = {
  buffer: 100,
  mustHaveItemIds: ["lodge-cabin"],
  vetoedItemIds: [],
  vetoedTags: ["intense"],
  preferredItemIds: ["act-spa", "food-tasting", "trans-bikes"]
};
