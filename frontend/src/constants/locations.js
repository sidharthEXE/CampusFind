export const CAMPUS_LOCATION_GROUPS = [
  {
    label: 'Main Campus Locations',
    locations: [
      'Food Court',
      'Canteen 1',
      'Veg Canteen',
      'Main Library',
      'Central Library – Ground Floor',
      'Central Library – First Floor',
      'Central Library – Second Floor',
    ],
  },
  {
    label: 'University Buildings',
    locations: [
      'University Building 1',
      'University Building 2',
      'University Building 3',
      'University Building 4',
      'University Building 5',
      'University Building 6',
      'University Building 7',
    ],
  },
  {
    label: 'Entry and Exit Points',
    locations: [
      'Main Gate (Gate 1)',
      'Back Gate (Gate 2)',
    ],
  },
  {
    label: 'Other Campus Locations',
    locations: [
      'Main Auditorium',
      'Sports Complex',
      'Sports Ground',
      'Playground',
      "Boys' Hostel",
      "Girls' Hostel",
      'Hostel Parking Area',
      'Main Parking Area',
      'Reception Area',
      'Administrative Office',
      'Examination Department',
      'Computer Laboratory',
      'Science Laboratory',
      'Seminar Hall',
      'Classroom',
      'Campus Garden',
      'Common Sitting Area',
      'University Courtyard',
    ],
  },
];

export const ALL_CAMPUS_LOCATIONS = CAMPUS_LOCATION_GROUPS.flatMap((g) => g.locations);
