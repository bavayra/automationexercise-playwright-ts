export interface UserPayload {
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  birth_date: string;
  birth_month: string;
  birth_year: string;
  firstname: string;
  lastname: string; 
  company: string;
  address1: string;
  address2: string;
  country: string;
  zipcode: string;
  state: string;
  city: string;
  mobile_number: string;
  newsletter: boolean;
  special_offers: boolean;
}

export function createRandomUser(overrides: Partial<UserPayload> = {}): UserPayload {
  const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;

  return {
    name: `Alix Test ${uniqueSuffix}`,
    email: `alix.qa.${uniqueSuffix}@example.com`,
    password: 'StrongPassword123!',
    title: 'Mrs',
    birth_date: '24',
    birth_month: 'September',
    birth_year: '1995',
    firstname: 'Alix',
    lastname: 'Test',
    company: 'QA Portfolio',
    address1: 'Vinohradska 120',
    address2: 'Apt 4',
    country: 'Canada',
    zipcode: '12000',
    state: 'Ontario',
    city: 'Toronto',
    mobile_number: '+420123456789',
  	newsletter: false,
  	special_offers: false,
    ...overrides,
  };
}