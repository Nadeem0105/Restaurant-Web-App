import { NextResponse } from 'next/server';
import { readCookbook, writeCookbook } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * Utility to sanitize text and avoid basic HTML/script injection
 */
function sanitizeText(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * GET /api/cookbook - Retrieve all saved recipes
 */
export async function GET() {
    try {
        const favorites = await readCookbook();
        return NextResponse.json(favorites);
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to retrieve cookbook", error: error.message }, 
            { status: 500 }
        );
    }
}

/**
 * POST /api/cookbook - Bookmark a recipe
 */
export async function POST(request) {
    try {
        const meal = await request.json();
        
        if (!meal || typeof meal !== 'object') {
            return NextResponse.json(
                { message: "Invalid request body" }, 
                { status: 400 }
            );
        }

        const idMeal = sanitizeText(meal.idMeal);
        const strMeal = sanitizeText(meal.strMeal);

        // Validation: idMeal must be a non-empty numeric ID, strMeal must be a string
        if (!idMeal || !/^\d+$/.test(idMeal)) {
            return NextResponse.json(
                { message: "Missing or invalid idMeal (must be a numeric string)" }, 
                { status: 400 }
            );
        }
        if (!strMeal) {
            return NextResponse.json(
                { message: "Missing strMeal (recipe name)" }, 
                { status: 400 }
            );
        }

        const favorites = await readCookbook();
        
        // Avoid duplicate bookmarks
        if (favorites.some(fav => fav.idMeal === idMeal)) {
            return NextResponse.json(
                { message: "Recipe already favorited in cookbook" }, 
                { status: 409 }
            );
        }

        // Construct clean bookmark to prevent mass-assignment injection of arbitrary fields
        const newBookmark = {
            idMeal,
            strMeal,
            strMealThumb: sanitizeText(meal.strMealThumb),
            strCategory: sanitizeText(meal.strCategory),
            strArea: sanitizeText(meal.strArea),
            strInstructions: sanitizeText(meal.strInstructions),
            strYoutube: sanitizeText(meal.strYoutube),
            strTags: sanitizeText(meal.strTags),
            chefNotes: "",
            chefRating: 0,
            dateBookmarked: new Date().toLocaleDateString()
        };

        // Capture ingredients and measures safely (up to 20)
        for (let i = 1; i <= 20; i++) {
            const ingKey = `strIngredient${i}`;
            const measKey = `strMeasure${i}`;
            if (ingKey in meal) {
                newBookmark[ingKey] = sanitizeText(meal[ingKey]);
            }
            if (measKey in meal) {
                newBookmark[measKey] = sanitizeText(meal[measKey]);
            }
        }

        favorites.push(newBookmark);
        await writeCookbook(favorites);
        return NextResponse.json(newBookmark, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to process POST request", error: error.message }, 
            { status: 500 }
        );
    }
}
