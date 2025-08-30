import bcrypt from "bcryptjs";

async function validatePassword(plainPassword: string, hashedPassword: string) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

async function generatePassword(plainPassword: string) {
  return await bcrypt.hash(plainPassword, 10);
}

export { validatePassword, generatePassword };
