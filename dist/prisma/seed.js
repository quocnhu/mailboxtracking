"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
const SALT_ROUNDS = 10;
const APP_ROUTES = ['users', 'permissions', 'bookings', 'assigning', 'tours'];
const users = [
    { email: 'admin@vibefook.com', fullname: 'System Admin', password: 'Admin@123', role: 'ADMIN' },
    { email: 'nguyen.van.an@gmail.com', fullname: 'Nguyen Van An', password: 'Password@123', role: 'USER' },
    { email: 'tran.thi.bich@gmail.com', fullname: 'Tran Thi Bich', password: 'Password@123', role: 'USER' },
    { email: 'le.van.cuong@gmail.com', fullname: 'Le Van Cuong', password: 'Password@123', role: 'USER' },
    { email: 'pham.thi.dung@gmail.com', fullname: 'Pham Thi Dung', password: 'Password@123', role: 'USER' },
    { email: 'hoang.van.em@gmail.com', fullname: 'Hoang Van Em', password: 'Password@123', role: 'USER' },
    { email: 'vo.thi.phuong@gmail.com', fullname: 'Vo Thi Phuong', password: 'Password@123', role: 'USER' },
    { email: 'bui.van.giang@gmail.com', fullname: 'Bui Van Giang', password: 'Password@123', role: 'USER' },
    { email: 'do.thi.hoa@gmail.com', fullname: 'Do Thi Hoa', password: 'Password@123', role: 'USER' },
    { email: 'ngo.van.hung@gmail.com', fullname: 'Ngo Van Hung', password: 'Password@123', role: 'USER' },
    { email: 'duong.thi.khanh@gmail.com', fullname: 'Duong Thi Khanh', password: 'Password@123', role: 'USER' },
    { email: 'guide.minh@vibefook.com', fullname: 'Pham Quang Minh', password: 'Password@123', role: 'TOUR_GUIDE_OFFICIAL' },
    { email: 'guide.linh@vibefook.com', fullname: 'Nguyen Thuy Linh', password: 'Password@123', role: 'TOUR_GUIDE_OFFICIAL' },
    { email: 'guide.thanh@vibefook.com', fullname: 'Tran Duc Thanh', password: 'Password@123', role: 'TOUR_GUIDE_OFFICIAL' },
    { email: 'guide.hoa@vibefook.com', fullname: 'Le Minh Hoa', password: 'Password@123', role: 'TOUR_GUIDE_OFFICIAL' },
    { email: 'guide.son@vibefook.com', fullname: 'Vo Hoang Son', password: 'Password@123', role: 'TOUR_GUIDE_OFFICIAL' },
    { email: 'freelance.tuan@vibefook.com', fullname: 'Nguyen Anh Tuan', password: 'Password@123', role: 'TOUR_GUIDE_FREELANCER' },
    { email: 'freelance.mai@vibefook.com', fullname: 'Tran Thi Mai', password: 'Password@123', role: 'TOUR_GUIDE_FREELANCER' },
    { email: 'freelance.hai@vibefook.com', fullname: 'Do Van Hai', password: 'Password@123', role: 'TOUR_GUIDE_FREELANCER' },
    { email: 'freelance.nam@vibefook.com', fullname: 'Bui Thanh Nam', password: 'Password@123', role: 'TOUR_GUIDE_FREELANCER' },
    { email: 'driver.kien@vibefook.com', fullname: 'Hoang Van Kien', password: 'Password@123', role: 'DRIVER' },
    { email: 'driver.lan@vibefook.com', fullname: 'Pham Thi Lan', password: 'Password@123', role: 'DRIVER' },
    { email: 'driver.phuc@vibefook.com', fullname: 'Nguyen Duc Phuc', password: 'Password@123', role: 'DRIVER' },
    { email: 'driver.yen@vibefook.com', fullname: 'Le Thi Yen', password: 'Password@123', role: 'DRIVER' },
    { email: 'driver.long@vibefook.com', fullname: 'Tran Quoc Long', password: 'Password@123', role: 'DRIVER' },
    { email: 'driver.nhung@vibefook.com', fullname: 'Do Thi Nhung', password: 'Password@123', role: 'DRIVER' },
];
function addDays(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days - 1);
    return d;
}
function getDateStr(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
}
async function main() {
    for (const u of users) {
        if (!u.password || u.password.trim() === '') {
            throw new Error(`Password for ${u.email} must not be empty`);
        }
        const hashedPassword = await bcrypt.hash(u.password, SALT_ROUNDS);
        const user = await prisma.user.upsert({
            where: { email: u.email },
            update: { fullname: u.fullname, password: hashedPassword, role: u.role, loginAttempts: 0, lockedUntil: null },
            create: { email: u.email, fullname: u.fullname, password: hashedPassword, role: u.role },
        });
        await prisma.account.upsert({
            where: { provider_providerAccountId: { provider: 'LOCAL', providerAccountId: user.email } },
            update: {},
            create: { userId: user.id, provider: 'LOCAL', providerAccountId: user.email },
        });
    }
    const nonAdminRoles = ['USER', 'TOUR_GUIDE_OFFICIAL', 'TOUR_GUIDE_FREELANCER', 'DRIVER'];
    for (const role of nonAdminRoles) {
        for (const route of APP_ROUTES) {
            await prisma.rolePermission.upsert({
                where: { role_route: { role, route } },
                update: {},
                create: { role, route, canRead: true, canUpdate: false, canDelete: false },
            });
        }
    }
    const tours = [
        { name: 'Ha Long Bay Cruise', price: 2500000, discount: 10, duration: 2, description: 'Explore the stunning limestone karsts and emerald waters of Ha Long Bay on a luxury cruise.' },
        { name: 'Sapa Trekking Adventure', price: 1800000, discount: 5, duration: 3, description: 'Trek through terraced rice fields and ethnic minority villages in the Sapa highlands.' },
        { name: 'Hoi An Ancient Town', price: 1200000, discount: 0, duration: 1, description: 'Wander through lantern-lit streets and experience the charm of this UNESCO World Heritage site.' },
        { name: 'Mekong Delta Tour', price: 1500000, discount: 15, duration: 2, description: 'Cruise through floating markets, fruit orchards, and lush waterways of the Mekong Delta.' },
        { name: 'Phong Nha Cave Expedition', price: 3200000, discount: 8, duration: 3, description: 'Discover the worlds largest cave systems in Phong Nha-Ke Bang National Park.' },
        { name: 'Da Lat Highland Escape', price: 2000000, discount: 12, duration: 2, description: 'Enjoy cool weather, pine forests, waterfalls, and French colonial architecture in Da Lat.' },
        { name: 'Ninh Binh Day Trip', price: 900000, discount: 0, duration: 1, description: 'Visit Tam Coc, Hoa Lu ancient capital, and row through scenic river caves.' },
        { name: 'Cu Chi Tunnels & City Tour', price: 800000, discount: 5, duration: 1, description: 'Explore the historic Cu Chi tunnel network and highlights of Ho Chi Minh City.' },
    ];
    const tourIds = [];
    for (const t of tours) {
        const id = `seed-tour-${t.name.toLowerCase().replace(/\s+/g, '-')}`;
        tourIds.push(id);
        await prisma.tour.upsert({
            where: { id },
            update: { price: t.price, discount: t.discount, duration: t.duration, description: t.description },
            create: { id, name: t.name, price: t.price, discount: t.discount, duration: t.duration, description: t.description },
        });
    }
    const allGuides = await prisma.user.findMany({
        where: { role: { in: ['TOUR_GUIDE_OFFICIAL', 'TOUR_GUIDE_FREELANCER'] } },
        orderBy: { role: 'asc' },
    });
    const allDrivers = await prisma.user.findMany({
        where: { role: 'DRIVER' },
    });
    const today = getDateStr(0);
    const yesterday = getDateStr(-1);
    const dayBefore = getDateStr(-2);
    const bookingData = [
        { tourIdx: 0, pax: 8, type: 'GROUP', note: 'Family trip', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 1, pax: 6, type: 'GROUP', note: 'University friends', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 2, pax: 9, type: 'GROUP', note: 'School excursion', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 3, pax: 5, type: 'GROUP', note: 'Mekong explorers', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 4, pax: 7, type: 'GROUP', note: 'Adventure seekers', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 5, pax: 4, type: 'GROUP', note: 'Nature lovers', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 6, pax: 6, type: 'GROUP', note: 'Day trippers', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 7, pax: 5, type: 'GROUP', note: 'History class', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 0, pax: 2, type: 'PRIVATE', note: 'Honeymoon couple', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 1, pax: 3, type: 'PRIVATE', note: 'Photography tour', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 2, pax: 2, type: 'PRIVATE', note: 'Food tour enthusiasts', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 3, pax: 2, type: 'PRIVATE', note: 'Couple getaway', startDate: dayBefore, status: 'PENDING' },
        { tourIdx: 4, pax: 10, type: 'GROUP', note: 'Caving club', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 0, driverIdx: 0 },
        { tourIdx: 5, pax: 8, type: 'GROUP', note: 'Weekend escape', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 1, driverIdx: 1 },
        { tourIdx: 6, pax: 4, type: 'PRIVATE', note: 'History buffs', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 2, driverIdx: 2 },
        { tourIdx: 7, pax: 6, type: 'GROUP', note: 'Tour group from Japan', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 3, driverIdx: 3 },
        { tourIdx: 0, pax: 5, type: 'GROUP', note: 'Corporate team building', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 4, driverIdx: 4 },
        { tourIdx: 1, pax: 7, type: 'GROUP', note: 'Trekking group', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 5, driverIdx: 5 },
        { tourIdx: 2, pax: 3, type: 'PRIVATE', note: 'Lantern festival', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 6, driverIdx: 0 },
        { tourIdx: 3, pax: 12, type: 'GROUP', note: 'Full bus company outing', startDate: dayBefore, status: 'ASSIGNED', guideIdx: 7, driverIdx: 1 },
        { tourIdx: 0, pax: 10, type: 'GROUP', note: 'Large family', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 1, pax: 5, type: 'GROUP', note: 'Backpackers', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 2, pax: 4, type: 'GROUP', note: 'Cultural group', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 3, pax: 7, type: 'GROUP', note: 'River cruise', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 4, pax: 3, type: 'PRIVATE', note: 'Explorers', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 5, pax: 6, type: 'GROUP', note: 'Music festival group', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 6, pax: 9, type: 'GROUP', note: 'Retirement group', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 7, pax: 2, type: 'PRIVATE', note: 'Veteran family visit', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 0, pax: 4, type: 'PRIVATE', note: 'Anniversary celebration', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 1, pax: 2, type: 'PRIVATE', note: 'Cultural immersion', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 2, pax: 6, type: 'GROUP', note: 'Photography club', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 3, pax: 3, type: 'PRIVATE', note: 'Solo+friends', startDate: yesterday, status: 'PENDING' },
        { tourIdx: 4, pax: 8, type: 'GROUP', note: 'Cave expedition', startDate: yesterday, status: 'ASSIGNED', guideIdx: 0, driverIdx: 2 },
        { tourIdx: 5, pax: 2, type: 'PRIVATE', note: 'Romantic getaway', startDate: yesterday, status: 'ASSIGNED', guideIdx: 1, driverIdx: 3 },
        { tourIdx: 6, pax: 11, type: 'GROUP', note: 'Big tour group', startDate: yesterday, status: 'ASSIGNED', guideIdx: 2, driverIdx: 4 },
        { tourIdx: 7, pax: 4, type: 'GROUP', note: 'Morning tour', startDate: yesterday, status: 'ASSIGNED', guideIdx: 3, driverIdx: 5 },
        { tourIdx: 0, pax: 6, type: 'GROUP', note: 'Cruise party', startDate: yesterday, status: 'ASSIGNED', guideIdx: 4, driverIdx: 0 },
        { tourIdx: 1, pax: 4, type: 'PRIVATE', note: 'Private trek', startDate: yesterday, status: 'ASSIGNED', guideIdx: 5, driverIdx: 1 },
        { tourIdx: 2, pax: 7, type: 'GROUP', note: 'Walking tour', startDate: yesterday, status: 'ASSIGNED', guideIdx: 6, driverIdx: 2 },
        { tourIdx: 3, pax: 9, type: 'GROUP', note: 'Delta adventure', startDate: yesterday, status: 'ASSIGNED', guideIdx: 7, driverIdx: 3 },
        { tourIdx: 0, pax: 7, type: 'GROUP', note: 'Weekend cruisers', startDate: today, status: 'PENDING' },
        { tourIdx: 1, pax: 8, type: 'GROUP', note: 'Mountain trekkers', startDate: today, status: 'PENDING' },
        { tourIdx: 2, pax: 5, type: 'GROUP', note: 'Heritage walkers', startDate: today, status: 'PENDING' },
        { tourIdx: 3, pax: 11, type: 'GROUP', note: 'Floating market tour', startDate: today, status: 'PENDING' },
        { tourIdx: 4, pax: 6, type: 'GROUP', note: 'Cave explorers', startDate: today, status: 'PENDING' },
        { tourIdx: 5, pax: 3, type: 'PRIVATE', note: 'Highland retreat', startDate: today, status: 'PENDING' },
        { tourIdx: 6, pax: 10, type: 'GROUP', note: 'Temple tour', startDate: today, status: 'PENDING' },
        { tourIdx: 7, pax: 4, type: 'GROUP', note: 'Historic sites', startDate: today, status: 'PENDING' },
        { tourIdx: 0, pax: 2, type: 'PRIVATE', note: 'Luxury cruise', startDate: today, status: 'PENDING' },
        { tourIdx: 1, pax: 3, type: 'PRIVATE', note: 'Ethnic village tour', startDate: today, status: 'PENDING' },
        { tourIdx: 2, pax: 7, type: 'GROUP', note: 'Evening walking tour', startDate: today, status: 'PENDING' },
        { tourIdx: 3, pax: 2, type: 'PRIVATE', note: 'Sunset cruise', startDate: today, status: 'PENDING' },
        { tourIdx: 4, pax: 4, type: 'PRIVATE', note: 'Jungle trek', startDate: today, status: 'PENDING' },
        { tourIdx: 5, pax: 9, type: 'GROUP', note: 'Waterfall tour', startDate: today, status: 'PENDING' },
        { tourIdx: 6, pax: 5, type: 'GROUP', note: 'River cave row', startDate: today, status: 'ASSIGNED', guideIdx: 0, driverIdx: 4 },
        { tourIdx: 7, pax: 8, type: 'GROUP', note: 'City + tunnels', startDate: today, status: 'ASSIGNED', guideIdx: 1, driverIdx: 5 },
        { tourIdx: 0, pax: 12, type: 'GROUP', note: 'Full bus cruise', startDate: today, status: 'ASSIGNED', guideIdx: 2, driverIdx: 0 },
        { tourIdx: 1, pax: 6, type: 'GROUP', note: 'Rice terrace tour', startDate: today, status: 'ASSIGNED', guideIdx: 3, driverIdx: 1 },
        { tourIdx: 2, pax: 3, type: 'PRIVATE', note: 'Tailor-made tour', startDate: today, status: 'ASSIGNED', guideIdx: 4, driverIdx: 2 },
        { tourIdx: 3, pax: 4, type: 'PRIVATE', note: 'Private delta tour', startDate: today, status: 'ASSIGNED', guideIdx: 5, driverIdx: 3 },
    ];
    for (let i = 0; i < bookingData.length; i++) {
        const b = bookingData[i];
        const tourId = tourIds[b.tourIdx];
        const tour = tours[b.tourIdx];
        const pricePerPax = tour.price * (1 - tour.discount / 100);
        const totalPrice = Math.round(pricePerPax * b.pax * tour.duration);
        const startDate = new Date(b.startDate);
        const endDate = addDays(b.startDate, tour.duration);
        if (b.status === 'ASSIGNED') {
            await prisma.booking.upsert({
                where: { id: `seed-booking-${i + 1}` },
                update: { startDate, endDate, status: 'ASSIGNED', tourGuideId: allGuides[b.guideIdx]?.id, driverId: allDrivers[b.driverIdx]?.id, busIndex: 0 },
                create: {
                    id: `seed-booking-${i + 1}`,
                    tourId,
                    pax: b.pax,
                    type: b.type,
                    totalPrice,
                    note: b.note || null,
                    status: 'ASSIGNED',
                    busIndex: 0,
                    tourGuideId: allGuides[b.guideIdx]?.id,
                    driverId: allDrivers[b.driverIdx]?.id,
                    startDate,
                    endDate,
                },
            });
        }
        else {
            await prisma.booking.upsert({
                where: { id: `seed-booking-${i + 1}` },
                update: { startDate, endDate, status: 'PENDING', tourGuideId: null, driverId: null, busIndex: null },
                create: {
                    id: `seed-booking-${i + 1}`,
                    tourId,
                    pax: b.pax,
                    type: b.type,
                    totalPrice,
                    note: b.note || null,
                    status: 'PENDING',
                    startDate,
                    endDate,
                },
            });
        }
    }
    const dayOffData = [
        { guideIdx: 0, date: dayBefore, reason: 'Personal leave' },
        { guideIdx: 1, date: yesterday, reason: 'Sick leave' },
        { guideIdx: 2, date: today, reason: 'Family event' },
        { guideIdx: 3, date: dayBefore, reason: 'Day off' },
        { guideIdx: 4, date: yesterday, reason: 'Vacation' },
        { guideIdx: 5, date: today, reason: 'Rest day' },
        { guideIdx: 6, date: dayBefore, reason: 'Personal' },
        { guideIdx: 7, date: yesterday, reason: 'Sick leave' },
        { driverIdx: 0, date: today, reason: 'Car maintenance' },
        { driverIdx: 1, date: yesterday, reason: 'Personal' },
        { driverIdx: 2, date: dayBefore, reason: 'Rest day' },
        { driverIdx: 3, date: today, reason: 'Sick leave' },
        { driverIdx: 4, date: yesterday, reason: 'Car repair' },
        { driverIdx: 5, date: dayBefore, reason: 'Family event' },
    ];
    for (let i = 0; i < dayOffData.length; i++) {
        const d = dayOffData[i];
        const userId = d.guideIdx !== undefined ? allGuides[d.guideIdx].id : allDrivers[d.driverIdx].id;
        await prisma.dayOff.upsert({
            where: { id: `seed-dayoff-${i + 1}` },
            update: {},
            create: {
                id: `seed-dayoff-${i + 1}`,
                userId,
                date: new Date(d.date),
                reason: d.reason,
            },
        });
    }
    console.log(`Seeded ${users.length} users + ${tours.length} tours + ${bookingData.length} bookings (across ${dayBefore}, ${yesterday}, ${today}) + ${dayOffData.length} day-offs`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map