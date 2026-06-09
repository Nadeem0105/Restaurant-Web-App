'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Global API wrappers removed; moved inside Home component to leverage TanStack Query hooks.

// Full details cache will be instantiated via React useRef inside the component.

const getTablesForRoom = (roomName) => {
    switch (roomName) {
        case "Main Dining Room":
            return [
                "Table #1 (Grand Fireplace)",
                "Table #2 (Window Alcove)",
                "Table #3 (Window Alcove)",
                "Table #4 (Central Promenade)",
                "Table #5 (Central Promenade)",
                "Table #6 (Piano Lounge Side)",
                "Table #7 (Grand Fireplace)",
                "Table #8 (Central Promenade)",
                "Table #9 (Piano Lounge)",
                "Table #10 (Gourmet Alcove)"
            ];
        case "Chef Table Experience":
            return [
                "Seat #1 (Head of Table)",
                "Seat #2 (Lead Chef View)",
                "Seat #3 (Lead Chef View)",
                "Seat #4 (Culinary Prep)",
                "Seat #5 (Culinary Prep)",
                "Seat #6 (Sommelier Station)",
                "Seat #7 (Sommelier Station)",
                "Seat #8 (Chef Counter)"
            ];
        case "Luxe Wine Cellar":
            return [
                "Table #1 (Vintage Oak)",
                "Table #2 (Sommelier Nook)",
                "Table #3 (Sommelier Nook)",
                "Table #4 (Candlelit Vault)",
                "Table #5 (Candlelit Vault)",
                "Table #6 (Grand Cru Arch)"
            ];
        default:
            return [];
    }
};

export default function Home() {
    const queryClient = useQueryClient();

    // ----------------------------------------------------------------------
    // Reactive States
    // ----------------------------------------------------------------------
    const [meals, setMeals] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [favoriteMode, setFavoriteMode] = useState(false);
    const [loading, setLoading] = useState(false);

    // ----------------------------------------------------------------------
    // TanStack Queries & Mutations
    // ----------------------------------------------------------------------
    // 1. Categories Query
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const response = await axios.get("https://www.themealdb.com/api/json/v1/1/categories.php");
            return response.data?.categories || [];
        }
    });

    useEffect(() => {
        if (categoriesData) {
            setCategories(categoriesData);
        }
    }, [categoriesData]);

    // 2. Favorites (Cookbook) Query
    const { data: favoritesData, refetch: refetchFavoritesQuery } = useQuery({
        queryKey: ['favorites'],
        queryFn: async () => {
            const response = await axios.get("/api/cookbook");
            return response.data;
        }
    });

    useEffect(() => {
        if (favoritesData) {
            setFavorites(favoritesData);
            if (favoriteMode) {
                setMeals(favoritesData);
            }
        }
    }, [favoritesData, favoriteMode]);

    // 3. Reservations Query
    const { data: reservationsData, refetch: refetchReservationsQuery } = useQuery({
        queryKey: ['reservations'],
        queryFn: async () => {
            const response = await axios.get("/api/reservation");
            return response.data;
        }
    });

    useEffect(() => {
        if (reservationsData) {
            setReservations(reservationsData);
        }
    }, [reservationsData]);

    // Mutations
    const postFavoriteMutation = useMutation({
        mutationFn: async (meal) => {
            const response = await axios.post("/api/cookbook", meal);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['favorites'] });
        }
    });

    const putFavoriteMutation = useMutation({
        mutationFn: async ({ mealId, updates }) => {
            const response = await axios.put(`/api/cookbook/${mealId}`, updates);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['favorites'] });
        }
    });

    const deleteFavoriteMutation = useMutation({
        mutationFn: async (mealId) => {
            const response = await axios.delete(`/api/cookbook/${mealId}`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['favorites'] });
        }
    });

    const postReservationMutation = useMutation({
        mutationFn: async (reservationData) => {
            const response = await axios.post("/api/reservation", reservationData);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reservations'] });
        }
    });

    const deleteReservationMutation = useMutation({
        mutationFn: async (id) => {
            const response = await axios.delete(`/api/reservation?id=${id}`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reservations'] });
        }
    });

    // ----------------------------------------------------------------------
    // API client wrappers implementing TanStack Query operations
    // ----------------------------------------------------------------------
    const CookbookAPI = {
        async get() {
            try {
                const response = await refetchFavoritesQuery();
                return {
                    status: 200,
                    ok: true,
                    data: response.data
                };
            } catch (e) {
                console.error("GET API Error:", e);
                return { status: 500, ok: false, message: e.message };
            }
        },
        async post(meal) {
            try {
                const data = await postFavoriteMutation.mutateAsync(meal);
                return {
                    status: 201,
                    ok: true,
                    data: data
                };
            } catch (e) {
                console.error("POST API Error:", e);
                return { 
                    status: e.response?.status || 500, 
                    ok: false, 
                    message: e.response?.data?.message || e.message 
                };
            }
        },
        async put(mealId, updates) {
            try {
                const data = await putFavoriteMutation.mutateAsync({ mealId, updates });
                return {
                    status: 200,
                    ok: true,
                    data: data
                };
            } catch (e) {
                console.error("PUT API Error:", e);
                return { 
                    status: e.response?.status || 500, 
                    ok: false, 
                    message: e.response?.data?.message || e.message 
                };
            }
        },
        async delete(mealId) {
            try {
                const data = await deleteFavoriteMutation.mutateAsync(mealId);
                return {
                    status: 200,
                    ok: true,
                    data: data
                };
            } catch (e) {
                console.error("DELETE API Error:", e);
                return { 
                    status: e.response?.status || 500, 
                    ok: false, 
                    message: e.response?.data?.message || e.message 
                };
            }
        }
    };

    const ReservationAPI = {
        async get() {
            try {
                const response = await refetchReservationsQuery();
                return {
                    status: 200,
                    ok: true,
                    data: response.data
                };
            } catch (e) {
                console.error("GET Reservation API Error:", e);
                return { status: 500, ok: false, message: e.message };
            }
        },
        async post(reservationData) {
            try {
                const data = await postReservationMutation.mutateAsync(reservationData);
                return {
                    status: 201,
                    ok: true,
                    data: data
                };
            } catch (e) {
                console.error("POST Reservation API Error:", e);
                return { 
                    status: e.response?.status || 500, 
                    ok: false, 
                    message: e.response?.data?.message || e.message 
                };
            }
        },
        async delete(id) {
            try {
                const data = await deleteReservationMutation.mutateAsync(id);
                return {
                    status: 200,
                    ok: true,
                    data: data
                };
            } catch (e) {
                console.error("DELETE Reservation API Error:", e);
                return { 
                    status: e.response?.status || 500, 
                    ok: false, 
                    message: e.response?.data?.message || e.message 
                };
            }
        }
    };
    
    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMeal, setModalMeal] = useState(null);
    const [modalLoading, setModalLoading] = useState(false);
    const [chefNotes, setChefNotes] = useState('');
    const [chefRating, setChefRating] = useState(0);
    const [journalStatus, setJournalStatus] = useState(null);
    const [journalSaving, setJournalSaving] = useState(false);
    const [ingredientsCheck, setIngredientsCheck] = useState({});

    // Cinematic slideshow state
    const [heroIndex, setHeroIndex] = useState(0);

    // Simulated Table Reservation System states
    const [reserveDate, setReserveDate] = useState("Today");
    const [reservePartySize, setReservePartySize] = useState(2);
    const [reserveTime, setReserveTime] = useState("7:00 PM");
    const [reserveName, setReserveName] = useState("");
    const [reserveEmail, setReserveEmail] = useState("");
    const [reserveSuccess, setReserveSuccess] = useState(false);
    const [reserveLoading, setReserveLoading] = useState(false);

    // Ambiance tab state
    const [ambianceTab, setAmbianceTab] = useState("Main Dining Room");

    // Dynamic Server Reservations log
    const [reservations, setReservations] = useState([]);
    const [bookingMode, setBookingMode] = useState(false);

    // Dynamic Visual Table map selectors
    const [selectedTable, setSelectedTable] = useState("");

    // Auto-select first available table on sanctuary/room switch
    useEffect(() => {
        const tables = getTablesForRoom(ambianceTab);
        const firstAvailable = tables.find(t => !reservations.some(res => res.ambianceTab === ambianceTab && res.selectedTable === t));
        setSelectedTable(firstAvailable || "");
    }, [ambianceTab, reservations]);

    // References
    const searchInputRef = useRef(null);
    const fullDetailsCacheRef = useRef({});
    const fullDetailsCache = fullDetailsCacheRef.current;

    // ----------------------------------------------------------------------
    // REST API & Recipe Fetching Services
    // ----------------------------------------------------------------------
    const loadFavoritesFromAPI = async () => {
        try {
            const response = await CookbookAPI.get();
            if (response.ok) {
                setFavorites(response.data);
            }
        } catch (e) {
            console.error("Could not fetch cookbook data:", e);
        }
    };

    const loadReservationsFromAPI = async () => {
        try {
            const response = await ReservationAPI.get();
            if (response.ok) {
                setReservations(response.data);
            }
        } catch (e) {
            console.error("Could not fetch active reservations:", e);
        }
    };

    const fetchCategoriesFromAPI = async () => {
        // Handled reactively by TanStack useQuery['categories']
    };

    const fetchRecipes = async (url) => {
        try {
            return await queryClient.fetchQuery({
                queryKey: ['recipes', url],
                queryFn: async () => {
                    const response = await axios.get(url);
                    return response.data;
                },
                staleTime: 5 * 60 * 1000,
            });
        } catch (error) {
            console.error("Could not load recipes:", error);
            return null;
        }
    };

    const loadDefaultRecipes = async () => {
        setLoading(true);
        setFavoriteMode(false);
        setActiveCategory('All');
        
        const data = await fetchRecipes("https://www.themealdb.com/api/json/v1/1/search.php?s=pasta");
        if (data && data.meals) {
            setMeals(data.meals);
            // Cache full details
            data.meals.forEach(meal => {
                fullDetailsCache[meal.idMeal] = meal;
            });
        } else {
            setMeals([]);
        }
        setLoading(false);
    };

    // ----------------------------------------------------------------------
    // Mount Initializations
    // ----------------------------------------------------------------------
    useEffect(() => {
        // Load bookmarks from LocalStorage
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadFavoritesFromAPI();
        
        // Fetch reservations list from API
        loadReservationsFromAPI();
        
        // Fetch horizontal categories scrollbar chips
        fetchCategoriesFromAPI();
        
        // Load default SUGGESTED meals (Pasta dishes)
        loadDefaultRecipes();

        // Autoplay hero slideshow every 5 seconds
        const heroInterval = setInterval(() => {
            setHeroIndex((prevIndex) => (prevIndex + 1) % 3);
        }, 5000);

        return () => clearInterval(heroInterval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ----------------------------------------------------------------------
    // Search Recipes Action (GET recipes by name)
    // ----------------------------------------------------------------------
    const handleSearch = async () => {
        const query = searchQuery.trim();
        if (!query) {
            loadDefaultRecipes();
            return;
        }

        setFavoriteMode(false);
        setBookingMode(false);
        setActiveCategory('');
        setLoading(true);

        const data = await fetchRecipes(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
        if (data && data.meals) {
            setMeals(data.meals);
            // Cache details
            data.meals.forEach(meal => {
                fullDetailsCache[meal.idMeal] = meal;
            });
        } else {
            setMeals([]);
        }
        setLoading(false);
    };

    // Clear search query and load defaults
    const clearSearch = () => {
        setSearchQuery('');
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
        setBookingMode(false);
        loadDefaultRecipes();
    };

    // ----------------------------------------------------------------------
    // Surprise Me (GET random recipe)
    // ----------------------------------------------------------------------
    const handleSurpriseMe = async () => {
        setFavoriteMode(false);
        setBookingMode(false);
        setActiveCategory('');
        setSearchQuery('');
        setLoading(true);

        const data = await fetchRecipes("https://www.themealdb.com/api/json/v1/1/random.php");
        if (data && data.meals) {
            setMeals(data.meals);
            fullDetailsCache[data.meals[0].idMeal] = data.meals[0]; // cache
            
            // Smoothly scroll down to the recipes explorer so the user instantly sees the surprise meal
            setTimeout(() => {
                const element = document.getElementById("menu-explore");
                if (element) {
                    element.scrollIntoView({ behavior: "smooth" });
                }
            }, 100);
        } else {
            setMeals([]);
        }
        setLoading(false);
    };

    // ----------------------------------------------------------------------
    // Category Chip Clicks
    // ----------------------------------------------------------------------
    const handleCategoryClick = async (categoryName) => {
        if (activeCategory === categoryName && !favoriteMode && !bookingMode) return;
        
        setFavoriteMode(false);
        setBookingMode(false);
        setActiveCategory(categoryName);
        setSearchQuery('');

        if (categoryName === 'All') {
            loadDefaultRecipes();
            return;
        }

        setLoading(true);
        const data = await fetchRecipes(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoryName}`);
        if (data && data.meals) {
            setMeals(data.meals);
        } else {
            setMeals([]);
        }
        setLoading(false);
    };

    // ----------------------------------------------------------------------
    // Favorites Cookbook View Toggle (GET local cookbook)
    // ----------------------------------------------------------------------
    const toggleFavoritesView = async () => {
        const nextMode = !favoriteMode;
        setFavoriteMode(nextMode);
        setBookingMode(false);

        if (nextMode) {
            setActiveCategory('');
            setSearchQuery('');
            setLoading(true);
            
            // GET /api/cookbook
            const response = await CookbookAPI.get();
            if (response.ok) {
                setFavorites(response.data);
                setMeals(response.data);
            }
            setLoading(false);
        } else {
            loadDefaultRecipes();
        }
    };

    const toggleBookingsView = async () => {
        const nextMode = !bookingMode;
        setBookingMode(nextMode);
        setFavoriteMode(false);

        if (nextMode) {
            setActiveCategory('');
            setSearchQuery('');
            setLoading(true);
            
            // GET /api/reservation
            const response = await ReservationAPI.get();
            if (response.ok) {
                setReservations(response.data);
            }
            setLoading(false);
        } else {
            loadDefaultRecipes();
        }
    };

    // ----------------------------------------------------------------------
    // Heart Click Bookmarking - POST/DELETE commands
    // ----------------------------------------------------------------------
    const handleFavoriteClick = async (e, mealId, mealObject) => {
        e.stopPropagation(); // Avoid card click detail window opening
        
        const isFav = favorites.some(fav => fav.idMeal === mealId);

        // We will fetch full details if not already in memory cache, to save full instructions in DB
        let mealDetails = favorites.find(fav => fav.idMeal === mealId) || fullDetailsCache[mealId];

        if (!mealDetails || !mealDetails.strInstructions) {
            // Fetch lookup first
            const lookup = await fetchRecipes(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
            if (lookup && lookup.meals && lookup.meals.length > 0) {
                mealDetails = lookup.meals[0];
                fullDetailsCache[mealId] = mealDetails;
            } else {
                return; // Error occurred, exit
            }
        }

        if (isFav) {
            // DELETE /api/cookbook/:id
            const response = await CookbookAPI.delete(mealId);
            if (response.ok) {
                const nextFavs = favorites.filter(fav => fav.idMeal !== mealId);
                setFavorites(nextFavs);
                
                // If modal is open, re-render to lock the journal notes section
                if (modalOpen && modalMeal && modalMeal.idMeal === mealId) {
                    setModalMeal(mealDetails);
                }

                // If in favorites view, update list
                if (favoriteMode) {
                    setMeals(nextFavs);
                }
            }
        } else {
            // POST /api/cookbook
            const response = await CookbookAPI.post(mealDetails);
            if (response.ok) {
                const nextFavs = [...favorites, response.data];
                setFavorites(nextFavs);
                
                // If modal open, re-render modal with saved database details
                if (modalOpen && modalMeal && modalMeal.idMeal === mealId) {
                    setModalMeal(response.data);
                    setChefNotes(response.data.chefNotes || '');
                    setChefRating(response.data.chefRating || 0);
                }
            }
        }
    };

    // ----------------------------------------------------------------------
    // Modal Flow & Chef's Journal Updates (PUT)
    // ----------------------------------------------------------------------
    const viewRecipeDetails = async (mealId) => {
        setModalOpen(true);
        setModalLoading(true);
        setJournalStatus(null);
        setIngredientsCheck({});

        // 1. Check if favorited (has rating/notes in database)
        let mealDetails = favorites.find(fav => fav.idMeal === mealId);
        
        // 2. Fallback to cache
        if (!mealDetails) {
            mealDetails = fullDetailsCache[mealId];
        }

        // 3. Fallback to network lookup API
        if (!mealDetails || !mealDetails.strInstructions) {
            const lookup = await fetchRecipes(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
            if (lookup && lookup.meals && lookup.meals.length > 0) {
                mealDetails = lookup.meals[0];
                fullDetailsCache[mealId] = mealDetails;
            } else {
                setModalOpen(false);
                return;
            }
        }

        setModalMeal(mealDetails);
        setChefNotes(mealDetails.chefNotes || '');
        setChefRating(mealDetails.chefRating || 0);
        setModalLoading(false);
    };

    const closeRecipeModal = () => {
        setModalOpen(false);
        setModalMeal(null);
    };

    // Star Click handler
    const setRatingStar = (val) => {
        setChefRating(val);
    };

    // Save Journal Notes - PUT /api/cookbook/:id
    const handleSaveChefJournal = async (mealId) => {
        setJournalSaving(true);
        setJournalStatus(null);

        // Execute PUT request
        const response = await CookbookAPI.put(mealId, {
            chefNotes: chefNotes,
            chefRating: chefRating
        });

        if (response.ok) {
            // Update react state
            const nextFavs = favorites.map(fav => {
                if (fav.idMeal === mealId) {
                    return response.data;
                }
                return fav;
            });
            setFavorites(nextFavs);
            setModalMeal(response.data);
            setJournalStatus({ text: "Chef's Journal updated successfully (HTTP 200 PUT)!", success: true });
        } else {
            setJournalStatus({ text: response.message || "Failed to update journal entry", success: false });
        }
        setJournalSaving(false);
    };

    // Trigger favoriting from inside the modal view
    const triggerFavoriteFromModal = async (e, mealId) => {
        await handleFavoriteClick(e, mealId, modalMeal);
    };

    // Checkbox toggler in ingredient list
    const toggleIngredientCheckbox = (index) => {
        setIngredientsCheck(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    // ----------------------------------------------------------------------
    // Formatting Helpers
    // ----------------------------------------------------------------------
    const getIngredientsList = (meal) => {
        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ingredient && ingredient.trim() !== '') {
                ingredients.push({
                    name: ingredient.trim(),
                    measure: measure ? measure.trim() : ''
                });
            }
        }
        return ingredients;
    };

    const getInstructionParagraphs = (instructions) => {
        if (!instructions) return [];
        return instructions
            .split(/\r?\n/)
            .filter(para => para.trim().length > 0);
    };

    // ----------------------------------------------------------------------
    // Skeletons Templates
    // ----------------------------------------------------------------------
    const renderSkeletonsGrid = (count = 6) => {
        const skeletons = [];
        for (let i = 0; i < count; i++) {
            skeletons.push(
                <div key={i} className="skeleton-card" aria-hidden="true">
                    <div className="skeleton-img"></div>
                    <div className="skeleton-details">
                        <div className="skeleton-info-header">
                            <div className="skeleton-tag"></div>
                            <div className="skeleton-title"></div>
                        </div>
                        <div className="skeleton-meta"></div>
                    </div>
                </div>
            );
        }
        return skeletons;
    };

     const handleSecureTable = async (e) => {
        e.preventDefault();
        if (!reserveName.trim() || !reserveEmail.trim()) {
            return;
        }
        setReserveLoading(true);
        try {
            const response = await ReservationAPI.post({
                ambianceTab,
                reserveDate,
                reservePartySize,
                reserveTime,
                reserveName,
                reserveEmail,
                selectedTable
            });
            if (response.ok) {
                setReserveSuccess(true);
                // Dynamically fetch updated active reservations to increment the badge count
                loadReservationsFromAPI();
            } else {
                console.error("Failed to secure table:", response);
                alert("Failed to hold sanctuary table. Please double check parameters.");
            }
        } catch (error) {
            console.error("Table post error:", error);
            alert("Unexpected error occurred while securing table.");
        } finally {
            setReserveLoading(false);
        }
    };

    const handleResetReservation = () => {
        setReserveName("");
        setReserveEmail("");
        setReserveSuccess(false);
        
        // Pre-select first available table for the current room
        const tables = getTablesForRoom(ambianceTab);
        const firstAvailable = tables.find(t => !reservations.some(res => res.ambianceTab === ambianceTab && res.selectedTable === t));
        setSelectedTable(firstAvailable || "");
    };

    const handleDeleteReservation = async (id) => {
        if (!confirm("Are you sure you want to cancel this exquisite dining sanctuary reservation?")) {
            return;
        }
        
        try {
            const response = await ReservationAPI.delete(id);
            if (response.ok) {
                // Dynamically fetch updated active reservations to refresh UI & badge counts
                loadReservationsFromAPI();
            } else {
                console.error("Failed to delete booking:", response);
                alert("Failed to release table hold. Please try again.");
            }
        } catch (error) {
            console.error("Delete booking error:", error);
            alert("Unexpected error occurred while canceling reservation.");
        }
    };

    return (
        <>
            {/* Background Ambient Glows */}
            <div className="glow-orb orb-1" aria-hidden="true"></div>
            <div className="glow-orb orb-2" aria-hidden="true"></div>

            <div className="app-container">
                {/* Header Area */}
                <header className="app-header">
                    <div className="header-content">
                        <div className="logo-area">
                            <span className="logo-icon">🍽️</span>
                            <h1 className="brand-title">Epicurean</h1>
                        </div>
                        <p className="brand-subtitle">Curate your culinary journey. Discover, save, and craft masterpieces.</p>
                    </div>
                    <div className="header-actions" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <button 
                            id="toggleFavoritesBtn" 
                            className={`favorites-toggle-btn ${favoriteMode ? 'active' : ''}`}
                            onClick={toggleFavoritesView}
                            aria-label="Toggle Saved Recipes"
                        >
                            <i className="fa-solid fa-heart"></i>
                            <span>My Cookbook</span>
                            <span id="favoritesCount" className="badge">{favorites.length}</span>
                        </button>
                        <button 
                            id="toggleReservationsBtn" 
                            className={`favorites-toggle-btn ${bookingMode ? 'active' : ''}`}
                            onClick={toggleBookingsView}
                            aria-label="Toggle Table Bookings"
                            style={{ 
                                borderColor: bookingMode ? 'var(--accent-gold)' : 'var(--border-glass)',
                                background: bookingMode ? 'var(--accent-gold)' : 'transparent',
                                color: bookingMode ? 'var(--bg-dark)' : 'var(--text-primary)'
                            }}
                        >
                            <i className="fa-solid fa-receipt"></i>
                            <span>Secured Tables</span>
                            <span id="reservationsCount" className="badge" style={{ 
                                backgroundColor: bookingMode ? 'var(--bg-dark)' : 'var(--accent-gold)',
                                color: bookingMode ? 'var(--accent-gold)' : 'var(--bg-dark)'
                            }}>{reservations.length}</span>
                        </button>
                    </div>
                </header>

                <main className="app-main">
                    {/* Immersive Cinematic Hero Slideshow */}
                    <section className="hero-section">
                        <div className="hero-overlay"></div>
                        <div className="hero-slides-container">
                            <div className={`hero-slide ${heroIndex === 0 ? 'active' : ''}`} style={{ backgroundImage: "url('https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=1600&auto=format&fit=crop&q=80')" }}></div>
                            <div className={`hero-slide ${heroIndex === 1 ? 'active' : ''}`} style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544025162-d76694265947?w=1600&auto=format&fit=crop&q=80')" }}></div>
                            <div className={`hero-slide ${heroIndex === 2 ? 'active' : ''}`} style={{ backgroundImage: "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&auto=format&fit=crop&q=80')" }}></div>
                        </div>
                        
                        <div className="hero-content">
                            {heroIndex === 0 && (
                                <div className="hero-slide-text animate-fadeIn">
                                    <span className="hero-tag">A Culinary Sanctuary</span>
                                    <h2 className="hero-title">Where Taste Meets Artistry</h2>
                                    <p className="hero-subtitle">Indulge in a bespoke gastronomic journey curated by world-class chefs. Browse our digital menu, customize recipes, and craft your personal culinary cookbook.</p>
                                </div>
                            )}
                            {heroIndex === 1 && (
                                <div className="hero-slide-text animate-fadeIn">
                                    <span className="hero-tag">Symphony of Flavors</span>
                                    <h2 className="hero-title">Crafted with Pure Passion</h2>
                                    <p className="hero-subtitle">We source local, sustainable, and organic ingredients to bring you recipes refined through decades of traditional and modern culinary excellence.</p>
                                </div>
                            )}
                            {heroIndex === 2 && (
                                <div className="hero-slide-text animate-fadeIn">
                                    <span className="hero-tag">Bespoke Gastronomy</span>
                                    <h2 className="hero-title">A Feast for the Senses</h2>
                                    <p className="hero-subtitle">Immerse yourself in spectacular culinary designs, curated with glowing ambient highlights, interactive filters, and staggered dish cascading animations.</p>
                                </div>
                            )}
                            
                            <div className="hero-buttons">
                                <a href="#menu-explore" className="btn btn-primary btn-hero">Explore Menu</a>
                                <button onClick={handleSurpriseMe} className="btn btn-secondary btn-hero-alt">Surprise Me</button>
                            </div>
                            
                            {/* Slide indicators */}
                            <div className="hero-slide-indicators">
                                <span className={`indicator-dot ${heroIndex === 0 ? 'active' : ''}`} onClick={() => setHeroIndex(0)}></span>
                                <span className={`indicator-dot ${heroIndex === 1 ? 'active' : ''}`} onClick={() => setHeroIndex(1)}></span>
                                <span className={`indicator-dot ${heroIndex === 2 ? 'active' : ''}`} onClick={() => setHeroIndex(2)}></span>
                            </div>
                        </div>
                    </section>

                    {/* Today's Chef's Specials Showcase */}
                    <section className="specials-section">
                        <div className="specials-header">
                            <span className="specials-tag">Highly Recommended</span>
                            <h2 className="specials-title">Today&apos;s Signature Masterpieces</h2>
                        </div>
                        <div className="specials-carousel">
                            <div className="special-card">
                                <div className="special-img-wrapper">
                                    <img src="https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80" alt="Smoked Salmon Pasta" />
                                </div>
                                <div className="special-details">
                                    <span className="special-badge">Signature</span>
                                    <h3 className="special-name">Smoked Salmon Pasta</h3>
                                    <p className="special-desc">Rich and velvety penne with wild smoked salmon, cream, fresh dill, and crushed pink peppercorns.</p>
                                    <span className="special-price">$26.50</span>
                                </div>
                            </div>
                            <div className="special-card">
                                <div className="special-img-wrapper">
                                    <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=80" alt="Artisan Truffle Pizza" />
                                </div>
                                <div className="special-details">
                                    <span className="special-badge">Award Winning</span>
                                    <h3 className="special-name">Artisan Truffle Pizza</h3>
                                    <p className="special-desc">Freshly rolled sourdough, black truffle paste, buffalo mozzarella, wild porcini mushrooms, and micro-herbs.</p>
                                    <span className="special-price">$28.00</span>
                                </div>
                            </div>
                            <div className="special-card">
                                <div className="special-img-wrapper">
                                    <img src="https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&auto=format&fit=crop&q=80" alt="Chocolate Soufflé" />
                                </div>
                                <div className="special-details">
                                    <span className="special-badge">Chef Dessert</span>
                                    <h3 className="special-name">Chocolate Soufflé</h3>
                                    <p className="special-desc">Luxurious 70% dark Belgian chocolate soufflé, served hot with liquid gold salted caramel center and Madagascar vanilla gelato.</p>
                                    <span className="special-price">$14.50</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Visual Ambiance Showcase Section */}
                    <section className="ambiance-section">
                        <div className="ambiance-header">
                            <span className="ambiance-tag">Ambiance Gallery</span>
                            <h2 className="ambiance-title">Explore Our Dining Sanctuaries</h2>
                            <div className="ambiance-tabs">
                                {["Main Dining Room", "Chef Table Experience", "Luxe Wine Cellar"].map(tab => (
                                    <button 
                                        key={tab}
                                        className={`ambiance-tab-btn ${ambianceTab === tab ? 'active' : ''}`}
                                        onClick={() => setAmbianceTab(tab)}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                        </div>
                        
                        <div className="ambiance-gallery-display">
                            {ambianceTab === "Main Dining Room" && (
                                <div className="ambiance-display-card animate-fadeIn">
                                    <div className="ambiance-img-side" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80')" }}></div>
                                    <div className="ambiance-info-side">
                                        <span className="info-tag">Elegant & Social</span>
                                        <h3>The Main Dining Hall</h3>
                                        <p>Surrounded by floor-to-ceiling architectural glass, warm pendant lamps, and sophisticated custom woodwork. The dining hall features open fire ovens and live jazz orchestrations to accompany your fine culinary discoveries.</p>
                                        <ul className="sanctuary-details">
                                            <li><i className="fa-solid fa-users"></i> Capacity: 120 guests</li>
                                            <li><i className="fa-solid fa-music"></i> Live Jazz: Thurs - Sat</li>
                                            <li><i className="fa-solid fa-bell"></i> Attire: Smart Elegant</li>
                                        </ul>
                                    </div>
                                </div>
                            )}
                            {ambianceTab === "Chef Table Experience" && (
                                <div className="ambiance-display-card animate-fadeIn">
                                    <div className="ambiance-img-side" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=800&auto=format&fit=crop&q=80')" }}></div>
                                    <div className="ambiance-info-side">
                                        <span className="info-tag">Exclusive & Bespoke</span>
                                        <h3>The Chef&apos;s Sanctuary Table</h3>
                                        <p>An immersive multi-sensory culinary table directly overlooking the active gourmet laboratory. Michelin-standard execution meets pure artistry, as you partake in a bespoke 9-course tasting menu curated live by our Lead Chef.</p>
                                        <ul className="sanctuary-details">
                                            <li><i className="fa-solid fa-users"></i> Capacity: 10 guests max</li>
                                            <li><i className="fa-solid fa-wand-magic-sparkles"></i> Direct Chef interaction</li>
                                            <li><i className="fa-solid fa-gift"></i> Custom menu souvenirs</li>
                                        </ul>
                                    </div>
                                </div>
                            )}
                            {ambianceTab === "Luxe Wine Cellar" && (
                                <div className="ambiance-display-card animate-fadeIn">
                                    <div className="ambiance-img-side" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&auto=format&fit=crop&q=80')" }}></div>
                                    <div className="ambiance-info-side">
                                        <span className="info-tag">Intimate & Historic</span>
                                        <h3>The Sommelier Wine Cellar</h3>
                                        <p>Descend into our historical subterranean chamber housing over 4,500 bottles of grand cru vintages, rare reserves, and artisan vineyards. Fully climate-controlled with custom brick arches, solid oak banquet tables, and intimate soft candlelight.</p>
                                        <ul className="sanctuary-details">
                                            <li><i className="fa-solid fa-wine-glass"></i> Vault: 4,500+ premium vintages</li>
                                            <li><i className="fa-solid fa-shield-halved"></i> High private confidentiality</li>
                                            <li><i className="fa-solid fa-award"></i> Private sommelier service</li>
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Visual Table Reservation Widget Section */}
                    <section className="reservation-section">
                        <div className="reservation-card-wrapper">
                            <div className="reservation-branding-side">
                                <span className="reserve-tag">Bespoke Table Bookings</span>
                                <h2>Secure Your Gastronomic Sanctuary</h2>
                                <p>Epicurean tables are booked rapidly. Plan ahead to guarantee a spectacular dining experience in your choice of sanctuary room. Enter your parameters to hold your table immediately.</p>
                                <div className="reserve-benefits">
                                    <div className="benefit-item">
                                        <i className="fa-solid fa-circle-check"></i>
                                        <span>Instant SMS & Email confirmation hold</span>
                                    </div>
                                    <div className="benefit-item">
                                        <i className="fa-solid fa-circle-check"></i>
                                        <span>Zero booking fees or reservation charge</span>
                                    </div>
                                    <div className="benefit-item">
                                        <i className="fa-solid fa-circle-check"></i>
                                        <span>15 minutes grace period allowed</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="reservation-interactive-side">
                                {reserveSuccess ? (
                                    <div className="reservation-success-pane animate-fadeIn">
                                        <div className="success-icon">
                                            <i className="fa-solid fa-champagne-glasses"></i>
                                        </div>
                                        <h3>Table Sanctuary Secured!</h3>
                                        <p className="success-desc">
                                            Congratulations! A premium table has been reserved for you.
                                        </p>
                                        <div className="reservation-summary">
                                            <ul>
                                                <li><span>Sanctuary Room</span> <strong>📍 {ambianceTab}</strong></li>
                                                <li><span>Specific Seat</span> <strong>🪑 {selectedTable || "Assigned on Arrival"}</strong></li>
                                                <li><span>Party Size</span> <strong>👥 {reservePartySize} Guests</strong></li>
                                                <li><span>Date Schedule</span> <strong>📅 {reserveDate}</strong></li>
                                                <li><span>Time Slot</span> <strong>⏰ {reserveTime}</strong></li>
                                                <li><span>Guest Name</span> <strong>👤 {reserveName}</strong></li>
                                                <li><span>Contact Hold</span> <strong>📧 {reserveEmail}</strong></li>
                                            </ul>
                                        </div>
                                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '15px' }}>
                                            *A custom calendar invitation and private sommelier pairing options have been dispatched.
                                        </p>
                                        <button className="btn btn-secondary" onClick={handleResetReservation}>
                                            <span>Secure Another Table</span>
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSecureTable} className="reservation-form">
                                        <h3>Configure Reservation Parameters</h3>
                                        <div className="form-row-grid">
                                            <div className="form-input-group">
                                                <label>1. Select Sanctuary Room</label>
                                                <select 
                                                    value={ambianceTab} 
                                                    onChange={(e) => setAmbianceTab(e.target.value)}
                                                    required
                                                >
                                                    <option value="Main Dining Room">Main Dining Room</option>
                                                    <option value="Chef Table Experience">Chef Table Experience</option>
                                                    <option value="Luxe Wine Cellar">Luxe Wine Cellar</option>
                                                </select>
                                            </div>
                                            
                                            <div className="form-input-group">
                                                <label>2. Choose Date</label>
                                                <div className="form-chips-container">
                                                     {["Today", "Tomorrow", "This Friday", "This Saturday"].map(d => (
                                                        <button 
                                                            type="button" 
                                                            key={d} 
                                                            className={`chip-select-btn ${reserveDate === d ? 'active' : ''}`}
                                                            onClick={() => setReserveDate(d)}
                                                        >
                                                            {d}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Interactive Sanctuary Floor Plan Map Interface */}
                                        <div className="form-input-group" style={{ gridColumn: '1 / -1', marginTop: '5px', marginBottom: '10px' }}>
                                            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span>3. Interactive Sanctuary Seat / Table Plan</span>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--accent-gold)', fontWeight: 'bold' }}>
                                                    {selectedTable ? `Held: ${selectedTable.split(' ')[0]} ${selectedTable.split(' ')[1]}` : 'Please select an available table'}
                                                </span>
                                            </label>
                                            
                                            <div className="interactive-floorplan" style={{
                                                background: 'rgba(0, 0, 0, 0.45)',
                                                border: '1px solid var(--border-glass)',
                                                borderRadius: 'var(--radius-md)',
                                                padding: '18px',
                                                marginTop: '6px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '12px',
                                                alignItems: 'center',
                                                boxShadow: 'inset 0 0 15px rgba(0,0,0,0.6)'
                                            }}>
                                                <div className="stage-indicator" style={{
                                                    fontSize: '0.72rem',
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '1px',
                                                    color: 'var(--text-muted)',
                                                    borderBottom: '1px solid var(--border-glass)',
                                                    width: '100%',
                                                    textAlign: 'center',
                                                    paddingBottom: '8px',
                                                    fontWeight: 'bold',
                                                    display: 'flex',
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}>
                                                    {ambianceTab === "Main Dining Room" && "🎹 Main Dining Hall • Central Jazz Stage Side"}
                                                    {ambianceTab === "Chef Table Experience" && "🔥 Culinary Prep Lab • Live Chef Counter Front"}
                                                    {ambianceTab === "Luxe Wine Cellar" && "🍷 Subterranean Vault • Grand Cru Sommelier Rack"}
                                                </div>

                                                <div className="table-map-grid" style={{
                                                    display: 'grid',
                                                    gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                                                    gap: '10px',
                                                    width: '100%',
                                                    justifyContent: 'center'
                                                }}>
                                                    {getTablesForRoom(ambianceTab).map((table) => {
                                                        const isBooked = reservations.some(res => res.ambianceTab === ambianceTab && res.selectedTable === table);
                                                        const isSelected = selectedTable === table;
                                                        
                                                        return (
                                                            <button
                                                                key={table}
                                                                type="button"
                                                                disabled={isBooked}
                                                                onClick={() => setSelectedTable(table)}
                                                                style={{
                                                                    padding: '10px 6px',
                                                                    borderRadius: 'var(--radius-sm)',
                                                                    border: isSelected ? '1px solid var(--accent-gold)' : '1px solid var(--border-glass)',
                                                                    background: isSelected ? 'rgba(212, 175, 55, 0.15)' : isBooked ? 'rgba(255, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.02)',
                                                                    color: isBooked ? 'var(--text-muted)' : 'var(--text-primary)',
                                                                    cursor: isBooked ? 'not-allowed' : 'pointer',
                                                                    opacity: isBooked ? 0.35 : 1,
                                                                    transition: 'all var(--transition-normal)',
                                                                    display: 'flex',
                                                                    flexDirection: 'column',
                                                                    alignItems: 'center',
                                                                    gap: '4px',
                                                                    boxShadow: isSelected ? '0 0 10px rgba(212, 175, 55, 0.25)' : 'none'
                                                                }}
                                                            >
                                                                <span style={{ fontSize: '1.2rem' }}>
                                                                    {isBooked ? '🔒' : isSelected ? '👑' : '🍽️'}
                                                                </span>
                                                                <span style={{ fontSize: '0.7rem', fontWeight: 'bold', textAlign: 'center' }}>
                                                                    {table.split(' ')[0]} {table.split(' ')[1]}
                                                                </span>
                                                                <span style={{ fontSize: '0.55rem', color: isSelected ? 'var(--accent-gold)' : 'var(--text-muted)' }}>
                                                                    {isBooked ? 'Secured' : isSelected ? 'Held' : 'Available'}
                                                                </span>
                                                            </button>
                                                        );
                                                     })}
                                                </div>

                                                {/* Floor Map Legend */}
                                                <div className="map-legend" style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', justifyContent: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid var(--border-glass)' }}></span> Available
                                                    </span>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(212, 175, 55, 0.3)', border: '1px solid var(--accent-gold)' }}></span> Your Selection
                                                    </span>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255, 0, 0, 0.2)', border: '1px solid rgba(255, 0, 0, 0.4)' }}></span> Secured / Booked
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                         
                                        <div className="form-row-grid">
                                            <div className="form-input-group">
                                                <label>4. Party Size (Guests)</label>
                                                <div className="counter-picker">
                                                    <button 
                                                        type="button" 
                                                        onClick={() => setReservePartySize(prev => Math.max(1, prev - 1))}
                                                    >-</button>
                                                    <span>👥 {reservePartySize} Guests</span>
                                                    <button 
                                                        type="button" 
                                                        onClick={() => setReservePartySize(prev => Math.min(12, prev + 1))}
                                                    >+</button>
                                                </div>
                                            </div>
                                            
                                            <div className="form-input-group">
                                                <label>5. Hour Select</label>
                                                <div className="form-chips-container">
                                                    {["5:30 PM", "7:00 PM", "8:30 PM", "9:30 PM"].map(t => (
                                                        <button 
                                                            type="button" 
                                                            key={t} 
                                                            className={`chip-select-btn ${reserveTime === t ? 'active' : ''}`}
                                                            onClick={() => setReserveTime(t)}
                                                        >
                                                            {t}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                         
                                        <div className="form-input-group">
                                            <label>6. Contact Verification Details</label>
                                            <div className="double-inputs">
                                                <input 
                                                    type="text" 
                                                    placeholder="Your full name..." 
                                                    value={reserveName}
                                                    onChange={(e) => setReserveName(e.target.value)}
                                                    required 
                                                />
                                                <input 
                                                    type="email" 
                                                    placeholder="Your email address..." 
                                                    value={reserveEmail}
                                                    onChange={(e) => setReserveEmail(e.target.value)}
                                                    required 
                                                />
                                            </div>
                                        </div>
                                         
                                        <button type="submit" className="btn btn-primary btn-submit-reserve" disabled={reserveLoading}>
                                            {reserveLoading ? (
                                                <>
                                                    <i className="fa-solid fa-spinner fa-spin"></i>
                                                    <span>Acquiring sanctuary access...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fa-solid fa-receipt"></i>
                                                    <span>Secure My Table</span>
                                                </>
                                            )}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Anchored Explore ID */}
                    <div id="menu-explore" style={{ scrollMarginTop: '40px' }}></div>

                    {/* Controls Search Section */}
                    <section className="controls-section" aria-label="Search and Controls">
                        <div className="search-wrapper">
                            <div className="search-bar">
                                <i className="fa-solid fa-magnifying-glass search-bar-icon"></i>
                                <input 
                                    ref={searchInputRef}
                                    type="text" 
                                    id="searchInput" 
                                    placeholder="Search by ingredient, dish name, or keyword..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    autoComplete="off"
                                />
                                <button 
                                    id="clearSearchBtn" 
                                    className={`clear-btn ${searchQuery.length > 0 ? 'visible' : ''}`}
                                    onClick={clearSearch}
                                    aria-label="Clear search"
                                >
                                    <i className="fa-solid fa-xmark"></i>
                                </button>
                            </div>
                            <div className="action-buttons">
                                <button id="searchBtn" className="btn btn-primary" onClick={handleSearch}>
                                    <span>Search</span>
                                </button>



                                <button id="randomBtn" className="btn btn-secondary" onClick={handleSurpriseMe}>
                                    <i className="fa-solid fa-shuffle"></i>
                                    <span>Surprise Me</span>
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Scrollable Categories Navigation Section */}
                    <section className="categories-section" aria-label="Categories">
                        <div className="categories-header">
                            <h2 className="section-title">Explore Cuisine Categories</h2>
                            <div className="scroll-indicators">
                                <span className="scroll-hint"><i className="fa-solid fa-left-right"></i> Scroll categories</span>
                            </div>
                        </div>
                        <div id="categoryContainer" className="category-scroll-container">
                            <div 
                                className={`category-chip ${activeCategory === 'All' && !favoriteMode ? 'active' : ''}`} 
                                onClick={() => handleCategoryClick('All')}
                            >
                                <span>🌍 All Cuisines</span>
                            </div>
                            {categories.map((cat) => (
                                <div 
                                    key={cat.idCategory}
                                    className={`category-chip ${activeCategory === cat.strCategory && !favoriteMode ? 'active' : ''}`} 
                                    onClick={() => handleCategoryClick(cat.strCategory)}
                                >
                                    <img src={cat.strCategoryThumb} alt={cat.strCategory} loading="lazy" />
                                    <span>{cat.strCategory}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Recipes display section */}
                    <section className="recipes-section" aria-label="Recipe Results">
                        <div className="results-meta">
                            <h3 id="resultsHeading" className="results-heading">
                                {favoriteMode ? "My Personal Cookbook" : 
                                 bookingMode ? "Epicurean Sanctuary Bookings" :
                                 searchQuery.trim().length > 0 ? `Search Results for "${searchQuery}"` :
                                 activeCategory ? `Exquisite ${activeCategory} Recipes` : "Featured Gourmet Suggestions"}
                            </h3>
                            <span id="resultsCount" className="results-count">
                                {loading ? "Loading..." : 
                                 bookingMode ? `${reservations.length} table ${reservations.length === 1 ? 'reservation' : 'reservations'} secured` :
                                 `${meals.length} ${meals.length === 1 ? 'masterpiece' : 'masterpieces'} discovered`}
                            </span>
                        </div>
                        
                        <div id="mealContainer" className="meals-grid">
                            {loading ? (
                                renderSkeletonsGrid(meals.length || 6)
                            ) : bookingMode ? (
                                reservations.length === 0 ? (
                                    <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                                        <div className="empty-icon">
                                            <i className="fa-solid fa-receipt"></i>
                                        </div>
                                        <h4 className="empty-title">No Active Table Reservations</h4>
                                        <p className="empty-text">Secure a bespoke dining sanctuary room using the booking scheduler above to hold your table immediately.</p>
                                    </div>
                                ) : (
                                    <div className="reservations-log-grid" style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                                        {reservations.map((res) => (
                                            <div key={res.id} className="reservation-log-card animate-fadeIn" style={{
                                                background: 'var(--bg-card)',
                                                border: '1px solid var(--border-glass)',
                                                borderRadius: 'var(--radius-md)',
                                                padding: '24px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '15px',
                                                transition: 'all var(--transition-normal)',
                                                boxShadow: 'var(--shadow-soft)'
                                            }}>
                                                <div className="log-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
                                                    <span style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-gold)', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="fa-solid fa-champagne-glasses"></i>
                                                        <span>📍 {res.ambianceTab}</span>
                                                    </span>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                        ID: #{res.id.slice(-6)}
                                                    </span>
                                                </div>
                                                <div className="log-card-details" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
                                                    <div>
                                                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Host Name</span>
                                                        <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>👤 {res.reserveName}</span>
                                                    </div>
                                                    <div>
                                                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Contact Email</span>
                                                        <span style={{ color: 'var(--text-secondary)' }}>📧 {res.reserveEmail}</span>
                                                    </div>
                                                    <div>
                                                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Schedule Details</span>
                                                        <span style={{ color: 'var(--text-primary)' }}>📅 {res.reserveDate} @ {res.reserveTime}</span>
                                                    </div>
                                                    <div>
                                                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Specific Seat / Table</span>
                                                        <span style={{ color: 'var(--accent-gold)', fontWeight: 'bold' }}>🪑 {res.selectedTable || "Assigned on Arrival"}</span>
                                                    </div>
                                                    <div>
                                                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Party Size</span>
                                                        <span style={{ color: 'var(--accent-gold)' }}>👥 {res.reservePartySize} Guests</span>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-glass)', paddingTop: '12px', marginTop: '4px' }}>
                                                    <button 
                                                        className="btn btn-secondary-alt" 
                                                        onClick={() => handleDeleteReservation(res.id)}
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            fontSize: '0.75rem', 
                                                            borderColor: 'rgba(255, 75, 75, 0.4)', 
                                                            background: 'rgba(255, 75, 75, 0.05)',
                                                            color: '#ff4d4d',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '6px',
                                                            cursor: 'pointer',
                                                            transition: 'all var(--transition-normal)'
                                                        }}
                                                    >
                                                        <i className="fa-solid fa-trash-can"></i>
                                                        <span>Cancel Table Reservation</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )
                            ) : meals.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">
                                        <i className="fa-solid fa-face-sad-tear"></i>
                                    </div>
                                    <h4 className="empty-title">No Recipes Found</h4>
                                    <p className="empty-text">We couldn&apos;t locate any dishes matching your parameters. Try searching for &quot;chicken&quot;, &quot;beef&quot;, &quot;chocolate&quot;, or surprise yourself!</p>
                                    <button className="btn btn-primary" onClick={handleSurpriseMe}>
                                        <i className="fa-solid fa-shuffle"></i>
                                        <span>Try a Random Recipe</span>
                                    </button>
                                </div>
                            ) : (
                                meals.map((meal) => {
                                    const isFav = favorites.some(fav => fav.idMeal === meal.idMeal);
                                    return (
                                        <article 
                                            key={meal.idMeal} 
                                            className="meal-card" 
                                            data-id={meal.idMeal}
                                        >
                                            <div className="meal-image-wrapper">
                                                <img 
                                                    className="meal-image" 
                                                    src={meal.strMealThumb} 
                                                    alt={meal.strMeal} 
                                                    loading="lazy"
                                                />
                                                <div className="meal-image-overlay"></div>
                                                <button 
                                                    className={`fav-btn ${isFav ? 'active' : ''}`}
                                                    onClick={(e) => handleFavoriteClick(e, meal.idMeal, meal)} 
                                                    aria-label="Save to Cookbook"
                                                >
                                                    <i className={isFav ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
                                                </button>
                                                <span className="meal-cuisine-tag">{meal.strArea || "Global"}</span>
                                            </div>
                                            <div className="meal-card-details">
                                                <div className="meal-info-header">
                                                    <span className="meal-category-tag">{meal.strCategory || activeCategory || "Gourmet"}</span>
                                                    <h3 className="meal-title">{meal.strMeal}</h3>
                                                </div>
                                                <div className="card-action-wrapper">
                                                    <span className="recipe-link" onClick={() => viewRecipeDetails(meal.idMeal)}>
                                                        <span>View Recipe</span>
                                                        <i className="fa-solid fa-arrow-right"></i>
                                                    </span>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </main>

                <footer className="app-footer">
                    <div className="footer-content-grid">
                        <div className="footer-brand-info">
                            <h2 className="footer-logo">Epicurean</h2>
                            <p className="footer-bio">A sanctuary for epicures, crafting unforgettable dining experiences with locally sourced organic ingredients and modern culinary techniques.</p>
                            <div className="social-links">
                                <a href="#" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
                                <a href="#" aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
                                <a href="#" aria-label="Twitter"><i className="fa-brands fa-x-twitter"></i></a>
                                <a href="#" aria-label="Pinterest"><i className="fa-brands fa-pinterest"></i></a>
                            </div>
                        </div>
                        <div className="footer-hours">
                            <h3>Hours of Artistry</h3>
                            <ul>
                                <li><span>Monday - Thursday</span> <span>5:00 PM - 10:00 PM</span></li>
                                <li><span>Friday - Saturday</span> <span>4:30 PM - 11:00 PM</span></li>
                                <li><span>Sunday Brunch</span> <span>10:30 AM - 3:00 PM</span></li>
                                <li><span>Sunday Dinner</span> <span>5:00 PM - 9:30 PM</span></li>
                            </ul>
                        </div>
                        <div className="footer-contact">
                            <h3>Contact & Location</h3>
                            <p><i className="fa-solid fa-location-dot"></i> 452 Gourmet Boulevard, Culinary District, NY</p>
                            <p><i className="fa-solid fa-phone"></i> +1 (212) 555-8902</p>
                            <p><i className="fa-solid fa-envelope"></i> reservations@epicurean.com</p>
                        </div>
                        <div className="footer-map-container">
                            <h3>Find Our Sanctuary</h3>
                            <div className="simulated-map">
                                <div className="map-overlay"></div>
                                <iframe 
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.4284947932644!2d-73.98731968459385!3d40.75797877932688!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25859c25f5431%3A0x6e9f1a23c3b0f5ef!2sTimes%20Square!5e0!3m2!1sen!2sus!4v1685718902789!5m2!1sen!2sus" 
                                    width="100%" 
                                    height="140" 
                                    style={{ border: 0, borderRadius: 'var(--radius-sm)' }} 
                                    allowFullScreen="" 
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Epicurean Location Map"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>&copy; {new Date().getFullYear()} Epicurean Restaurant Group. Sourced via TheMealDB. Tailored with gold and luxury.</p>
                    </div>
                </footer>
            </div>

            {/* Immersive Recipe Detailed Modal */}
            <div id="recipeModal" className={`modal ${modalOpen ? 'open' : ''}`} role="dialog" aria-modal="true" aria-hidden={!modalOpen}>
                <div className="modal-overlay" onClick={closeRecipeModal}></div>
                <div className="modal-window">
                    <button id="closeModalBtn" className="modal-close-btn" onClick={closeRecipeModal} aria-label="Close detailed recipe window">
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                    <div id="modalContent" className="modal-body">
                        {modalLoading ? (
                            <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                <div className="empty-icon" style={{ color: 'var(--accent-gold)', fontSize: '2.5rem' }}>
                                    <i className="fa-solid fa-utensils fa-spin"></i>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontStyle: 'italic' }}>Setting up culinary workspace...</p>
                            </div>
                        ) : modalMeal && (
                            <>
                                <div className="modal-header-hero">
                                    <img className="modal-hero-img" src={modalMeal.strMealThumb} alt={modalMeal.strMeal} />
                                    <div className="modal-hero-overlay"></div>
                                    <div className="modal-hero-content">
                                        <div className="modal-category-area">
                                            <span className="modal-cat-tag">{modalMeal.strCategory || 'Gourmet'}</span>
                                            <span className="modal-area-tag">{modalMeal.strArea || 'International'}</span>
                                        </div>
                                        <h2 className="modal-title-main">{modalMeal.strMeal}</h2>
                                    </div>
                                </div>

                                <div className="modal-inner-content">
                                    <aside className="modal-ingredients-column">
                                        <h3 className="modal-section-title">
                                            <i className="fa-solid fa-list-check"></i>
                                            <span>Ingredients</span>
                                        </h3>
                                        <ul className="ingredients-list">
                                            {getIngredientsList(modalMeal).map((ing, idx) => (
                                                <li key={idx} className="ingredient-item">
                                                    <input 
                                                        type="checkbox" 
                                                        id={`ing-${idx}`} 
                                                        className="ingredient-checkbox"
                                                        checked={!!ingredientsCheck[idx]}
                                                        onChange={() => toggleIngredientCheckbox(idx)}
                                                    />
                                                    <label htmlFor={`ing-${idx}`} className="ingredient-text">
                                                        <strong>{ing.name}</strong> {ing.measure && <> &mdash; {ing.measure}</>}
                                                    </label>
                                                </li>
                                            ))}
                                        </ul>
                                    </aside>

                                    <section className="modal-instructions-column">
                                        <h3 className="modal-section-title">
                                            <i className="fa-solid fa-kitchen-set"></i>
                                            <span>Method Instructions</span>
                                        </h3>
                                        <div className="instructions-wrapper">
                                            <div className="instructions-steps">
                                                {getInstructionParagraphs(modalMeal.strInstructions).map((para, idx) => (
                                                    <div key={idx} className="step-paragraph">{para.trim()}</div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="modal-actions-bar">
                                            {modalMeal.strYoutube && (
                                                <a href={modalMeal.strYoutube} target="_blank" rel="noopener noreferrer" className="btn btn-primary modal-btn btn-youtube">
                                                    <i className="fa-brands fa-youtube"></i>
                                                    <span>Watch Video Tutorial</span>
                                                </a>
                                            )}
                                            {modalMeal.strSource && (
                                                <a href={modalMeal.strSource} target="_blank" rel="noopener noreferrer" className="btn btn-secondary modal-btn btn-web">
                                                    <i className="fa-solid fa-globe"></i>
                                                    <span>Original Recipe Link</span>
                                                </a>
                                            )}
                                        </div>
                                    </section>
                                    
                                    {/* Simulated REST API PUT: Chef Journal Section */}
                                    <section className="chef-journal" id="chefJournalSection">
                                        <h3 className="modal-section-title">
                                            <i className="fa-solid fa-feather-pointed"></i>
                                            <span>Chef&apos;s Journal (Simulated REST PUT)</span>
                                        </h3>
                                        {favorites.some(fav => fav.idMeal === modalMeal.idMeal) ? (
                                            <div className="chef-journal-inputs">
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '5px' }}>
                                                    This recipe is saved in your cookbook! Rate this dish and add your custom culinary adjustments below:
                                                </p>
                                                <div className="rating-stars" id="ratingStars">
                                                    {[1, 2, 3, 4, 5].map(val => (
                                                        <span 
                                                            key={val}
                                                            className={`star ${val <= chefRating ? 'active' : ''}`} 
                                                            onClick={() => setRatingStar(val)}
                                                            style={{ cursor: 'pointer' }}
                                                        >
                                                            <i className={val <= chefRating ? "fa-solid fa-star" : "fa-regular fa-star"}></i>
                                                        </span>
                                                    ))}
                                                </div>
                                                <textarea 
                                                    id="chefNotesInput" 
                                                    placeholder="Add your notes... (e.g. Needs 10 more minutes in the oven, pair with white wine, extra oregano)"
                                                    value={chefNotes}
                                                    onChange={(e) => setChefNotes(e.target.value)}
                                                />
                                                <button 
                                                    className="btn btn-primary btn-save-notes" 
                                                    disabled={journalSaving}
                                                    onClick={() => handleSaveChefJournal(modalMeal.idMeal)}
                                                >
                                                    {journalSaving ? (
                                                        <>
                                                            <i className="fa-solid fa-spinner fa-spin"></i>
                                                            <span>Saving entry...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fa-solid fa-floppy-disk"></i>
                                                            <span>Save Journal Entry (PUT)</span>
                                                        </>
                                                    )}
                                                </button>
                                                {journalStatus && (
                                                    <span className={`journal-status ${journalStatus.success ? 'success' : 'error'}`}>
                                                        <i className={journalStatus.success ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"}></i>
                                                        {" "}{journalStatus.text}
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="chef-journal-inputs" style={{ alignItems: 'center', textAlign: 'center', padding: '25px' }}>
                                                <i className="fa-solid fa-book-bookmark" style={{ fontSize: '2rem', color: 'var(--accent-gold)', opacity: 0.5, marginBottom: '12px' }}></i>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '450px', marginBottom: '15px' }}>
                                                    Save this recipe to your Cookbook to unlock the Chef&apos;s Journal, where you can rate this recipe and record your custom cooking notes!
                                                </p>
                                                <button 
                                                    className="btn btn-secondary" 
                                                    onClick={(e) => triggerFavoriteFromModal(e, modalMeal.idMeal)} 
                                                    style={{ padding: '10px 20px', fontSize: '0.88rem' }}
                                                >
                                                    <i className="fa-solid fa-heart" style={{ color: 'var(--accent-coral)' }}></i>
                                                    <span>Add to Cookbook (POST)</span>
                                                </button>
                                            </div>
                                        )}
                                    </section>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
