import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../../api/apiClient";
import VehicleCard from "../../components/VehicleCard";
import { demoVehicles } from "../../utils/demoData";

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

function HomePage() {
  const [featuredVehicles, setFeaturedVehicles] = useState(demoVehicles.slice(0, 3));

  useEffect(() => {
    const loadFeaturedVehicles = async () => {
      try {
        const response = await apiClient.get("/vehicles/available");
        setFeaturedVehicles(response.data.length ? response.data.slice(0, 3) : demoVehicles.slice(0, 3));
      } catch {
        setFeaturedVehicles(demoVehicles.slice(0, 3));
      }
    };

    loadFeaturedVehicles();
  }, []);

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="eyebrow">Averon Drive Mobility</span>
          <h1>Premium mobility for your next journey.</h1>
          <p>Experience reliable, comfortable, and transparent car rental with a fleet workflow built for speed and trust.</p>

          <div className="booking-widget" aria-label="Vehicle search">
            <div className="form-group form-full">
              <span>Pickup / Return Location</span>
              <input className="form-control" value="Colombo City Branch" readOnly />
            </div>
            <div className="booking-widget-grid">
              <label className="form-group">
                <span>Dates</span>
                <input className="form-control" value="18 - 21 Jun 2026" readOnly />
              </label>
              <label className="form-group">
                <span>Time</span>
                <input className="form-control" value="10:00 AM" readOnly />
              </label>
            </div>
            <Link to="/vehicles" className="button primary-button">
              <span className="material-symbols-outlined">search</span>
              Search Vehicles
            </Link>
          </div>
        </div>

        <div className="hero-image-panel">
          <img
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
            alt="Premium SUV on a scenic road"
          />
        </div>
      </section>

      <section>
        <div className="section-header">
          <div>
            <h2>Why Choose Averon Drive?</h2>
            <p>Built for reliability, designed for comfort.</p>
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

      <section id="deals">
        <div className="section-header">
          <div>
            <h2>Featured Fleet</h2>
            <p>Our most popular vehicles, ready to go.</p>
          </div>
          <Link to="/vehicles" className="text-link">
            View All Fleet
          </Link>
        </div>

        <div className="vehicle-grid">
          {featuredVehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </section>

      <section id="how-it-works" className="panel">
        <div className="section-header">
          <div>
            <h2>How it Works</h2>
            <p>Four simple steps to get you on the road.</p>
          </div>
        </div>
        <div className="summary-grid">
          {["Search", "Choose", "Book", "Pick up"].map((step, index) => (
            <article className="summary-card" key={step}>
              <span>Step {index + 1}</span>
              <strong>{step}</strong>
              <small>
                {index === 0 && "Enter your dates and preferred branch."}
                {index === 1 && "Select the vehicle that fits your trip."}
                {index === 2 && "Submit your request for branch approval."}
                {index === 3 && "Verify documents and collect the keys."}
              </small>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
