import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

// Define path to our server-side JSON database for reservations
const DB_PATH = path.join(process.cwd(), 'reservations_db.json');

/**
 * Helper utility to read saved reservation items from the JSON database
 */
function readDatabase() {
    try {
        if (!fs.existsSync(DB_PATH)) {
            fs.writeFileSync(DB_PATH, JSON.stringify([]));
            return [];
        }
        const fileContent = fs.readFileSync(DB_PATH, 'utf8');
        return fileContent ? JSON.parse(fileContent) : [];
    } catch (error) {
        console.error("Database read error:", error);
        return [];
    }
}

/**
 * Helper utility to save reservation items to the JSON database
 */
function writeDatabase(data) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Database write error:", error);
    }
}

/**
 * POST /api/reservation - Create a table reservation
 */
export async function POST(request) {
    try {
        const body = await request.json();
        const { ambianceTab, reserveDate, reservePartySize, reserveTime, reserveName, reserveEmail, selectedTable } = body;
        
        // Validation
        if (!reserveName || !reserveEmail || !reserveTime || !reserveDate) {
            return NextResponse.json(
                { message: "Missing required reservation parameters" }, 
                { status: 400 }
            );
        }

        const reservations = readDatabase();
        const newReservation = {
            id: Date.now().toString(),
            ambianceTab,
            reserveDate,
            reservePartySize,
            reserveTime,
            reserveName,
            reserveEmail,
            selectedTable: selectedTable || "Assigned on Arrival",
            created_at: new Date().toISOString()
        };

        reservations.push(newReservation);
        writeDatabase(reservations);

        // LOG TO THE SERVER CONSOLE SO IT SHOWS UP DELIGHTFULLY IN TERMINAL!
        console.log("=========================================");
        console.log("🌟 NEW RESERVATION SECURED AT EPICUREAN 🌟");
        console.log("=========================================");
        console.log(`👤 Name:       ${reserveName}`);
        console.log(`📧 Email:      ${reserveEmail}`);
        console.log(`👥 Guests:     ${reservePartySize}`);
        console.log(`📍 Sanctuary:  ${ambianceTab}`);
        console.log(`📅 Date:       ${reserveDate}`);
        console.log(`⏰ Time:       ${reserveTime}`);
        console.log(`🪑 Table:      ${selectedTable || "Assigned on Arrival"}`);
        console.log("=========================================");

        return NextResponse.json(newReservation, { status: 201 });
    } catch (error) {
        console.error("Failed to process reservation:", error);
        return NextResponse.json(
            { message: "Failed to process reservation request", error: error.message }, 
            { status: 500 }
        );
    }
}

/**
 * GET /api/reservation - Retrieve active reservations
 */
export async function GET() {
    const reservations = readDatabase();
    return NextResponse.json(reservations);
}

/**
 * DELETE /api/reservation - Cancel/delete an active reservation
 */
export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");
        
        if (!id) {
            return NextResponse.json(
                { message: "Missing required reservation ID" }, 
                { status: 400 }
            );
        }

        const reservations = readDatabase();
        const initialLength = reservations.length;
        const updatedReservations = reservations.filter(res => res.id !== id);

        if (updatedReservations.length === initialLength) {
            return NextResponse.json(
                { message: "Reservation not found" }, 
                { status: 404 }
            );
        }

        writeDatabase(updatedReservations);

        console.log("=========================================");
        console.log(`❌ RESERVATION #${id.slice(-6)} DELETED ❌`);
        console.log("=========================================");

        return NextResponse.json({ message: "Reservation successfully cancelled", id });
    } catch (error) {
        console.error("Failed to delete reservation:", error);
        return NextResponse.json(
            { message: "Failed to process cancellation request", error: error.message }, 
            { status: 500 }
        );
    }
}
