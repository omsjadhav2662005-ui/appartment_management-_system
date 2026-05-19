require("dotenv").config();
const mongoose = require("mongoose");
const Admin = require("../models/Admin");
const Wing = require("../models/Wing");
const Flat = require("../models/Flat");
const Resident = require("../models/Resident");
const Vehicle = require("../models/Vehicle");
const Maintenance = require("../models/Maintenance");
const WaterBill = require("../models/WaterBill");

const connectDB = require("../config/db");

const seed = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([
    Admin.deleteMany(), Wing.deleteMany(), Flat.deleteMany(),
    Resident.deleteMany(), Vehicle.deleteMany(), Maintenance.deleteMany(), WaterBill.deleteMany()
  ]);

  console.log("🗑️  Cleared existing data");

  // Create admin
  const admin = await Admin.create({
    username: "admin",
    email: "admin@apartmentms.com",
    password: "admin123",
    fullName: "Super Admin",
  });
  console.log(`✅ Admin created — username: admin | password: admin123`);

  // Create wings
  const wings = await Wing.insertMany([
    { wingName: "A", totalFloors: 5, description: "A Wing - East Block" },
    { wingName: "B", totalFloors: 5, description: "B Wing - West Block" },
    { wingName: "C", totalFloors: 4, description: "C Wing - North Block" },
  ]);
  console.log(`✅ ${wings.length} wings created`);

  // Create flats
  const flatTypes = ["1BHK", "2BHK", "3BHK"];
  const flatData = [];
  wings.forEach((wing, wi) => {
    for (let floor = 1; floor <= 3; floor++) {
      for (let unit = 1; unit <= 4; unit++) {
        flatData.push({
          flatNumber: `${wing.wingName}${floor}0${unit}`,
          wing: wing._id,
          floorNumber: floor,
          flatType: flatTypes[(wi + unit) % 3],
          occupancyStatus: Math.random() > 0.3 ? "Occupied" : "Vacant",
          monthlyMaintenance: [2000, 2500, 3500][flatTypes.indexOf(flatTypes[(wi + unit) % 3])],
          squareFeet: [650, 900, 1200][flatTypes.indexOf(flatTypes[(wi + unit) % 3])],
        });
      }
    }
  });
  const flats = await Flat.insertMany(flatData);
  console.log(`✅ ${flats.length} flats created`);

  // Create residents for occupied flats
  const occupiedFlats = flats.filter(f => f.occupancyStatus === "Occupied");
  const names = ["Rajesh Kumar", "Priya Sharma", "Amit Patel", "Sunita Verma", "Vikram Singh",
    "Anita Desai", "Mahesh Gupta", "Kavita Joshi", "Suresh Nair", "Rekha Pillai",
    "Deepak Mehta", "Lalita Rao", "Arjun Iyer", "Meera Nair", "Ravi Shankar"];
  const residentData = occupiedFlats.map((flat, i) => ({
    name: names[i % names.length],
    email: `resident${i + 1}@gmail.com`,
    phone: `98765${String(10000 + i).slice(1)}`,
    familyMembers: Math.floor(Math.random() * 4) + 1,
    wing: flat.wing,
    flat: flat._id,
    residentStatus: "Active",
    occupancyType: Math.random() > 0.4 ? "Owner" : "Tenant",
    vehicleCount: Math.floor(Math.random() * 3),
    moveInDate: new Date(2022, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
  }));
  const residents = await Resident.insertMany(residentData);
  console.log(`✅ ${residents.length} residents created`);

  // Create vehicles
  const vehicleNumbers = ["MH01AB1234", "MH02CD5678", "MH03EF9012", "MH04GH3456", "MH05IJ7890"];
  const vehicleData = [];
  residents.slice(0, 10).forEach((r, i) => {
    vehicleData.push({
      residentId: r._id,
      vehicleType: i % 2 === 0 ? "Car" : "Bike",
      vehicleNumber: vehicleNumbers[i % vehicleNumbers.length] + i,
      vehicleName: i % 2 === 0 ? "Maruti Swift" : "Honda Activa",
      vehicleColor: ["White", "Black", "Silver", "Red"][i % 4],
      parkingSlot: `P${i + 1}`,
    });
  });
  await Vehicle.insertMany(vehicleData);
  console.log(`✅ ${vehicleData.length} vehicles created`);

  // Create maintenance bills
  const months = ["January", "February", "March", "April", "May"];
  const maintenanceBills = [];
  residents.slice(0, 15).forEach((r, ri) => {
    months.forEach((month, mi) => {
      maintenanceBills.push({
        residentId: r._id,
        flatId: r.flat,
        wingId: r.wing,
        amount: 2500,
        month,
        year: 2025,
        dueDate: new Date(2025, mi, 10),
        paymentStatus: Math.random() > 0.4 ? "Paid" : "Pending",
        paidDate: Math.random() > 0.4 ? new Date(2025, mi, Math.floor(Math.random() * 10) + 1) : undefined,
        paymentMethod: ["Cash", "UPI", "Online"][mi % 3],
      });
    });
  });
  await Maintenance.insertMany(maintenanceBills);
  console.log(`✅ ${maintenanceBills.length} maintenance bills created`);

  // Create water bills
  const waterBills = [];
  residents.slice(0, 15).forEach((r, ri) => {
    months.forEach((month, mi) => {
      const prev = 100 + ri * 10 + mi * 8;
      const curr = prev + Math.floor(Math.random() * 15) + 5;
      waterBills.push({
        residentId: r._id,
        flatId: r.flat,
        wingId: r.wing,
        previousReading: prev,
        currentReading: curr,
        ratePerUnit: 5,
        amount: (curr - prev) * 5,
        month,
        year: 2025,
        dueDate: new Date(2025, mi, 15),
        paymentStatus: Math.random() > 0.4 ? "Paid" : "Pending",
        paidDate: Math.random() > 0.4 ? new Date(2025, mi, Math.floor(Math.random() * 10) + 5) : undefined,
      });
    });
  });
  await WaterBill.insertMany(waterBills);
  console.log(`✅ ${waterBills.length} water bills created`);

  console.log("\n🎉 Seed completed successfully!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Login Credentials:");
  console.log("  Username : admin");
  console.log("  Password : admin123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
