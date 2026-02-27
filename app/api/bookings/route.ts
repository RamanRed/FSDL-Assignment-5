import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/libs/mongo/mongodb";
import { verifyToken } from "@/libs/jwt/jwt";

function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

// GET /api/bookings — fetch history for the logged-in user
export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const bookings = db.collection("bookings");

  const history = await bookings
    .find({ userId: user.userId })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({ bookings: history }, { status: 200 });
}

// POST /api/bookings — create a new booking
export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { from, to, date, passengers, travelClass } = await req.json();

    if (!from || !to || !date || !passengers) {
      return NextResponse.json({ message: "All booking fields are required" }, { status: 400 });
    }

    const db = await getDb();
    const bookings = db.collection("bookings");

    const booking = {
      userId: user.userId,
      userName: user.name,
      userEmail: user.email,
      from,
      to,
      date,
      passengers: Number(passengers),
      travelClass: travelClass || "Economy",
      status: "Confirmed",
      bookingRef: `TRV-${Date.now()}`,
      createdAt: new Date(),
    };

    const result = await bookings.insertOne(booking);

    return NextResponse.json(
      { message: "Booking confirmed!", booking: { ...booking, _id: result.insertedId } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
