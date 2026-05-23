import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../api/apiClient";
import VehicleCard from "../../components/VehicleCard";

const features = [
  {
    icon: "directions_car",
    title: "Wide Selection",
    copy: "From compact city cars to premium SUVs, find the right match for every trip.",
  },
  {
    icon: "payments",
    title: "Transparent Pricing",
    copy: "Clear daily rates, estimated totals, and branch payment without hidden surprises.",
  },
  {
    icon: "manage_accounts",
    title: "Easy Management",
    copy: "Modify bookings, check status, and keep your customer profile ready for handover.",
  },
  {
    icon: "storefront",
    title: "Local Branch Pickup",
    copy: "Convenient branch operations with staff review, inspection, and cleaning workflows.",
  },
];

const steps = [
  {
    title: "Search",
    copy: "Enter your dates and preferred branch.",
    icon: "travel_explore",
    visual: "search",
  },
  {
    title: "Choose",
    copy: "Select the vehicle that fits your trip.",
    icon: "directions_car",
    visual: "choose",
  },
  {
    title: "Book",
    copy: "Submit your request for branch approval.",
    icon: "event_available",
    visual: "book",
  },
  {
    title: "Pick up",
    copy: "Verify documents and collect the keys.",
    icon: "key",
    visual: "pickup",
  },
];

const toDateInputValue = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (dateValue, days) => {
  const date = new Date(`${dateValue}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toDateInputValue(date);
};

function HomePage() {
  const navigate = useNavigate();
  const today = toDateInputValue(new Date());
  const defaultPickupDate = today;
  const defaultDropDate = addDays(defaultPickupDate, 3);
  const [featuredVehicles, setFeaturedVehicles] = useState([]);
  const [featuredError, setFeaturedError] = useState("");
  const [locations, setLocations] = useState([]);
  const [locationsError, setLocationsError] = useState("");
  const [searchForm, setSearchForm] = useState({
    location: "",
    pickupDate: defaultPickupDate,
    dropDate: defaultDropDate,
  });

  useEffect(() => {
    const loadFeaturedVehicles = async () => {
      try {
        const response = await apiClient.get("/vehicles/available");
        setFeaturedVehicles(response.data.slice(0, 3));
        setFeaturedError("");
      } catch {
        setFeaturedVehicles([]);
        setFeaturedError("Unable to load vehicles from the backend right now.");
      }
    };

    loadFeaturedVehicles();
  }, []);

  useEffect(() => {
    const loadLocations = async () => {
      try {
        const response = await apiClient.get("/locations");
        setLocations(response.data);
        setLocationsError("");
        if (response.data.length > 0) {
          setSearchForm((current) => ({
            ...current,
            location: current.location || response.data[0].name,
          }));
        }
      } catch {
        setLocations([]);
        setLocationsError("Unable to load pickup locations from the backend right now.");
      }
    };

    loadLocations();
  }, []);

  useEffect(() => {
    const sectionSelectors = [".hero-banner", ".features-section", ".featured-fleet-section", ".how-it-works-section"];
    let isAnimating = false;

    const easeInOutCubic = (progress) =>
      progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    const getSnapSections = () =>
      sectionSelectors
        .map((selector) => document.querySelector(selector))
        .filter(Boolean);

    const getCenteredScrollTop = (section) => {
      const rect = section.getBoundingClientRect();
      const absoluteTop = rect.top + window.scrollY;
      const centerOffset = Math.max(0, (window.innerHeight - rect.height) / 2);
      return Math.max(0, absoluteTop - centerOffset);
    };

    const getCurrentSectionIndex = (sections) => {
      const viewportCenter = window.scrollY + window.innerHeight / 2;
      return sections.reduce((closestIndex, section, index) => {
        const currentDistance = Math.abs(getCenteredScrollTop(section) + section.offsetHeight / 2 - viewportCenter);
        const closestDistance = Math.abs(
          getCenteredScrollTop(sections[closestIndex]) + sections[closestIndex].offsetHeight / 2 - viewportCenter
        );
        return currentDistance < closestDistance ? index : closestIndex;
      }, 0);
    };

    const animateTo = (targetTop) => {
      const startTop = window.scrollY;
      const distance = targetTop - startTop;
      const duration = 950;
      const startedAt = performance.now();
      isAnimating = true;

      const step = (timestamp) => {
        const elapsed = timestamp - startedAt;
        const progress = Math.min(elapsed / duration, 1);
        window.scrollTo(0, startTop + distance * easeInOutCubic(progress));

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          isAnimating = false;
        }
      };

      requestAnimationFrame(step);
    };

    const handleWheel = (event) => {
      const sections = getSnapSections();
      if (sections.length < 2 || Math.abs(event.deltaY) < 6 || isAnimating) {
        return;
      }

      const currentIndex = getCurrentSectionIndex(sections);
      const nextIndex = Math.min(Math.max(currentIndex + (event.deltaY > 0 ? 1 : -1), 0), sections.length - 1);
      if (nextIndex === currentIndex) {
        return;
      }

      event.preventDefault();
      animateTo(getCenteredScrollTop(sections[nextIndex]));
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, []);

  const handleSearchChange = (event) => {
    const { name, value } = event.target;
    setSearchForm((current) => {
      if (name === "pickupDate") {
        const pickupDate = value < today ? today : value;
        const minimumDropDate = addDays(pickupDate, 1);
        return {
          ...current,
          pickupDate,
          dropDate: current.dropDate < minimumDropDate ? minimumDropDate : current.dropDate,
        };
      }

      if (name === "dropDate") {
        const minimumDropDate = addDays(current.pickupDate, 1);
        return { ...current, dropDate: value < minimumDropDate ? minimumDropDate : value };
      }

      return { ...current, [name]: value };
    });
  };

  const handleVehicleSearch = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const pickupDate = String(formData.get("pickupDate"));
    const safePickupDate = pickupDate < today ? today : pickupDate;
    const minimumDropDate = addDays(safePickupDate, 1);
    const dropDate = String(formData.get("dropDate"));
    const params = new URLSearchParams({
      location: formData.get("location"),
      pickupDate: safePickupDate,
      dropDate: dropDate < minimumDropDate ? minimumDropDate : dropDate,
    });
    navigate(`/vehicles?${params.toString()}`);
  };

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="eyebrow">Averon Drive Mobility</span>
          <h1>Find a car that fits your trip.</h1>
          <p>Experience reliable, comfortable, and transparent car rental with a fleet workflow built for speed and trust.</p>

          <form className="booking-widget" aria-label="Vehicle search" onSubmit={handleVehicleSearch}>
            {locationsError && <div className="empty-state form-full">{locationsError}</div>}
            <div className="form-group form-full">
              <span>Pickup / Return Location</span>
              <select
                className="form-control"
                name="location"
                value={searchForm.location}
                onChange={handleSearchChange}
                disabled={locations.length === 0}
                required
              >
                {locations.map((location) => (
                  <option key={location.id} value={location.name}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="booking-widget-grid">
              <label className="form-group">
                <span>Pickup Date</span>
                <input
                  className="form-control"
                  name="pickupDate"
                  type="date"
                  value={searchForm.pickupDate}
                  onChange={handleSearchChange}
                  min={today}
                  required
                />
              </label>
              <label className="form-group">
                <span>Drop Date</span>
                <input
                  className="form-control"
                  name="dropDate"
                  type="date"
                  value={searchForm.dropDate}
                  onChange={handleSearchChange}
                  min={addDays(searchForm.pickupDate, 1)}
                  required
                />
              </label>
            </div>
            <button type="submit" className="button primary-button" disabled={locations.length === 0}>
              <span className="material-symbols-outlined">search</span>
              Search Vehicles
            </button>
          </form>
        </div>

        <div className="hero-image-panel">
          <img
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
            alt="Premium SUV on a scenic road"
          />
        </div>
      </section>

      <section className="features-section">
        <div className="section-header">
          <div>
            <h2>Why Choose Averon Drive?</h2>
          </div>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-icon">
                <span className="material-symbols-outlined">{feature.icon}</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="deals" className="featured-fleet-section">
        <div className="section-header">
          <div>
            <h2>Featured Fleet</h2>
          </div>
          <Link to="/vehicles" className="text-link">
            View All Fleet
          </Link>
        </div>

        {featuredError && <div className="empty-state">{featuredError}</div>}
        {!featuredError && featuredVehicles.length === 0 ? (
          <div className="empty-state">No available vehicles have been added yet.</div>
        ) : (
          <div className="vehicle-grid">
            {featuredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}
      </section>

      <section id="how-it-works" className="how-it-works-section">
        <div className="how-it-works-panel">
          <div className="section-header">
            <div>
              <h2>How it Works</h2>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map((step, index) => (
              <article className="step-card" key={step.title}>
                <div className={`step-visual step-visual-${step.visual}`}>
                  <span className="material-symbols-outlined">{step.icon}</span>
                  <span className="step-visual-line" />
                  <span className="step-visual-dot" />
                </div>
                <span>Step {index + 1}</span>
                <strong>{step.title}</strong>
                <small>{step.copy}</small>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
