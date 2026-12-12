import { useState } from "react";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mregwqjz";

export default function ContactForm() {
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    setErrorMsg("");

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        setStatus("sent");
        form.reset();
        return;
      }

      const data = await response.json().catch(() => null);
      const message = data?.errors?.map((err) => err.message).join(", ");
      setErrorMsg(message || "Could not send message. Please try again.");
      setStatus("error");
    } catch (error) {
      setErrorMsg("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  return (
    <div className="contact-panel contact-form-panel">
      <div className="contact-form-heading">
        <h3>Send the team a message</h3>
        <p>Share a few details and we’ll be in touch.</p>
      </div>
      <form className="contact-form" action={FORMSPREE_ENDPOINT} method="POST" onSubmit={handleSubmit}>
        <input type="text" name="_gotcha" tabIndex="-1" autoComplete="off" style={{ display: "none" }} aria-hidden="true" />
        <label>
          <span>Name</span>
          <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
        </label>
        <label>
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </label>
        <label className="contact-form-wide">
          <span>Subject</span>
          <input name="subject" type="text" placeholder="What would you like to discuss?" required />
        </label>
        <label className="contact-form-wide">
          <span>Message</span>
          <textarea name="message" rows="5" placeholder="Write your message..." required />
        </label>
        <div className="contact-form-actions contact-form-wide">
          <button className="btn p" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : <>Send message <span aria-hidden="true">↗</span></>}
          </button>
          <p className="contact-form-note" role="status" aria-live="polite">
            {status === "sent" && "Thanks - your message has been sent."}
            {status === "error" && errorMsg}
          </p>
        </div>
      </form>
    </div>
  );
}
