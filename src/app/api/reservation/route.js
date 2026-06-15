import { NextResponse } from 'next/server';
import { readReservations, writeReservations } from '@/lib/db';

export const dynamic = 'force-dynamic';

const VALID_AMBIANCES = ["Main Dining Room", "Chef Table Experience", "Luxe Wine Cellar"];

/**
 * Utility to sanitize text and avoid basic HTML/script injection
 */
function sanitizeText(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * POST /api/reservation - Create a table reservation
 */
export async function POST(request) {
    try {
        const body = await request.json();
        if (!body || typeof body !== 'object') {
            return NextResponse.json(
                { message: "Invalid request body" }, 
                { status: 400 }
            );
        }

        const { ambianceTab, reserveDate, reservePartySize, reserveTime, reserveName, reserveEmail, selectedTable } = body;
        
        // Presence validation
        if (!reserveName || !reserveEmail || !reserveTime || !reserveDate) {
            return NextResponse.json(
                { message: "Missing required reservation parameters" }, 
                { status: 400 }
            );
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (typeof reserveEmail !== 'string' || !emailRegex.test(reserveEmail.trim())) {
            return NextResponse.json(
                { message: "Invalid email address format" }, 
                { status: 400 }
            );
        }

        // Party size validation (1 to 20 guests)
        const partySize = Number(reservePartySize);
        if (isNaN(partySize) || partySize < 1 || partySize > 20) {
            return NextResponse.json(
                { message: "Party size must be a number between 1 and 20" }, 
                { status: 400 }
            );
        }

        // Room/Ambiance validation
        const ambiance = sanitizeText(ambianceTab);
        if (ambiance && !VALID_AMBIANCES.includes(ambiance)) {
            return NextResponse.json(
                { message: "Invalid ambiance sanctuary selection" }, 
                { status: 400 }
            );
        }

        const nameSanitized = sanitizeText(reserveName).slice(0, 100);
        const emailSanitized = reserveEmail.trim().toLowerCase().slice(0, 100);
        const timeSanitized = sanitizeText(reserveTime).slice(0, 50);
        const dateSanitized = sanitizeText(reserveDate).slice(0, 50);
        const tableSanitized = selectedTable ? sanitizeText(selectedTable).slice(0, 100) : "Assigned on Arrival";

        const reservations = await readReservations();
        const newReservation = {
            id: Date.now().toString(),
            ambianceTab: ambiance || "Main Dining Room",
            reserveDate: dateSanitized,
            reservePartySize: partySize,
            reserveTime: timeSanitized,
            reserveName: nameSanitized,
            reserveEmail: emailSanitized,
            selectedTable: tableSanitized,
            created_at: new Date().toISOString()
        };

        reservations.push(newReservation);
        await writeReservations(reservations);

        // LOG TO THE SERVER CONSOLE SO IT SHOWS UP DELIGHTFULLY IN TERMINAL!
        console.log("=========================================");
        console.log("🌟 NEW RESERVATION SECURED AT EPICUREAN 🌟");
        console.log("=========================================");
        console.log(`👤 Name:       ${nameSanitized}`);
        console.log(`📧 Email:      ${emailSanitized}`);
        console.log(`👥 Guests:     ${partySize}`);
        console.log(`📍 Sanctuary:  ${ambiance || "Main Dining Room"}`);
        console.log(`📅 Date:       ${dateSanitized}`);
        console.log(`⏰ Time:       ${timeSanitized}`);
        console.log(`🪑 Table:      ${tableSanitized}`);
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
    try {
        const reservations = await readReservations();
        return NextResponse.json(reservations);
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to retrieve reservations", error: error.message }, 
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/reservation - Cancel/delete an active reservation
 */
export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");
        
        if (!id || !/^\d+$/.test(id)) {
            return NextResponse.json(
                { message: "Missing or invalid reservation ID" }, 
                { status: 400 }
            );
        }

        const reservations = await readReservations();
        const initialLength = reservations.length;
        const updatedReservations = reservations.filter(res => res.id !== id);

        if (updatedReservations.length === initialLength) {
            return NextResponse.json(
                { message: "Reservation not found" }, 
                { status: 404 }
            );
        }

        await writeReservations(updatedReservations);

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
