import bcrypt from "bcrypt";

const plainPassword = "admin123"; // Change this password if needed

async function generateHash() {
  try {
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    console.log("Plain Password :", plainPassword);
    console.log("Hashed Password:", hashedPassword);
  } catch (err) {
    console.error("Error generating hash:", err);
  } finally {
    process.exit();
  }
}

generateHash();