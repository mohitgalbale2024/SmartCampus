import { Link } from "react-router-dom";
import useAuth from "../context/useAuth";

const HomePage = () => {
  const { user } = useAuth();

  return (
    <section className="dashboard-card" aria-labelledby="dashboard-title">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR SMARTCAMPUS</span>
          <h1 id="dashboard-title">Welcome, {user?.name}.</h1>
        </div>
      </div>
      <p className="dashboard-copy">
        You&apos;re signed in and ready to reconnect campus belongings with
        their owners.
      </p>
      <div className="home-actions">
        <Link className="home-action-card" to="/report/lost">
          <span className="action-icon" aria-hidden="true">
            ?
          </span>
          <span>
            <strong>Lost something?</strong>
            <small>Tell the campus community what you&apos;re looking for.</small>
          </span>
        </Link>
        <Link className="home-action-card" to="/report/found">
          <span className="action-icon" aria-hidden="true">
            +
          </span>
          <span>
            <strong>Found something?</strong>
            <small>Share a report and help it reach its owner.</small>
          </span>
        </Link>
        <Link className="home-action-card" to="/items">
          <span className="action-icon" aria-hidden="true">
            ↗
          </span>
          <span>
            <strong>Browse reports</strong>
            <small>See active lost and found items on campus.</small>
          </span>
        </Link>
        <Link className="home-action-card" to="/my-items">
          <span className="action-icon" aria-hidden="true">
            ✓
          </span>
          <span>
            <strong>My reports</strong>
            <small>Review the items you&apos;ve shared.</small>
          </span>
        </Link>
      </div>
    </section>
  );
};

export default HomePage;
