const unsplash = (id: string, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

export const IMAGES = {
  heroAthlete: unsplash('photo-1517836357463-d25dfeac3438', 1100),
  heroAlt: unsplash('photo-1583454110551-21f2fa2afe61', 900),
  gymInterior: unsplash('photo-1534438327276-14e5300c3a48', 1200),
  dumbbells: unsplash('photo-1581009146145-b5ef050c2e1e', 900),
  lifting: unsplash('photo-1599058917212-d750089bc07e', 1000),
  runner: unsplash('photo-1550345332-09e3ac987658', 1000),
  stretch: unsplash('photo-1518611012118-696072aa579a', 1000),
  femaleAthlete: unsplash('photo-1594737625785-a6cbdabd333c', 1000),
  foodBowl: unsplash('photo-1546069901-ba9599a7e63c', 900),
  salad: unsplash('photo-1512621776951-a57141f2eefd', 900),
  mealPrep: unsplash('photo-1490645935967-10de6ba17061', 900),
  smoothie: unsplash('photo-1553530666-ba11a7da3888', 800),
  auth: unsplash('photo-1571019613454-1cb2f99b2d8b', 1200),
  analyzer: unsplash('photo-1541534741688-6078c6bfb5c5', 1100),
};
