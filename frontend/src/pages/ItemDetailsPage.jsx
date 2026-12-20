import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import AsyncState from "../components/AsyncState";
import { getItemById } from "../api/items";

const ItemDetailsPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadItem = useCallback(async () => {
    try {
      const response = await getItemById(id);
      setItem(response.data.item);
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Item details could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    getItemById(id)
      .then((response) => {
        if (active) {
          setItem(response.data.item);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Item details could not be loaded.");
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const retryLoad = () => {
    setIsLoading(true);
    setError("");
    void loadItem();
  };

  return (
    <section className="items-page">
      <Link className="back-link" to="/items">
        ← Back to all items
      </Link>

      {location.state?.notice && (
        <div className="success-alert" role="status">
          {location.state.notice}
        </div>
      )}

      <AsyncState
        isLoading={isLoading}
        error={error}
        onRetry={retryLoad}
      >
        {item && (
          <article className="item-detail-card">
            {item.imageUrl ? (
              <img className="item-detail-image" src={item.imageUrl} alt={item.title} />
            ) : (
              <div className="item-detail-image item-image-placeholder" aria-hidden="true">
                <span>SmartCampus</span>
              </div>
            )}
            <div className="item-detail-content">
              <div className="item-card-meta">
                <span className={`item-type-badge ${item.itemType}`}>
                  {item.itemType === "lost" ? "Lost" : "Found"}
                </span>
                <span>{item.category}</span>
                <span className={`status-badge ${item.status}`}>{item.status}</span>
              </div>
              <h1>{item.title}</h1>
              <p className="item-description">{item.description}</p>
              <dl className="item-facts">
                <div>
                  <dt>Location</dt>
                  <dd>{item.location}</dd>
                </div>
                <div>
                  <dt>Date {item.itemType === "lost" ? "lost" : "found"}</dt>
                  <dd>{new Date(item.dateLostOrFound).toLocaleDateString()}</dd>
                </div>
                {item.reportedBy?.name && (
                  <div>
                    <dt>Reported by</dt>
                    <dd>{item.reportedBy.name}</dd>
                  </div>
                )}
              </dl>
            </div>
          </article>
        )}
      </AsyncState>
    </section>
  );
};

export default ItemDetailsPage;
