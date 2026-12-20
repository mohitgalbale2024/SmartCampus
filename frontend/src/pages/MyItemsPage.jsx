import { useCallback, useEffect, useState } from "react";
import AsyncState from "../components/AsyncState";
import ItemCard from "../components/ItemCard";
import { getMyItems } from "../api/items";
import useAuth from "../context/useAuth";

const MyItemsPage = () => {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadItems = useCallback(async () => {
    try {
      const response = await getMyItems(token);
      setItems(response.data.items);
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Your reports could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    getMyItems(token)
      .then((response) => {
        if (active) {
          setItems(response.data.items);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Your reports could not be loaded.");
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
  }, [token]);

  const retryLoad = () => {
    setIsLoading(true);
    setError("");
    void loadItems();
  };

  return (
    <section className="items-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR ACTIVITY</span>
          <h1>My reports</h1>
          <p>Keep track of the items you have reported.</p>
        </div>
      </div>

      <AsyncState
        isLoading={isLoading}
        error={error}
        isEmpty={!isLoading && !error && items.length === 0}
        emptyMessage="You haven't reported any items yet."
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

export default MyItemsPage;
