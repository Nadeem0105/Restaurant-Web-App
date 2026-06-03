import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Define path to our server-side JSON database
const DB_PATH = path.join(process.cwd(), 'cookbook_db.json');

/**
 * Helper utility to read saved cookbook items from the JSON database
 */
function readDatabase() {
    try {
        if (!fs.existsSync(DB_PATH)) {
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
 * PUT /api/cookbook/[id] - Update custom rating and chef notes for a recipe
 */
export async function PUT(request, { params }) {
    try {
        const { id } = await params; // Next.js App Router dynamic parameters
        const updates = await request.json();
        const favorites = readDatabase();
        
        const index = favorites.findIndex(fav => fav.idMeal === id);
        if (index !== -1) {
            // Apply updates selectively
            favorites[index] = {
                ...favorites[index],
                ...updates
            };
            writeDatabase(favorites);
            return NextResponse.json(favorites[index]);
        } else {
            return NextResponse.json(
                { message: "Recipe not found in cookbook database" }, 
                { status: 404 }
            );
        }
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to process PUT request", error: error.message }, 
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/cookbook/[id] - Delete a recipe from the cookbook
 */
export async function DELETE(request, { params }) {
    try {
        const { id } = await params; // Next.js App Router dynamic parameters
        const favorites = readDatabase();
        
        const index = favorites.findIndex(fav => fav.idMeal === id);
        if (index !== -1) {
            const deletedItem = favorites.splice(index, 1)[0];
            writeDatabase(favorites);
            return NextResponse.json(deletedItem);
        } else {
            return NextResponse.json(
                { message: "Recipe not found in cookbook database" }, 
                { status: 404 }
            );
        }
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to process DELETE request", error: error.message }, 
            { status: 500 }
        );
    }
}
