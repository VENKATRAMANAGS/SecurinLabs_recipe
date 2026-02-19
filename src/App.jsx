import React, { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./supabaseClient";
import chefImg from "./assets/chief.jpeg";

function App() {
  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newRecipe, setNewRecipe] = useState({
    title: "",
    cuisine: "",
    rating: "",
    total_time: "",
    serves: ""
  });

  const fetchRecipes = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("recipes").select("*");
    if (error) setError(`Failed to load recipes: ${error.message}`);
    else {
      setRecipes(data);
      setFilteredRecipes(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  useEffect(() => {
    setFilteredRecipes(
      recipes.filter((recipe) =>
        recipe.title.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, recipes]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewRecipe((prev) => ({ ...prev, [name]: value }));
  };

  const addRecipe = async (e) => {
    e.preventDefault();
    const { title, cuisine, rating, total_time, serves } = newRecipe;
    if (!title || !cuisine || !rating || !total_time || !serves) {
      alert("Please fill in all required fields.");
      return;
    }
    const { error } = await supabase.from("recipes").insert([
      {
        title,
        cuisine,
        rating: parseFloat(rating),
        total_time: parseInt(total_time),
        serves: parseInt(serves)
      }
    ]);
    if (error) alert("Error adding recipe: " + error.message);
    else {
      setNewRecipe({
        title: "",
        cuisine: "",
        rating: "",
        total_time: "",
        serves: ""
      });
      fetchRecipes();
    }
  };

  const deleteRecipe = async (id) => {
    if (!window.confirm("Are you sure you want to delete this recipe?")) return;
    const { error } = await supabase.from("recipes").delete().eq("id", id);
    if (error) alert("Error deleting recipe: " + error.message);
    else fetchRecipes();
  };

  return (
    <div className="container">
      <div className="chef-img" style={{ backgroundImage: `url(${chefImg})` }}></div>
      <h1 className="title">🍽 Recipe Explorer</h1>
      <input
        type="text"
        placeholder="Search recipe..."
        className="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <form className="add-recipe-form" onSubmit={addRecipe}>
        <h2>Add New Recipe</h2>
        <input type="text" name="title" placeholder="Title" value={newRecipe.title} onChange={handleInputChange} required />
        <input type="text" name="cuisine" placeholder="Cuisine" value={newRecipe.cuisine} onChange={handleInputChange} required />
        <input type="number" name="rating" placeholder="Rating (0-5)" value={newRecipe.rating} step="0.1" min="0" max="5" onChange={handleInputChange} required />
        <input type="number" name="total_time" placeholder="Total Time (mins)" value={newRecipe.total_time} onChange={handleInputChange} required />
        <input type="number" name="serves" placeholder="Serves" value={newRecipe.serves} onChange={handleInputChange} required />
        <button type="submit" className="btn add-btn">➕ Add Recipe</button>
      </form>

      {loading && (
        <div className="card-container">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card skeleton">
              <div className="skeleton-img"></div>
              <div className="skeleton-text"></div>
              <div className="skeleton-text short"></div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <div className="card-container">
        {!loading && !error && filteredRecipes.length === 0 && <p>No recipes found for "{search}"</p>}
        {!loading && !error &&
          filteredRecipes.map((recipe) => (
            <div className="card" key={recipe.id}>
              <div className="recipe-img placeholder">🍲</div>
              <div className="card-content">
                <h3 className="recipe-title">{recipe.title}</h3>
                <p className="cuisine">
                  <strong>Cuisine:</strong> {recipe.cuisine}{" "}
                  {recipe.rating >= 4.8 && <span className="badge">⭐ Top Rated</span>}
                </p>
                <p className="rating">{"⭐".repeat(Math.floor(recipe.rating))} ({recipe.rating})</p>
                <p><strong>Total Time:</strong> ⏱ {recipe.total_time} mins</p>
                <p><strong>Serves:</strong> 👨‍👩‍👧 {recipe.serves}</p>
                <div className="card-actions">
                  <button className="btn favorite" onClick={() => deleteRecipe(recipe.id)}>🗑 Delete</button>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default App;
