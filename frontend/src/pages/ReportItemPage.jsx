import { Navigate, useParams } from "react-router-dom";
import ItemForm from "../components/ItemForm";

const ReportItemPage = () => {
  const { itemType } = useParams();

  if (itemType !== "lost" && itemType !== "found") {
    return <Navigate to="/items" replace />;
  }

  return (
    <section className="report-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">HELP YOUR CAMPUS COMMUNITY</span>
          <h1>Report an item {itemType}</h1>
          <p>
            Share a few details so the right person can find your report.
          </p>
        </div>
      </div>
      <div className="report-card">
        <ItemForm key={itemType} itemType={itemType} />
      </div>
    </section>
  );
};

export default ReportItemPage;
