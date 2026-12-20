import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AsyncState from "../components/AsyncState";
import ItemCard from "../components/ItemCard";
import { getActiveItems } from "../api/items";

const BrowseItemsPage = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadItems = useCallback(async () => {
    try {
      const response = await getActiveItems();
      setItems(response.data.items);
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Items could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getActiveItems()
      .then((response) => {
        if (active) {
          setItems(response.data.items);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Items could not be loaded.");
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
  }, []);

  const retryLoad = () => {
    setIsLoading(true);
    setError("");
    void loadItems();
  };

  return (
    <section className="items-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CAMPUS COMMUNITY</span>
          <h1>Lost &amp; found board</h1>
          <p>Browse active reports and help belongings find their way home.</p>
        </div>
        <Link className="primary-link" to="/report/found">
          Report an item
        </Link>
      </div>

      <AsyncState
        isLoading={isLoading}
        error={error}
        isEmpty={!isLoading && !error && items.length === 0}
        emptyMessage="No active reports yet. Be the first to share a lost or found item."
        onRetry={retryLoad}
      >
        <div className="item-grid">
          {items.map((item) => (
            <ItemCard item={item} key={item.id} />
          ))}
        </div>
      </AsyncState>
    </section>
  );
};

export default BrowseItemsPage;
