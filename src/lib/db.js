import { kv } from '@vercel/kv';
import fs from 'fs';
import path from 'path';

// Define path to our server-side JSON databases for local development fallback
const COOKBOOK_DB_PATH = path.join(process.cwd(), 'cookbook_db.json');
const RESERVATIONS_DB_PATH = path.join(process.cwd(), 'reservations_db.json');

// Check if Vercel KV environment variables are configured
const isKVConfigured = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

/**
 * Reads cookbook bookmark items from Vercel KV or local JSON file
 */
export async function readCookbook() {
    if (isKVConfigured) {
        try {
            const data = await kv.get('cookbook');
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Vercel KV read error (cookbook):", error);
            return [];
        }
    } else {
        try {
            if (!fs.existsSync(COOKBOOK_DB_PATH)) {
                fs.writeFileSync(COOKBOOK_DB_PATH, JSON.stringify([]));
                return [];
            }
            const fileContent = fs.readFileSync(COOKBOOK_DB_PATH, 'utf8');
            return fileContent ? JSON.parse(fileContent) : [];
        } catch (error) {
            console.error("Local database read error (cookbook):", error);
            return [];
        }
    }
}

/**
 * Saves cookbook bookmark items to Vercel KV or local JSON file
 */
export async function writeCookbook(data) {
    if (isKVConfigured) {
        try {
            await kv.set('cookbook', data);
        } catch (error) {
            console.error("Vercel KV write error (cookbook):", error);
            throw new Error("Failed to write to KV database");
        }
    } else {
        try {
            fs.writeFileSync(COOKBOOK_DB_PATH, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error("Local database write error (cookbook):", error);
            throw new Error("Failed to write to local database");
        }
    }
}

/**
 * Reads reservation items from Vercel KV or local JSON file
 */
export async function readReservations() {
    if (isKVConfigured) {
        try {
            const data = await kv.get('reservations');
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Vercel KV read error (reservations):", error);
            return [];
        }
    } else {
        try {
            if (!fs.existsSync(RESERVATIONS_DB_PATH)) {
                fs.writeFileSync(RESERVATIONS_DB_PATH, JSON.stringify([]));
                return [];
            }
            const fileContent = fs.readFileSync(RESERVATIONS_DB_PATH, 'utf8');
            return fileContent ? JSON.parse(fileContent) : [];
        } catch (error) {
            console.error("Local database read error (reservations):", error);
            return [];
        }
    }
}

/**
 * Saves reservation items to Vercel KV or local JSON file
 */
export async function writeReservations(data) {
    if (isKVConfigured) {
        try {
            await kv.set('reservations', data);
        } catch (error) {
            console.error("Vercel KV write error (reservations):", error);
            throw new Error("Failed to write to KV database");
        }
    } else {
        try {
            fs.writeFileSync(RESERVATIONS_DB_PATH, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error("Local database write error (reservations):", error);
            throw new Error("Failed to write to local database");
        }
    }
}
