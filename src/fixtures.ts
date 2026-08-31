import type { Item, Traveler, TripConstraints } from "./types";

export const FAIRNESS_MIN_COVERAGE = 0.5;

export const DEMO_TRAVELERS: Traveler[] = [
  {
    id: "maya",
    name: "Maya",
    contribution: 700,
    preferredItemIds: ["act-spa", "food-tasting"]
  },
  {
    id: "alex",
    name: "Alex",
    contribution: 550,
    preferredItemIds: ["act-hike", "act-museum"]
  },
  {
    id: "sam",
    name: "Sam",
    contribution: 450,
    preferredItemIds: ["trans-bikes", "food-picnic"]
  }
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
    tags: ["outdoor", "relaxing"],
    itinerary: {
      day: 2,
      startMinutes: 420,
      durationMinutes: 180,
      location: "trailhead",
      capacity: 8,
      requiredTransportTags: ["trail-access"]
    }
  },
  {
    id: "act-zipline",
    name: "Canyon Zipline Tour",
    category: "activities",
    price: 180,
    tags: ["intense", "adventure"],
    itinerary: {
      day: 2,
      startMinutes: 600,
      durationMinutes: 120,
      location: "trailhead",
      capacity: 2,
      requiredTransportTags: ["trail-access"]
    }
  },
  {
    id: "act-spa",
    name: "Hot Springs Spa Day",
    category: "activities",
    price: 120,
    tags: ["relaxing", "wellness"],
    itinerary: {
      day: 2,
      startMinutes: 610,
      durationMinutes: 120,
      location: "riverside",
      capacity: 6,
      requiredTransportTags: []
    }
  },
  {
    id: "act-whitewater",
    name: "Whitewater Rafting",
    category: "activities",
    price: 150,
    tags: ["intense", "adventure", "water"],
    itinerary: {
      day: 2,
      startMinutes: 570,
      durationMinutes: 150,
      location: "riverside",
      capacity: 10,
      requiredTransportTags: []
    }
  },
  {
    id: "act-museum",
    name: "Local History Museum",
    category: "activities",
    price: 25,
    tags: ["culture", "relaxing"],
    itinerary: {
      day: 1,
      startMinutes: 660,
      durationMinutes: 90,
      location: "downtown",
      capacity: 30,
      requiredTransportTags: []
    }
  },
  {
    id: "food-tasting",
    name: "Farm-to-Table Tasting Menu",
    category: "food",
    price: 140,
    tags: ["dinner", "local"],
    itinerary: {
      day: 1,
      startMinutes: 1110,
      durationMinutes: 120,
      location: "downtown",
      capacity: 12,
      requiredTransportTags: []
    }
  },
  {
    id: "food-picnic",
    name: "Trailhead Picnic Basket",
    category: "food",
    price: 45,
    tags: ["lunch", "budget"],
    itinerary: {
      day: 2,
      startMinutes: 780,
      durationMinutes: 60,
      location: "trailhead",
      capacity: 6,
      requiredTransportTags: ["trail-access"]
    }
  },
  {
    id: "food-groceries",
    name: "Group Groceries Run",
    category: "food",
    price: 90,
    tags: ["self-catered", "budget"],
    itinerary: {
      day: 1,
      startMinutes: 900,
      durationMinutes: 60,
      location: "downtown",
      capacity: 12,
      requiredTransportTags: []
    }
  },
  {
    id: "trans-van",
    name: "Shared Van Rental (3 days)",
    category: "transport",
    price: 210,
    tags: ["group", "flexible"],
    providesTransportTags: ["road-access", "trail-access"]
  },
  {
    id: "trans-shuttle",
    name: "Airport Shuttle Passes",
    category: "transport",
    price: 75,
    tags: ["essential"],
    providesTransportTags: ["airport-transfer", "road-access"]
  },
  {
    id: "trans-bikes",
    name: "Mountain Bike Rentals",
    category: "transport",
    price: 90,
    tags: ["active", "outdoor"],
    providesTransportTags: ["trail-access"]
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

export type TripPreset = {
  id: string;
  name: string;
  description: string;
  prompt: string;
  constraints: TripConstraints;
};

export const TRIP_PRESETS: TripPreset[] = [
  {
    id: "balanced",
    name: "Balanced weekend",
    description: "Comfort, one special meal, gentle activities, and room to spare.",
    prompt:
      "Plan a fair weekend for Maya, Alex, and Sam. Keep the Riverside Cabin, avoid intense activities, include at least half of our preferences, and preserve the protected buffer.",
    constraints: { ...DEFAULT_CONSTRAINTS }
  },
  {
    id: "relaxed",
    name: "Relaxed escape",
    description: "Wellness and culture with a larger safety margin.",
    prompt:
      "Plan a relaxed group trip that keeps the Riverside Cabin, includes the spa and museum if possible, avoids intense activities, and leaves the full protected buffer untouched.",
    constraints: {
      buffer: 250,
      mustHaveItemIds: ["lodge-cabin"],
      vetoedItemIds: [],
      vetoedTags: ["intense"],
      preferredItemIds: ["act-spa", "act-museum", "food-tasting"]
    }
  },
  {
    id: "budget",
    name: "Budget first",
    description: "A low-cost base with essentials and maximum headroom.",
    prompt:
      "Build the lowest-cost fair trip using the Downtown Hostel, include practical food and airport transport, avoid luxury items, and keep at least $400 unspent.",
    constraints: {
      buffer: 400,
      mustHaveItemIds: ["lodge-hostel"],
      vetoedItemIds: [],
      vetoedTags: ["luxury"],
      preferredItemIds: ["food-picnic", "food-groceries", "trans-shuttle"]
    }
  }
];
