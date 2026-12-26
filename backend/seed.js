const bcrypt = require("bcryptjs");
const User = require("./models/User");

const demoUsers = [
    {
        name: "Admin User",
        email: "admin@medimind.com",
        password: "admin123",
        role: "admin"
    },
    {
        name: "Pharmacist User",
        email: "pharmacist@medimind.com",
        password: "pharmacist123",
        role: "pharmacist"
    },
    {
        name: "Staff User",
        email: "staff@medimind.com",
        password: "staff123",
        role: "staff"
    }
];

// Create demo users if they do not already exist
const seedDemoUsers = async () => {
    try {
        for (const item of demoUsers) {
            const exists = await User.findOne({ email: item.email });

            if (!exists) {
                const hashedPassword = await bcrypt.hash(item.password, 10);
                await User.create({
                    name: item.name,
                    email: item.email,
                    password: hashedPassword,
                    role: item.role,
                    isActive: true
                });
                console.log(`Demo user created: ${item.email} (${item.role})`);
            }
        }
    } catch (error) {
        console.error("Seed demo users error:", error.message);
    }
};

// Allow running directly: node seed.js
if (require.main === module) {
    const dotenv = require("dotenv");
    const connectDB = require("./config/db");

    dotenv.config();
    connectDB().then(async () => {
        await seedDemoUsers();
        console.log("Demo seeding completed");
        process.exit(0);
    });
}

module.exports = seedDemoUsers;
