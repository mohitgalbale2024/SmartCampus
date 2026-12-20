import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { createItem } from "../api/items";
import useAuth from "../context/useAuth";

const ItemForm = ({ itemType }) => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    dateLostOrFound: "",
  });
  const [image, setImage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateValue = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFieldErrors({});
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData();
    Object.entries({ ...values, itemType }).forEach(([key, value]) => {
      formData.append(key, value);
    });
    if (image) {
      formData.append("image", image);
    }

    try {
      const response = await createItem(formData, token);
      navigate(`/items/${encodeURIComponent(response.data.item.id)}`, {
        replace: true,
        state: { notice: "Your report has been submitted." },
      });
    } catch (error) {
      if (error instanceof ApiError && error.errors.length > 0) {
        setFieldErrors(
          Object.fromEntries(error.errors.map(({ field, message }) => [field, message]))
        );
      } else {
        setErrorMessage(
          error.message || "We couldn't submit your report. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      {errorMessage && (
        <div className="form-alert" role="alert">
          {errorMessage}
        </div>
      )}

      <label className="form-field">
        <span>Item name</span>
        <input
          name="title"
          value={values.title}
          onChange={updateValue}
          maxLength={120}
          required
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? "item-title-error" : undefined}
        />
        {fieldErrors.title && (
          <span className="field-error" id="item-title-error">
            {fieldErrors.title}
          </span>
        )}
      </label>

      <label className="form-field">
        <span>Description</span>
        <textarea
          name="description"
          value={values.description}
          onChange={updateValue}
          maxLength={2000}
          rows={4}
          required
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={
            fieldErrors.description ? "item-description-error" : undefined
          }
        />
        {fieldErrors.description && (
          <span className="field-error" id="item-description-error">
            {fieldErrors.description}
          </span>
        )}
      </label>

      <div className="form-row">
        <label className="form-field">
          <span>Category</span>
          <input
            name="category"
            value={values.category}
            onChange={updateValue}
            maxLength={80}
            required
            aria-invalid={Boolean(fieldErrors.category)}
            aria-describedby={
              fieldErrors.category ? "item-category-error" : undefined
            }
          />
          {fieldErrors.category && (
            <span className="field-error" id="item-category-error">
              {fieldErrors.category}
            </span>
          )}
        </label>

        <label className="form-field">
          <span>Date {itemType === "lost" ? "lost" : "found"}</span>
          <input
            type="date"
            name="dateLostOrFound"
            value={values.dateLostOrFound}
            onChange={updateValue}
            required
            aria-invalid={Boolean(fieldErrors.dateLostOrFound)}
            aria-describedby={
              fieldErrors.dateLostOrFound ? "item-date-error" : undefined
            }
          />
          {fieldErrors.dateLostOrFound && (
            <span className="field-error" id="item-date-error">
              {fieldErrors.dateLostOrFound}
            </span>
          )}
        </label>
      </div>

      <label className="form-field">
        <span>Campus location</span>
        <input
          name="location"
          value={values.location}
          onChange={updateValue}
          maxLength={200}
          required
          aria-invalid={Boolean(fieldErrors.location)}
          aria-describedby={fieldErrors.location ? "item-location-error" : undefined}
        />
        {fieldErrors.location && (
          <span className="field-error" id="item-location-error">
            {fieldErrors.location}
          </span>
        )}
      </label>

      <label className="form-field">
        <span>Photo (optional)</span>
        <input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setImage(event.target.files?.[0] || null)}
        />
        <span className="field-hint">JPEG, PNG, or WebP up to 5 MB.</span>
      </label>

      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting report..." : "Submit report"}
      </button>
    </form>
  );
};

export default ItemForm;
