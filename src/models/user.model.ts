export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
}

export type AuthPayload = Omit<User, 'id'>;
