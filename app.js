const listings = [
  {
    id: 1,
    title: "Sunlit apartment with a little terrace",
    city: "Valencia",
    neighborhood: "Ruzafa",
    price: 1150,
    beds: 2,
    baths: 1,
    area: 78,
    label: "A little extra",
    daysAgo: 1,
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    title: "Calm, character-filled home near the park",
    city: "Madrid",
    neighborhood: "Chamberí",
    price: 1450,
    beds: 2,
    baths: 1,
    area: 83,
    label: "Just listed",
    daysAgo: 0,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    title: "A bright spot close to the old town",
    city: "Seville",
    neighborhood: "Alameda",
    price: 890,
    beds: 2,
    baths: 1,
    area: 70,
    label: "Good value",
    daysAgo: 3,
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    title: "Easy-going city living, with room to breathe",
    city: "Barcelona",
    neighborhood: "Poblenou",
    price: 1680,
    beds: 2,
    baths: 2,
    area: 91,
    label: "Near the beach",
    daysAgo: 2,
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    title: "Your own sunny corner in the city",
    city: "Málaga",
    neighborhood: "El Perchel",
    price: 980,
    beds: 1,
    baths: 1,
    area: 61,
    label: "Sunny days",
    daysAgo: 4,
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    title: "Room to settle in, steps from the river",
    city: "Bilbao",
    neighborhood: "Deusto",
    price: 1080,
    beds: 3,
    baths: 1,
    area: 88,
    label: "Room to grow",
    daysAgo: 5,
    image: "https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=900&q=80",
  },
];

const cityInsights = {
  Valencia: {
    rent: "€1,100–1,400",
    sun: "300+",
    transit: "Metro, tram & bike",
    summary: "Beach days, a lively food scene, and a relaxed pace with the city close at hand.",
    tags: ["Beach & green space", "Easy cycling", "Lively local markets"],
  },
  Madrid: {
    rent: "€1,500–2,000",
    sun: "280+",
    transit: "Metro & commuter rail",
    summary: "A capital with a neighborhood feel, late dinners, and something happening around every corner.",
    tags: ["Excellent transit", "Culture & nightlife", "Big city energy"],
  },
  Barcelona: {
    rent: "€1,600–2,200",
    sun: "280+",
    transit: "Metro, tram & bus",
    summary: "Mediterranean living meets big-city culture, from beachside mornings to lively evenings.",
    tags: ["Coast & city", "Walkable streets", "Creative scene"],
  },
  Seville: {
    rent: "€850–1,200",
    sun: "300+",
    transit: "Tram, bus & cycling",
    summary: "A warm, welcoming city known for its historic streets, neighborhood plazas, and long lunches.",
    tags: ["Historic center", "Local plazas", "Great value"],
  },
  Málaga: {
    rent: "€1,000–1,500",
    sun: "300+",
    transit: "Metro & commuter rail",
    summary: "Coastal calm with a growing arts scene and an easy connection to the rest of the Costa del Sol.",
    tags: ["Mediterranean coast", "Arts & food", "Outdoor living"],
  },
  Bilbao: {
    rent: "€950–1,300",
    sun: "170+",
    transit: "Metro, tram & bus",
    summary: "A compact, design-minded city surrounded by green hills and celebrated for its food.",
    tags: ["Green surroundings", "Food culture", "Compact & connected"],
  },
};

const searchInput = document.querySelector("#search");
const cityFilter = document.querySelector("#city-filter");
const priceFilter = document.querySelector("#price-filter");
const bedsFilter = document.querySelector("#beds-filter");
const sortFilter = document.querySelector("#sort-filter");
const listingContainer = document.querySelector("#listings");
const emptyState = document.querySelector("#empty-state");
const savedToggle = document.querySelector("#saved-toggle");
const favorites = new Set();
let showingSaved = false;

const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function getSearchCriteria() {
  const query = normalize(searchInput.value.trim());
  const underPrice = query.match(/(?:under|below|less than|up to)\s*€?\s*([\d,]+)/);
  const bedroomCount = query.match(/(\d+)\s*(?:bed|beds|bedroom|bedrooms|br)\b/);
  const city = Object.keys(cityInsights).find((name) => query.includes(normalize(name)));
  const terms = query
    .replace(/(?:under|below|less than|up to)\s*€?\s*[\d,]+/g, "")
    .replace(/\d+\s*(?:bed|beds|bedroom|bedrooms|br)\b/g, "")
    .split(/[\s,]+/)
    .filter((term) => term && !["in", "with", "and", "a", "an", "the", "€"].includes(term));

  return {
    city,
    maxPrice: underPrice ? Number(underPrice[1].replace(/,/g, "")) : Infinity,
    minBeds: bedroomCount ? Number(bedroomCount[1]) : 0,
    terms,
  };
}

function getVisibleListings() {
  const criteria = getSearchCriteria();
  const city = cityFilter.value || criteria.city;
  const maxPrice = Math.min(Number(priceFilter.value) || Infinity, criteria.maxPrice);
  const minBeds = Math.max(Number(bedsFilter.value) || 0, criteria.minBeds);
  const result = listings.filter((listing) => {
    const searchable = normalize(`${listing.title} ${listing.city} ${listing.neighborhood} ${listing.label}`);
    return (!city || listing.city === city)
      && listing.price <= maxPrice
      && listing.beds >= minBeds
      && criteria.terms.every((term) => searchable.includes(term))
      && (!showingSaved || favorites.has(listing.id));
  });

  if (sortFilter.value === "price-low") result.sort((a, b) => a.price - b.price);
  if (sortFilter.value === "price-high") result.sort((a, b) => b.price - a.price);
  if (sortFilter.value === "newest") result.sort((a, b) => a.daysAgo - b.daysAgo);
  return result;
}

function renderListings() {
  const visible = getVisibleListings();
  listingContainer.innerHTML = visible.map((listing) => `
    <article class="listing-card">
      <div class="listing-photo" role="img" aria-label="${listing.title}" style="background-image: url('${listing.image}')">
        <span class="photo-label">${listing.label}</span>
        <button class="favorite" type="button" data-favorite="${listing.id}" aria-label="${favorites.has(listing.id) ? "Remove from" : "Add to"} saved homes" aria-pressed="${favorites.has(listing.id)}">${favorites.has(listing.id) ? "♥" : "♡"}</button>
      </div>
      <div class="listing-content">
        <div class="listing-price"><strong>€${listing.price.toLocaleString("en")}<span>/mo</span></strong><span>Available now</span></div>
        <h3 class="listing-title">${listing.title}</h3>
        <p class="listing-location">${listing.neighborhood}, ${listing.city}</p>
        <div class="listing-details"><span>${listing.beds} bed${listing.beds > 1 ? "s" : ""}</span><span>${listing.baths} bath</span><span>${listing.area} m²</span></div>
      </div>
    </article>
  `).join("");
  document.querySelector("#results-count").textContent = `${visible.length} ${visible.length === 1 ? "home" : "homes"} to explore`;
  listingContainer.hidden = visible.length === 0;
  emptyState.hidden = visible.length !== 0;
}

function renderInsights(city) {
  const insight = cityInsights[city] || cityInsights.Valencia;
  document.querySelector("#insight-name").textContent = city;
  document.querySelector("#map-city-name").textContent = city.toUpperCase();
  document.querySelector("#insight-summary").textContent = insight.summary;
  document.querySelector("#insight-rent").textContent = insight.rent;
  document.querySelector("#insight-sun").textContent = insight.sun;
  document.querySelector("#insight-transit").textContent = insight.transit;
  document.querySelector("#insight-tag-one").textContent = insight.tags[0];
  document.querySelector("#insight-tag-two").textContent = insight.tags[1];
  document.querySelector("#insight-tag-three").textContent = insight.tags[2];
}

function resetFilters() {
  searchInput.value = "";
  cityFilter.value = "";
  priceFilter.value = "";
  bedsFilter.value = "";
  sortFilter.value = "recommended";
  showingSaved = false;
  savedToggle.setAttribute("aria-pressed", "false");
  savedToggle.querySelector("span").textContent = "Show saved";
  renderListings();
}

document.querySelectorAll("#city-filter, #price-filter, #beds-filter, #sort-filter").forEach((filter) => {
  filter.addEventListener("change", renderListings);
});
searchInput.addEventListener("input", renderListings);
document.querySelector("#search-button").addEventListener("click", () => {
  renderListings();
  document.querySelector("#homes").scrollIntoView({ behavior: "smooth" });
});
listingContainer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  const id = Number(button.dataset.favorite);
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  renderListings();
});
savedToggle.addEventListener("click", () => {
  showingSaved = !showingSaved;
  savedToggle.setAttribute("aria-pressed", String(showingSaved));
  savedToggle.querySelector("span").textContent = showingSaved ? "Show all homes" : "Show saved";
  renderListings();
});
document.querySelector("#clear-filters").addEventListener("click", resetFilters);
document.querySelector("#empty-clear").addEventListener("click", resetFilters);
document.querySelector("#insight-city").addEventListener("change", (event) => renderInsights(event.target.value));
document.querySelector(".header-link").addEventListener("click", (event) => {
  event.preventDefault();
  showingSaved = true;
  savedToggle.setAttribute("aria-pressed", "true");
  savedToggle.querySelector("span").textContent = "Show all homes";
  renderListings();
  document.querySelector("#homes").scrollIntoView({ behavior: "smooth" });
});

renderListings();
renderInsights(document.querySelector("#insight-city").value);
