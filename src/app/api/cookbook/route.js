import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

// Define path to our server-side JSON database
const DB_PATH = path.join(process.cwd(), 'cookbook_db.json');

/**
 * Helper utility to read saved cookbook items from the JSON database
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
 * Helper utility to save cookbook items to the JSON database
 */
function writeDatabase(data) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Database write error:", error);
    }
}

/**
 * GET /api/cookbook - Retrieve all saved recipes
 */
export async function GET() {
    const favorites = readDatabase();
    return NextResponse.json(favorites);
}

/**
 * POST /api/cookbook - Bookmark a recipe
 */
export async function POST(request) {
    try {
        const meal = await request.json();
        const favorites = readDatabase();
        
        // Avoid duplicate bookmarks
        if (!favorites.some(fav => fav.idMeal === meal.idMeal)) {
            const newBookmark = {
                ...meal,
                chefNotes: "",
                chefRating: 0,
                dateBookmarked: new Date().toLocaleDateString()
            };
            favorites.push(newBookmark);
            writeDatabase(favorites);
            return NextResponse.json(newBookmark, { status: 201 });
        } else {
            return NextResponse.json(
                { message: "Recipe already favorited in cookbook" }, 
                { status: 409 }
            );
        }
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to process POST request", error: error.message }, 
            { status: 500 }
        );
    }
}
