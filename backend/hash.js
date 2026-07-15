// hash.js — run this once to generate a hashed password, then delete it
import bcrypt from 'bcrypt';

const plainPassword = 'admin123'; // change this to whatever you want your admin password to be

const hashed = await bcrypt.hash(plainPassword, 10);
console.log(hashed);