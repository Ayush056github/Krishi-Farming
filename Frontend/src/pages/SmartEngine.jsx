import { useState, useRef } from "react";
import { useImage } from "../contexts/ImageContext.jsx";

export default function SmartEngine() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [description, setDescription] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const { setImage, clearImage } = useImage();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setError(null);
      setDescription(null);
      setFaqs([]);

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Result = reader.result;
        setImagePreview(base64Result);
        // Extract base64 data (remove data:image/...;base64, prefix)
        const base64Data = base64Result.split(",")[1];
        // Set image in context so chatbot can use it
        setImage(file, base64Data, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setDescription(null);
    setFaqs([]);
    setError(null);
    clearImage(); // Clear image from context
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    if (!imageFile) {
      setError("Please upload an image first");
      return;
    }

    setIsLoading(true);
    setError(null);
    setDescription(null);
    setFaqs([]);

    try {
      const reader = new FileReader();

      reader.onerror = () => {
        setError("Failed to read image file. Please try again.");
        setIsLoading(false);
      };

      reader.onloadend = async () => {
        try {
          const base64Image = reader.result.split(",")[1];

          const combinedPrompt = `Analyze this agricultural image and provide:

1. A detailed description of the image (diseases, pests, crop health) - only the description. Do not write "Detailed Description" heading.

2. **FAQ-Style Questions and Answers**
   - Provide 5 questions and their answers related to the uploaded image.
   - Do not number the questions.
   - Each question should start with "Q."
   - Each answer should start with "Ans."

3. **Advantages and Disadvantages Section**
   - After FAQs, add a clearly formatted table or block comparing the advantages and disadvantages of the crop condition, treatment, or process seen in the image.
   - Use either Markdown table format or a neat bullet-style block like this:

     Advantages:
     - point 1
     - point 2

     Disadvantages:
     - point 1
     - point 2

   - End the output with this line exactly:
     "For further information, you can contact krishikisan@gmail.com"
`;

          const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key= ",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      { text: combinedPrompt },
                      {
                        inline_data: {
                          mime_type: imageFile.type,
                          data: base64Image,
                        },
                      },
                    ],
                  },
                ],
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            const errorMessage =
              data?.error?.message ||
              `API Error: ${response.status} ${response.statusText}`;
            throw new Error(errorMessage);
          }

          const apiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!apiText) {
            setError("No analysis found. The API returned an unexpected response.");
            setIsLoading(false);
            return;
          }

          const lines = apiText.split("\n").filter((line) => line.trim() !== "");

          const firstFAQIndex = lines.findIndex(line => line.toLowerCase().startsWith("ans."));
          if (firstFAQIndex !== -1) {
            setDescription(lines.slice(0, firstFAQIndex).join(" "));
            const faqLines = lines.slice(firstFAQIndex).map(line => line.trim());
            if (!faqLines.some(f => f.includes("krishikisan@gmail.com"))) {
              faqLines.push("For further information, you can contact krishikisan@gmail.com");
            }
            setFaqs(faqLines);
          } else {
            setDescription(lines.join(" "));
            setFaqs(["For further information, you can contact xyz@gmail.com"]);
          }

        } catch (err) {
          setError(err.message || "Failed to analyze image. Please try again.");
        } finally {
          setIsLoading(false);
        }
      };

      reader.readAsDataURL(imageFile);
    } catch (err) {
      setError(err.message || "Failed to process image. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <main className="page">
      <div className="container" style={{ maxWidth: "1000px" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "700", color: "#2d3748", marginBottom: "0.5rem" }}>
            Personalized Advisory Engine
          </h1>
          <p style={{ fontSize: "1.1rem", color: "#718096" }}>
            Dedicated For Our Kerala Farmers — Krishi Kisan (TEST)
          </p>
        </div>

        <div style={{ background: "white", borderRadius: "12px", padding: "2rem", boxShadow: "0 4px 6px rgba(0,0,0,0.07)", marginBottom: "2rem" }}>
          {!imagePreview ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{ border: "2px dashed #cbd5e0", borderRadius: "8px", padding: "3rem 2rem", textAlign: "center", cursor: "pointer", background: "#f7fafc" }}
            >
              <h3 style={{ fontSize: "1.2rem", color: "#2d3748", marginBottom: "0.5rem" }}>Click to upload an image</h3>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
            </div>
          ) : (
            <div>
              <div style={{ position: "relative", marginBottom: "1.5rem" }}>
                <img src={imagePreview} alt="Image Preview" style={{ width: "100%", maxHeight: "400px", objectFit: "contain", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                <button
                  onClick={handleRemoveImage}
                  style={{ position: "absolute", top: "10px", right: "10px", background: "#060606ff", color: "white", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", fontSize: "1.2rem" }}
                  title="Remove image"
                >
                  ✕
                </button>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={isLoading}
                style={{ width: "100%", padding: "0.875rem", background: isLoading ? "#7597caffff" : "#0000ff", color: "white", border: "none", borderRadius: "6px", fontSize: "1rem", fontWeight: "600", cursor: isLoading ? "not-allowed" : "pointer", transition: "background 0.3s ease" }}
              >
                {isLoading ? "Analyzing Image..." : "Analyze Image"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div style={{ background: "#fff5f5", border: "1px solid #fc8181", borderRadius: "8px", padding: "1rem", marginBottom: "2rem", color: "#c53030" }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {description && (
          <div style={{ background: "white", borderRadius: "12px", padding: "2rem", boxShadow: "0 4px 6px rgba(0,0,0,0.07)", marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>Description</h2>
            <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.8", color: "#2d3748", fontSize: "1rem", marginBottom: "1.5rem" }}>
              {description}
            </div>

            {faqs.length > 0 && (
              <div>
                <h3 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>FAQs</h3>
                {faqs.map((faq, index) => (
                  <div key={index} style={{ marginBottom: "1rem", lineHeight: "1.6" }}>
                    {faq}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
