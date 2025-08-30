declare global {
  namespace Express {
    interface User {
      id: number;
      name: string;
      email: string;
      password_hash: string;
      membership_status: boolean;
      is_admin: boolean;
      created_at: Date;
    }
  }
}
export {};
