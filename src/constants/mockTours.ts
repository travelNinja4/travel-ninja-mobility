/**
 * Mock featured tours for the Explore screen until the tours API exists
 *
 * Fields mirror what an agency fills in on the agency dashboard's tour form
 * (basics, cover & gallery, itinerary, inclusions & policy, schedule & pricing),
 * plus what the platform derives (rating, reviews, seats left).
 */

export type TourCategory =
  "Nature" | "Heritage" | "Adventure" | "Beach" | "Cultural" | "Relaxation";

export interface ItineraryDay {
  title: string;
  location: string;
  description: string;
}

export interface Tour {
  id: string;
  title: string;
  /** "Place, State" as shown on the card. */
  destination: string;
  category: TourCategory;
  description: string;
  agency: string;
  guideName: string;

  /** Card-sized cover photo. */
  image: string;
  /** Large photos for the detail gallery, cover first. */
  gallery: string[];

  durationDays: number;
  /** ISO dates, YYYY-MM-DD. */
  departureDate: string;
  returnDate: string;
  /** Rupees per person. */
  price: number;
  capacity: number;
  seatsLeft: number;

  /** One entry per day, in order. */
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  cancellationPolicy: string;

  rating: number;
  reviewCount: number;
}

// Cards: w=900 covers a full-width phone column at 3x and a web grid cell at 2x.
// Gallery: w=1600 for the full-bleed hero on desktop.
const unsplash = (id: string, width = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=75`;
const gallery = (...ids: string[]) => ids.map((id) => unsplash(id, 1600));

const PHOTO = {
  mistyPeaks: "1506905925346-21bda4d32df4",
  snowTrail: "1626621341517-bbf3d9990a23",
  himalayaStupa: "1544735716-392fe2489ffa",
  backwaters: "1602216056096-3b40cc0c9944",
  houseboat: "1593693397690-362cb9666fc2",
  hawaMahal: "1477587458883-47145ed94245",
  goldenFort: "1599661046289-e31897846e41",
  goaBeach: "1512343879784-a960bf40e7f2",
  palmBeach: "1580741186862-c5d0bf2aff33",
  ladakhRoad: "1586016413664-864c0dd76f53",
  tajMahal: "1524492412937-b28074a5d7da",
} as const;

export const mockTours: readonly Tour[] = [
  {
    id: "coorg-weekend-escape",
    title: "Coorg Weekend Escape",
    destination: "Coorg, Karnataka",
    category: "Nature",
    description:
      "Coffee plantations, misty hills, and riverside stays. A restorative weekend for couples and small groups.",
    agency: "Wanderly Travels",
    guideName: "Priya Nair",
    image: unsplash(PHOTO.mistyPeaks),
    gallery: gallery(PHOTO.mistyPeaks, PHOTO.snowTrail, PHOTO.himalayaStupa),
    durationDays: 3,
    departureDate: "2027-01-15",
    returnDate: "2027-01-17",
    price: 12500,
    capacity: 16,
    seatsLeft: 4,
    itinerary: [
      {
        title: "Arrival & plantation walk",
        location: "Madikeri",
        description: "Check in to the estate homestay, then a guided walk through the coffee rows.",
      },
      {
        title: "Abbey Falls & Raja's Seat",
        location: "Madikeri",
        description: "Morning at the falls, sunset over the valley from Raja's Seat.",
      },
      {
        title: "Dubare & departure",
        location: "Dubare",
        description: "Riverside breakfast and the elephant camp before the drive back.",
      },
    ],
    inclusions: ["2 nights homestay", "Breakfast and dinner", "Local transport", "Plantation tour"],
    exclusions: ["Travel to Coorg", "Lunch", "Personal expenses"],
    cancellationPolicy:
      "Full refund up to 7 days before departure. 50% refund up to 48 hours before.",
    rating: 4.8,
    reviewCount: 42,
  },
  {
    id: "alleppey-houseboat-retreat",
    title: "Alleppey Houseboat Retreat",
    destination: "Alleppey, Kerala",
    category: "Relaxation",
    description:
      "Drift through Kerala's backwaters on a private houseboat, with village stops and fresh-caught Kerala meals.",
    agency: "Backwater Trails",
    guideName: "Anil Varghese",
    image: unsplash(PHOTO.backwaters),
    gallery: gallery(PHOTO.backwaters, PHOTO.houseboat),
    durationDays: 4,
    departureDate: "2027-01-22",
    returnDate: "2027-01-25",
    price: 18900,
    capacity: 12,
    seatsLeft: 7,
    itinerary: [
      {
        title: "Arrival in Alleppey",
        location: "Alleppey",
        description: "Transfer from Kochi and an evening by the beach.",
      },
      {
        title: "Board the houseboat",
        location: "Vembanad Lake",
        description: "Cruise the main canals; lunch cooked on board.",
      },
      {
        title: "Village backwaters",
        location: "Kuttanad",
        description: "Canoe through narrow canals and visit a coir-making village.",
      },
      {
        title: "Departure",
        location: "Kochi",
        description: "Breakfast on deck, then drop-off at Kochi airport.",
      },
    ],
    inclusions: ["1 night houseboat", "2 nights resort", "All meals on board", "Airport transfers"],
    exclusions: ["Flights", "Alcoholic drinks", "Personal expenses"],
    cancellationPolicy: "Full refund up to 10 days before departure.",
    rating: 4.9,
    reviewCount: 87,
  },
  {
    id: "pink-city-heritage-walk",
    title: "Pink City Heritage Walk",
    destination: "Jaipur, Rajasthan",
    category: "Heritage",
    description:
      "Palaces, forts and bazaars of Jaipur with a historian guide, ending with dinner in a haveli courtyard.",
    agency: "Royal Routes",
    guideName: "Rohit Singh",
    image: unsplash(PHOTO.hawaMahal),
    gallery: gallery(PHOTO.hawaMahal, PHOTO.goldenFort),
    durationDays: 3,
    departureDate: "2027-02-05",
    returnDate: "2027-02-07",
    price: 14200,
    capacity: 20,
    seatsLeft: 11,
    itinerary: [
      {
        title: "Old City & Hawa Mahal",
        location: "Jaipur",
        description: "Walk the old city, Hawa Mahal and the City Palace.",
      },
      {
        title: "Amber Fort",
        location: "Amer",
        description: "Morning at Amber Fort, afternoon block-printing workshop.",
      },
      {
        title: "Bazaars & farewell",
        location: "Jaipur",
        description: "Johari Bazaar, then a farewell lunch.",
      },
    ],
    inclusions: ["2 nights heritage hotel", "Breakfast", "Monument entry fees", "Historian guide"],
    exclusions: ["Travel to Jaipur", "Lunch and dinner", "Camera fees"],
    cancellationPolicy: "Full refund up to 7 days before departure.",
    rating: 4.7,
    reviewCount: 63,
  },
  {
    id: "goa-beach-hopper",
    title: "Goa Beach Hopper",
    destination: "North Goa, Goa",
    category: "Beach",
    description:
      "Four days of North Goa's best beaches, a sunset cruise on the Mandovi and Old Goa's churches.",
    agency: "Coastline Co.",
    guideName: "Meera D'Souza",
    image: unsplash(PHOTO.goaBeach),
    gallery: gallery(PHOTO.goaBeach, PHOTO.palmBeach),
    durationDays: 4,
    departureDate: "2027-01-08",
    returnDate: "2027-01-11",
    price: 15800,
    capacity: 18,
    seatsLeft: 2,
    itinerary: [
      {
        title: "Arrival",
        location: "Panaji",
        description: "Check in and an evening walk through Fontainhas.",
      },
      {
        title: "North Goa beaches",
        location: "Anjuna & Vagator",
        description: "Beach hopping with lunch at a shack and Chapora Fort at sunset.",
      },
      {
        title: "Old Goa & river cruise",
        location: "Old Goa",
        description: "Basilica of Bom Jesus, then a sunset cruise on the Mandovi.",
      },
      {
        title: "Departure",
        location: "Panaji",
        description: "Free morning, then drop-off at the airport.",
      },
    ],
    inclusions: ["3 nights beach resort", "Breakfast", "Sunset cruise", "Scooter for 2 days"],
    exclusions: ["Flights", "Water sports", "Personal expenses"],
    cancellationPolicy: "Full refund up to 7 days before departure.",
    rating: 4.6,
    reviewCount: 120,
  },
  {
    id: "ladakh-road-expedition",
    title: "Ladakh Road Expedition",
    destination: "Leh, Ladakh",
    category: "Adventure",
    description:
      "A week on the high passes of Ladakh by SUV: Khardung La, Nubra's dunes and the blue of Pangong Tso.",
    agency: "High Pass Adventures",
    guideName: "Tenzin Dorje",
    image: unsplash(PHOTO.ladakhRoad),
    gallery: gallery(PHOTO.ladakhRoad, PHOTO.himalayaStupa, PHOTO.snowTrail),
    durationDays: 7,
    departureDate: "2027-06-04",
    returnDate: "2027-06-10",
    price: 38500,
    capacity: 10,
    seatsLeft: 6,
    itinerary: [
      {
        title: "Arrive & acclimatise",
        location: "Leh",
        description: "Rest day at altitude; short evening walk to Leh market.",
      },
      {
        title: "Monasteries",
        location: "Thiksey & Hemis",
        description: "Gentle day visiting the monasteries around Leh.",
      },
      {
        title: "Khardung La to Nubra",
        location: "Nubra Valley",
        description: "Cross Khardung La and camp among the Hunder dunes.",
      },
      {
        title: "Nubra Valley",
        location: "Turtuk",
        description: "Day trip to Turtuk village near the Line of Control.",
      },
      {
        title: "Shyok route to Pangong",
        location: "Pangong Tso",
        description: "Drive along the Shyok river to the lake camp.",
      },
      {
        title: "Pangong to Leh",
        location: "Chang La",
        description: "Sunrise at the lake, back to Leh via Chang La.",
      },
      {
        title: "Departure",
        location: "Leh",
        description: "Airport drop-off.",
      },
    ],
    inclusions: ["6 nights hotels & camps", "All meals", "SUV with driver", "Inner line permits"],
    exclusions: ["Flights to Leh", "Oxygen cylinders", "Personal expenses"],
    cancellationPolicy: "Full refund up to 21 days before departure. No refund within 7 days.",
    rating: 4.9,
    reviewCount: 54,
  },
  {
    id: "golden-fort-desert-camp",
    title: "Golden Fort & Desert Camp",
    destination: "Jaisalmer, Rajasthan",
    category: "Cultural",
    description:
      "Live inside the living fort of Jaisalmer, then a night under the stars at a Thar desert camp with folk music.",
    agency: "Dune Wanderers",
    guideName: "Kailash Bhati",
    image: unsplash(PHOTO.goldenFort),
    gallery: gallery(PHOTO.goldenFort, PHOTO.hawaMahal),
    durationDays: 3,
    departureDate: "2027-02-12",
    returnDate: "2027-02-14",
    price: 11900,
    capacity: 16,
    seatsLeft: 9,
    itinerary: [
      {
        title: "Jaisalmer Fort",
        location: "Jaisalmer",
        description: "Walk the fort lanes, havelis and Jain temples.",
      },
      {
        title: "Into the Thar",
        location: "Sam Sand Dunes",
        description: "Camel ride at sunset and folk music at the camp.",
      },
      {
        title: "Kuldhara & departure",
        location: "Kuldhara",
        description: "The abandoned village at dawn, then back to Jaisalmer.",
      },
    ],
    inclusions: ["1 night fort hotel", "1 night desert camp", "Meals at camp", "Camel safari"],
    exclusions: ["Travel to Jaisalmer", "Jeep safari", "Personal expenses"],
    cancellationPolicy: "Full refund up to 7 days before departure.",
    rating: 4.5,
    reviewCount: 38,
  },
  {
    id: "himalayan-snow-trek",
    title: "Himalayan Snow Trek",
    destination: "Manali, Himachal Pradesh",
    category: "Adventure",
    description:
      "A beginner-friendly snow trek above Manali through cedar forests to a camp with views of the Pir Panjal range.",
    agency: "Summit Trails",
    guideName: "Arjun Thakur",
    image: unsplash(PHOTO.snowTrail),
    gallery: gallery(PHOTO.snowTrail, PHOTO.mistyPeaks, PHOTO.himalayaStupa),
    durationDays: 5,
    departureDate: "2027-01-29",
    returnDate: "2027-02-02",
    price: 21500,
    capacity: 14,
    seatsLeft: 5,
    itinerary: [
      {
        title: "Arrival",
        location: "Manali",
        description: "Gear check and briefing at the base hotel.",
      },
      {
        title: "Forest trail",
        location: "Sethan",
        description: "Trek through cedar forest to the first camp.",
      },
      {
        title: "Snow line",
        location: "Hampta base",
        description: "Climb to the snow line; snowshoe basics.",
      },
      {
        title: "Summit day",
        location: "Pir Panjal viewpoint",
        description: "Early start to the viewpoint and back to camp.",
      },
      {
        title: "Descent",
        location: "Manali",
        description: "Trek down and celebrate in old Manali.",
      },
    ],
    inclusions: ["Tents & sleeping bags", "All meals on trek", "Certified trek leader", "Permits"],
    exclusions: ["Travel to Manali", "Personal trekking gear", "Porter for personal bags"],
    cancellationPolicy: "Full refund up to 14 days before departure.",
    rating: 4.8,
    reviewCount: 71,
  },
  {
    id: "taj-mahal-sunrise",
    title: "Taj Mahal Sunrise Tour",
    destination: "Agra, Uttar Pradesh",
    category: "Heritage",
    description:
      "See the Taj Mahal at first light before the crowds, then Agra Fort and Mehtab Bagh across the Yamuna.",
    agency: "Heritage India Tours",
    guideName: "Sameer Khan",
    image: unsplash(PHOTO.tajMahal),
    gallery: gallery(PHOTO.tajMahal),
    durationDays: 2,
    departureDate: "2027-01-10",
    returnDate: "2027-01-11",
    price: 8900,
    capacity: 24,
    seatsLeft: 14,
    itinerary: [
      {
        title: "Agra Fort & Mehtab Bagh",
        location: "Agra",
        description: "Afternoon at Agra Fort, sunset view of the Taj from Mehtab Bagh.",
      },
      {
        title: "Taj Mahal at sunrise",
        location: "Agra",
        description: "Enter at opening time, breakfast, then departure.",
      },
    ],
    inclusions: ["1 night hotel", "Breakfast", "Monument entry fees", "Licensed guide"],
    exclusions: ["Travel to Agra", "Lunch and dinner", "Personal expenses"],
    cancellationPolicy: "Full refund up to 3 days before departure.",
    rating: 4.7,
    reviewCount: 156,
  },
];

export const findMockTour = (id: string): Tour | undefined =>
  mockTours.find((tour) => tour.id === id);
