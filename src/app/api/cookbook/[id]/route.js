import { NextResponse } from 'next/server';
import { readCookbook, writeCookbook } from '@/lib/db';

/**
 * Utility to sanitize text and avoid basic HTML/script injection
 */
function sanitizeText(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * PUT /api/cookbook/[id] - Update custom rating and chef notes for a recipe
 */
export async function PUT(request, { params }) {
    try {
        const { id } = await params; // Next.js App Router dynamic parameters
        const body = await request.json();
        
        if (!id || !/^\d+$/.test(id)) {
            return NextResponse.json(
                { message: "Missing or invalid recipe ID parameter" }, 
                { status: 400 }
            );
        }

        if (!body || typeof body !== 'object') {
            return NextResponse.json(
                { message: "Invalid request body" }, 
                { status: 400 }
            );
        }

        const favorites = await readCookbook();
        const index = favorites.findIndex(fav => fav.idMeal === id);
        
        if (index === -1) {
            return NextResponse.json(
                { message: "Recipe not found in cookbook database" }, 
                { status: 404 }
            );
        }

        // Apply updates selectively (prevent mass assignment of other properties)
        const updates = {};
        
        if ('chefNotes' in body) {
            updates.chefNotes = sanitizeText(body.chefNotes);
        }
        
        if ('chefRating' in body) {
            const rating = Number(body.chefRating);
            if (isNaN(rating) || rating < 0 || rating > 5) {
                return NextResponse.json(
                    { message: "chefRating must be a number between 0 and 5" }, 
                    { status: 400 }
                );
            }
            updates.chefRating = rating;
        }

        favorites[index] = {
            ...favorites[index],
            ...updates
        };

        await writeCookbook(favorites);
        return NextResponse.json(favorites[index]);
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
        
        if (!id || !/^\d+$/.test(id)) {
            return NextResponse.json(
                { message: "Missing or invalid recipe ID parameter" }, 
                { status: 400 }
            );
        }

        const favorites = await readCookbook();
        const index = favorites.findIndex(fav => fav.idMeal === id);
        
        if (index !== -1) {
            const deletedItem = favorites.splice(index, 1)[0];
            await writeCookbook(favorites);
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
