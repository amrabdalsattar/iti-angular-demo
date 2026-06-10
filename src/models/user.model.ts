export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export type AuthPayload = Omit<User, 'id'>;
