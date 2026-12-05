import { useState } from "react";
import { createUrl } from "../../services/url.services";
import type { ApiError } from "../../services/api";
import { Link2 } from "lucide-react";

interface CreateUrlFormProps {
  onCreated: () => void;
}

const CreateUrlForm = ({ onCreated }: CreateUrlFormProps) => {
  const [originalUrl, setOriginalUrl] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [success, setSuccess] = useState("");

const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  try {
    setLoading(true);
    setError("");
    setSuccess("");

    const urlData = {
      originalUrl,
      ...(expiresAt && {
        expiresAt: new Date(`${expiresAt}T23:59:59`).toISOString(),
      }),
    };

    const response = await createUrl(urlData);

    setSuccess(response.message || "Short URL created successfully!");
    setOriginalUrl("");
    setExpiresAt("");

    onCreated();
  } catch (error: unknown) {
    const apiError = error as ApiError;
    setError(apiError.message);
  } finally {
    setLoading(false);
  }
};
 return (
  <section className="create-url-card">
    <div className="create-url-heading">
      <div>
        <h3>Create a Short URL</h3>
        <p>Turn long links into short, shareable URLs.</p>
      </div>

     <div className="create-url-icon">
  <Link2 size={22} />
</div>
    </div>

    <form onSubmit={handleSubmit} className="create-url-fields">
      <div className="form-group">
        <label htmlFor="originalUrl">Destination URL</label>
        <input
          id="originalUrl"
          type="url"
          placeholder="https://example.com/your-long-url"
          value={originalUrl}
          onChange={(event) => setOriginalUrl(event.target.value)}
          required
        />
      </div>

      <div className="form-group">
       <label htmlFor="expiresAt">
  Expiration date <span>(Optional)</span>
</label>
<p className="field-hint">
  Your link will expire at the end of the selected day.
</p>

       <input
  id="expiresAt"
  type="date"
  min={new Date().toLocaleDateString("en-CA")}
  value={expiresAt}
  onChange={(event) => setExpiresAt(event.target.value)}
/>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}

      <div className="create-url-footer">
        <p>Your shortened link will be ready instantly.</p>

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Short URL →"}
        </button>
      </div>
    </form>
  </section>
);
};

export default CreateUrlForm;