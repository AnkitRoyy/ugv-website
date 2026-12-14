import { useEffect, useState } from "react";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mregwqjz";
const SUCCESS_MSG = "Message sent successfully. We'll get back to you soon.";
const DRY_RUN = false;

export default function ContactForm() {
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (status !== "sent") return;
    const timer = setTimeout(() => setStatus("idle"), 4600);
    return () => clearTimeout(timer);
  }, [status]);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    setErrorMsg("");

    if (DRY_RUN) {
      setTimeout(() => {
        setStatus("sent");
        setToast({ type: "sent", text: SUCCESS_MSG });
        form.reset();
      }, 400);
      return;
    }

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        setStatus("sent");
        setToast({ type: "sent", text: SUCCESS_MSG });
        form.reset();
        return;
      }

      const data = await response.json().catch(() => null);
      const message = data?.errors?.map((err) => err.message).join(", ") || "Could not send message. Please try again.";
      setErrorMsg(message);
      setStatus("error");
      setToast({ type: "error", text: message });
    } catch (error) {
      const message = "Network error. Please check your connection and try again.";
      setErrorMsg(message);
      setStatus("error");
      setToast({ type: "error", text: message });
    }
  }

  return (
    <div className="contact-panel contact-form-panel">
      <div className="contact-form-heading">
        <h3>Send the team a message</h3>
        <p>Collaborations, sponsorships, research ideas, or just a hello. We’d love to hear from you.</p>
      </div>
      <form className="contact-form" action={FORMSPREE_ENDPOINT} method="POST" onSubmit={handleSubmit}>
        <input type="text" name="_gotcha" tabIndex="-1" autoComplete="off" style={{ display: "none" }} aria-hidden="true" />
        <input name="name" type="text" autoComplete="name" placeholder="Your Name" aria-label="Your Name" required />
        <input name="email" type="email" autoComplete="email" placeholder="Email Address" aria-label="Email Address" required />
        <input className="contact-form-wide" name="subject" type="text" placeholder="Subject" aria-label="Subject" required />
        <textarea className="contact-form-wide" name="message" rows="5" placeholder="Your Message" aria-label="Your Message" required />
        <div className="contact-form-actions contact-form-wide">
          <button className="btn p" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : <>Send message <span aria-hidden="true">↗</span></>}
          </button>
          {(status === "sent" || status === "error") && (
            <p className={`contact-form-note is-${status}`} role="status" aria-live="polite">
              {status === "sent" ? SUCCESS_MSG : errorMsg}
            </p>
          )}
        </div>
      </form>
      {toast && (
        <div className={`cf-toast is-${toast.type}`} role="status" aria-live="polite">
          <span className="cf-toast-icon" aria-hidden="true">{toast.type === "sent" ? "✓" : "!"}</span>
          <span>{toast.text}</span>
          <button type="button" className="cf-toast-close" onClick={() => setToast(null)} aria-label="Dismiss notification">×</button>
        </div>
      )}
    </div>
  );
}
