import { Link } from "react-router-dom";

const ItemCard = ({ item }) => (
  <article className="item-card">
    <Link
      className="item-card-link"
      to={`/items/${encodeURIComponent(item.id)}`}
      aria-label={`View ${item.itemType} item: ${item.title}`}
    >
      {item.imageUrl ? (
        <img className="item-card-image" src={item.imageUrl} alt={item.title} />
      ) : (
        <div className="item-card-image item-image-placeholder" aria-hidden="true">
          <span>SC</span>
        </div>
      )}
      <div className="item-card-content">
        <div className="item-card-meta">
          <span className={`item-type-badge ${item.itemType}`}>
            {item.itemType === "lost" ? "Lost" : "Found"}
          </span>
          <span>{item.category}</span>
        </div>
        <h2>{item.title}</h2>
        <p>{item.location}</p>
        <span className="item-card-date">
          {new Date(item.dateLostOrFound).toLocaleDateString()}
        </span>
      </div>
    </Link>
  </article>
);

export default ItemCard;
